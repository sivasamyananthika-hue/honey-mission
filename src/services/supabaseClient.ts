import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Direct static access is required by Vite for build-time variable inlining
const supabaseUrl: string | undefined = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey: string | undefined = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const getSupabaseConnectionStatus = (): {
  configured: boolean;
  url: string | null;
  error: string | null;
} => {
  if (!supabaseUrl || !supabaseAnonKey) {
    return {
      configured: false,
      url: null,
      error: 'VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are missing from environment.'
    };
  }
  if (supabaseUrl.includes('your-project') || supabaseUrl.includes('placeholder')) {
    return {
      configured: false,
      url: supabaseUrl,
      error: 'VITE_SUPABASE_URL is currently a placeholder ("your-project.supabase.co"). Replace with your actual Supabase Project URL in .env.'
    };
  }
  if (!supabaseUrl.startsWith('https://')) {
    return {
      configured: false,
      url: supabaseUrl,
      error: 'VITE_SUPABASE_URL must begin with https://'
    };
  }
  if (supabaseAnonKey.length < 20 || supabaseAnonKey.includes('your-anon-key')) {
    return {
      configured: false,
      url: supabaseUrl,
      error: 'VITE_SUPABASE_ANON_KEY is currently a placeholder. Replace with your actual Supabase Anon Key in .env.'
    };
  }
  return {
    configured: true,
    url: supabaseUrl,
    error: null
  };
};

export const isSupabaseConfigured = (): boolean => {
  return getSupabaseConnectionStatus().configured;
};

const status = getSupabaseConnectionStatus();
if (!status.configured) {
  console.warn('⚠️ [HoneyChain Supabase]:', status.error);
}

export const supabase: SupabaseClient | null = status.configured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    })
  : null;

export interface DatabaseBottleRow {
  bottle_id: string;
  distributor_batch_id: string;
  size: string;
  status: 'Available' | 'Sold';
  price: number;
  beekeeper_id: string;
  hive_batch_id: string;
  moisture_level: string;
  c4_sugars: string;
  fssai_license: string;
  agmark_grade: string;
  lab_tested_by: string;
  hash_digest: string;
  qr_generated: boolean;
  qr_generated_at: string | null;
  created_at: string;
  sold_at: string | null;
}
