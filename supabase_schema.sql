-- ============================================================================
-- Supabase Schema for HoneyChain Bottle Traceability
-- Run this script in your Supabase SQL Editor:
-- Supabase Dashboard -> SQL Editor -> New Query -> Paste & Run
-- ============================================================================

-- 1. Create bottles table with unique primary key
CREATE TABLE IF NOT EXISTS public.bottles (
  bottle_id TEXT PRIMARY KEY,
  distributor_batch_id TEXT NOT NULL,
  size TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Sold')),
  price NUMERIC NOT NULL DEFAULT 350,
  beekeeper_id TEXT NOT NULL DEFAULT 'BK001',
  hive_batch_id TEXT NOT NULL DEFAULT 'HB-2024-001',
  moisture_level TEXT DEFAULT '17.2%',
  c4_sugars TEXT DEFAULT '0.0%',
  fssai_license TEXT DEFAULT '#10020042000128',
  agmark_grade TEXT DEFAULT 'Certified Pure Multifloral Honey',
  lab_tested_by TEXT DEFAULT 'Central Quality Lab, Erode',
  hash_digest TEXT DEFAULT 'e8f3a91cb27e4d82',
  qr_generated BOOLEAN DEFAULT true,
  qr_generated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  sold_at TIMESTAMPTZ
);

-- 2. Grant schema and table-level permissions to API roles (anon, authenticated, service_role)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.bottles TO anon, authenticated, service_role;

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.bottles ENABLE ROW LEVEL SECURITY;

-- 4. Policy: Public Read Access (Anyone with public anon/auth key can read bottles)
DROP POLICY IF EXISTS "Public can view bottles" ON public.bottles;
CREATE POLICY "Public can view bottles" ON public.bottles
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- 5. Policy: Create New Available Bottles (Distributor batch-to-bottles conversion)
-- Allows inserting new bottles strictly with status = 'Available'
DROP POLICY IF EXISTS "Public can create bottles" ON public.bottles;
CREATE POLICY "Public can create bottles" ON public.bottles
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'Available');

-- 6. Policy: Update Available Bottles (Purchase flow or QR generation update)
-- Allows updating bottles currently 'Available' to 'Sold' or updating QR flags
DROP POLICY IF EXISTS "Public can update available bottles" ON public.bottles;
DROP POLICY IF EXISTS "Public can purchase available bottles" ON public.bottles;
CREATE POLICY "Public can update available bottles" ON public.bottles
  FOR UPDATE
  TO anon, authenticated
  USING (status = 'Available')
  WITH CHECK (status IN ('Available', 'Sold'));


-- 7. Atomic Purchase RPC Function (Guarantees safe atomic concurrency)
CREATE OR REPLACE FUNCTION public.purchase_bottle(target_bottle_id TEXT)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  updated_row public.bottles%ROWTYPE;
BEGIN
  -- Perform atomic update with exact status check
  UPDATE public.bottles
  SET status = 'Sold',
      sold_at = NOW()
  WHERE bottle_id = target_bottle_id
    AND status = 'Available'
  RETURNING * INTO updated_row;

  IF FOUND THEN
    RETURN json_build_object(
      'success', true,
      'bottle', row_to_json(updated_row)
    );
  ELSE
    -- Check if it was already sold
    IF EXISTS (SELECT 1 FROM public.bottles WHERE bottle_id = target_bottle_id AND status = 'Sold') THEN
      RETURN json_build_object(
        'success', false,
        'error', 'ALREADY_SOLD'
      );
    ELSE
      RETURN json_build_object(
        'success', false,
        'error', 'NOT_FOUND'
      );
    END IF;
  END IF;
END;
$$;

-- Grant execution rights on RPC function to anonymous users
GRANT EXECUTE ON FUNCTION public.purchase_bottle(TEXT) TO anon, authenticated, service_role;

-- 8. Atomic Batch Insert Function for Converting Batches to Bottles
CREATE OR REPLACE FUNCTION public.convert_batch_to_bottles(new_bottles_json JSONB)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  inserted_count INT;
BEGIN
  INSERT INTO public.bottles (
    bottle_id, distributor_batch_id, size, status, price, beekeeper_id, hive_batch_id,
    moisture_level, c4_sugars, fssai_license, agmark_grade, lab_tested_by, hash_digest, qr_generated, qr_generated_at, created_at
  )
  SELECT
    (item->>'bottle_id')::TEXT,
    (item->>'distributor_batch_id')::TEXT,
    (item->>'size')::TEXT,
    COALESCE((item->>'status')::TEXT, 'Available'),
    COALESCE((item->>'price')::NUMERIC, 350),
    COALESCE((item->>'beekeeper_id')::TEXT, 'BK001'),
    COALESCE((item->>'hive_batch_id')::TEXT, 'HB-2024-001'),
    COALESCE((item->>'moisture_level')::TEXT, '17.2%'),
    COALESCE((item->>'c4_sugars')::TEXT, '0.0%'),
    COALESCE((item->>'fssai_license')::TEXT, '#10020042000128'),
    COALESCE((item->>'agmark_grade')::TEXT, 'Certified Pure Multifloral Honey'),
    COALESCE((item->>'lab_tested_by')::TEXT, 'Central Quality Lab, Erode'),
    COALESCE((item->>'hash_digest')::TEXT, 'e8f3a91cb27e4d82'),
    COALESCE((item->>'qr_generated')::BOOLEAN, false),
    CASE WHEN (item->>'qr_generated')::BOOLEAN = true THEN NOW() ELSE NULL END,
    NOW()
  FROM jsonb_array_elements(new_bottles_json) AS item
  ON CONFLICT (bottle_id) DO NOTHING;

  GET DIAGNOSTICS inserted_count = ROW_COUNT;

  RETURN json_build_object(
    'success', true,
    'count', inserted_count
  );
END;
$$;

-- Grant execution rights on RPC function to public roles
GRANT EXECUTE ON FUNCTION public.convert_batch_to_bottles(JSONB) TO anon, authenticated, service_role;


-- 9. Enable Realtime Replication for public.bottles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'bottles'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.bottles;
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    NULL;
END $$;

-- 10. Seed initial 6 bottles idempotently (1 row per bottle)
INSERT INTO public.bottles (
  bottle_id, distributor_batch_id, size, status, price, beekeeper_id, hive_batch_id,
  moisture_level, c4_sugars, fssai_license, agmark_grade, lab_tested_by, hash_digest, qr_generated
) VALUES
  ('B001', 'D001', '500 ml', 'Available', 350, 'BK001', 'HB-2024-001', '17.2%', '0.0%', '#10020042000128', 'Certified Pure Multifloral Honey', 'Central Quality Lab, Erode', 'e8f3a91cb27e4d82', true),
  ('B002', 'D001', '500 ml', 'Available', 350, 'BK001', 'HB-2024-001', '17.2%', '0.0%', '#10020042000128', 'Certified Pure Multifloral Honey', 'Central Quality Lab, Erode', 'e8f3a91cb27e4d82', true),
  ('B003', 'D002', '500 ml', 'Available', 350, 'BK002', 'HB-2024-002', '16.8%', '0.0%', '#10020042000128', 'Certified Pure Multifloral Honey', 'Central Quality Lab, Erode', 'f1c2b82ea57193dc', true),
  ('B004', 'D001', '500 ml', 'Available', 350, 'BK001', 'HB-2024-001', '17.2%', '0.0%', '#10020042000128', 'Certified Pure Multifloral Honey', 'Central Quality Lab, Erode', 'e8f3a91cb27e4d82', false),
  ('B005', 'D002', '500 ml', 'Available', 420, 'BK002', 'HB-2024-002', '16.8%', '0.0%', '#10020042000128', 'Certified Pure Multifloral Honey', 'Central Quality Lab, Erode', 'f1c2b82ea57193dc', false),
  ('B006', 'D002', '1000 ml', 'Available', 780, 'BK002', 'HB-2024-002', '16.8%', '0.0%', '#10020042000128', 'Certified Pure Multifloral Honey', 'Central Quality Lab, Erode', 'f1c2b82ea57193dc', false)
ON CONFLICT (bottle_id) DO NOTHING;

-- ============================================================================
-- 11. Honey Purity Tests Schema for Lab Incharge Quality Verification
-- ============================================================================

-- Create honey_purity_tests table
CREATE TABLE IF NOT EXISTS public.honey_purity_tests (
  id TEXT PRIMARY KEY,
  sample_id TEXT NOT NULL UNIQUE,
  batch_id TEXT NOT NULL,
  tested_date TEXT NOT NULL,
  moisture TEXT NOT NULL,
  hmf TEXT NOT NULL,
  sucrose TEXT NOT NULL,
  adulteration TEXT NOT NULL CHECK (adulteration IN ('Not Detected', 'Detected')),
  overall_status TEXT NOT NULL CHECK (overall_status IN ('PASS', 'FAIL')),
  tested_by TEXT NOT NULL DEFAULT 'Central Quality Lab, Erode',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Grant schema and table permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.honey_purity_tests TO anon, authenticated, service_role;

-- Enable Row Level Security (RLS)
ALTER TABLE public.honey_purity_tests ENABLE ROW LEVEL SECURITY;

-- Policy: Public Read Access (QR traceability and Lab verification)
DROP POLICY IF EXISTS "Public can view lab tests" ON public.honey_purity_tests;
CREATE POLICY "Public can view lab tests" ON public.honey_purity_tests
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Policy: Create Lab Tests
DROP POLICY IF EXISTS "Allow create lab tests" ON public.honey_purity_tests;
CREATE POLICY "Allow create lab tests" ON public.honey_purity_tests
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (overall_status IN ('PASS', 'FAIL'));

-- Policy: Update Lab Tests
DROP POLICY IF EXISTS "Allow update lab tests" ON public.honey_purity_tests;
CREATE POLICY "Allow update lab tests" ON public.honey_purity_tests
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (overall_status IN ('PASS', 'FAIL'));

-- Enable Realtime Replication for public.honey_purity_tests
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'honey_purity_tests'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.honey_purity_tests;
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    NULL;
END $$;

-- Seed Initial Lab Tests for Batches D001 & D002
INSERT INTO public.honey_purity_tests (
  id, sample_id, batch_id, tested_date, moisture, hmf, sucrose, adulteration, overall_status, tested_by, notes
) VALUES
  ('TEST-001', 'HM-2026-00125', 'D001', '18-09-2026', '18.2%', '12.5 mg/kg', '3.2%', 'Not Detected', 'PASS', 'Central Quality Lab, Erode', 'Meets all Agmark Grade A & FSSAI standards. Nil C4 sugar detected.'),
  ('TEST-002', 'HM-2026-00126', 'D002', '18-09-2026', '17.4%', '11.0 mg/kg', '2.8%', 'Not Detected', 'PASS', 'Central Quality Lab, Erode', 'Premium Nilgiri lot certified 100% natural.')
ON CONFLICT (sample_id) DO NOTHING;

