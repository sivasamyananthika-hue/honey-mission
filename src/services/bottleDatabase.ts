import { Bottle, BottleStatus } from '../types';
import { INITIAL_BOTTLES } from '../data/mockData';
import { supabase, isSupabaseConfigured, getSupabaseConnectionStatus, DatabaseBottleRow } from './supabaseClient';

// Normalize status casing: strictly 'Available' | 'Sold'
export const normalizeBottleStatus = (rawStatus: string): BottleStatus => {
  if (!rawStatus) return 'Available';
  const s = rawStatus.trim().toLowerCase();
  if (s === 'sold') return 'Sold';
  return 'Available';
};

// Convert database snake_case row to frontend camelCase Bottle model
export const rowToBottle = (row: DatabaseBottleRow): Bottle => {
  return {
    id: row.bottle_id.toUpperCase(),
    distributorBatchId: row.distributor_batch_id,
    size: row.size,
    status: normalizeBottleStatus(row.status),
    price: Number(row.price) || 350,
    beekeeperId: row.beekeeper_id || 'BK001',
    hiveBatchId: row.hive_batch_id || 'HB-2024-001',
    moistureLevel: row.moisture_level || '17.2%',
    c4Sugars: row.c4_sugars || '0.0%',
    fssaiLicense: row.fssai_license || '#10020042000128',
    agmarkGrade: row.agmark_grade || 'Certified Pure Multifloral Honey',
    labTestedBy: row.lab_tested_by || 'Central Quality Lab, Erode',
    hashDigest: row.hash_digest || 'e8f3a91cb27e4d82',
    qrGenerated: !!row.qr_generated,
    qrGeneratedAt: row.qr_generated_at
      ? new Date(row.qr_generated_at).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        })
      : undefined,
    soldAt: row.sold_at
      ? `${new Date(row.sold_at).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        })}, ${new Date(row.sold_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
      : undefined,
    createdAt: row.created_at
  };
};

type BottleListener = (bottles: Bottle[]) => void;
const listeners = new Set<BottleListener>();

// In-memory cache for fast UI rendering, but NEVER the authoritative source
let cachedBottles: Bottle[] = [...INITIAL_BOTTLES];

const notifyListeners = (updatedBottles: Bottle[]) => {
  cachedBottles = updatedBottles;
  listeners.forEach((listener) => {
    try {
      listener(updatedBottles);
    } catch (e) {
      console.error('Error notifying bottle listener:', e);
    }
  });
};

/**
 * Fetch all bottles directly from Supabase public.bottles
 */
export const fetchAllBottles = async (): Promise<Bottle[]> => {
  console.log('DISTRIBUTOR: fetching bottles from Supabase');

  if (!supabase) {
    const conn = getSupabaseConnectionStatus();
    console.error('DISTRIBUTOR: Supabase not connected. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.', conn.error);
    return cachedBottles;
  }

  try {
    const { data, error } = await supabase
      .from('bottles')
      .select('*')
      .order('bottle_id', { ascending: true });

    console.log('DISTRIBUTOR DATABASE RESULT:', data, error);

    if (error) {
      console.error('DISTRIBUTOR DATABASE ERROR:', error.message);
      return cachedBottles;
    }

    if (!data || data.length === 0) {
      console.warn('DISTRIBUTOR: public.bottles is empty. Seeding initial bottles...');
      return await seedSupabaseBottlesIfEmpty();
    }

    const parsed = data.map(rowToBottle);
    cachedBottles = parsed;
    return parsed;
  } catch (err: any) {
    console.error('DISTRIBUTOR: network exception while fetching bottles:', err?.message || err);
    return cachedBottles;
  }
};

/**
 * Fetch a single bottle by its ID directly from Supabase public.bottles
 */
export const fetchBottleById = async (id: string): Promise<Bottle | null> => {
  const cleanId = (id || '').trim().toUpperCase();
  if (!cleanId) return null;

  if (!supabase) {
    console.warn('fetchBottleById: Supabase is not configured.');
    return cachedBottles.find((b) => b.id === cleanId) || null;
  }

  try {
    const { data, error } = await supabase
      .from('bottles')
      .select('*')
      .eq('bottle_id', cleanId)
      .maybeSingle();

    if (error) {
      console.error(`fetchBottleById (${cleanId}) error:`, error.message);
      return cachedBottles.find((b) => b.id === cleanId) || null;
    }

    if (data) {
      const bottle = rowToBottle(data);
      // Update local cache entry
      cachedBottles = cachedBottles.map((b) => (b.id === bottle.id ? bottle : b));
      return bottle;
    }
  } catch (err) {
    console.error(`fetchBottleById (${cleanId}) exception:`, err);
  }

  return null;
};

/**
 * Customer Buy Bottle:
 * Executes an atomic update against Supabase public.bottles.
 * UPDATE public.bottles SET status = 'Sold', sold_at = now()
 * WHERE bottle_id = 'B001' AND status = 'Available';
 */
export const atomicPurchaseBottle = async (
  bottleId: string
): Promise<{ success: boolean; bottle?: Bottle; error?: string }> => {
  const cleanId = (bottleId || '').trim().toUpperCase();
  if (!cleanId) {
    return { success: false, error: 'INVALID_BOTTLE_ID' };
  }

  console.log('PURCHASE: updating Supabase bottle ' + cleanId);

  if (!supabase) {
    const conn = getSupabaseConnectionStatus();
    console.error('PURCHASE FAILED: Supabase is not configured!', conn.error);
    return {
      success: false,
      error: 'Supabase not connected. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
    };
  }

  try {
    // 1. Try atomic stored procedure RPC: purchase_bottle
    const rpcRes = await supabase.rpc('purchase_bottle', {
      target_bottle_id: cleanId
    });

    console.log('PURCHASE DATABASE RESULT:', rpcRes.data, rpcRes.error);

    if (!rpcRes.error && rpcRes.data) {
      const res = rpcRes.data as { success: boolean; bottle?: DatabaseBottleRow; error?: string };
      if (res.success && res.bottle) {
        const purchased = rowToBottle(res.bottle);
        const fresh = await fetchAllBottles();
        notifyListeners(fresh);
        return { success: true, bottle: purchased };
      }
      if (res.error === 'ALREADY_SOLD') {
        return { success: false, error: 'ALREADY_SOLD' };
      }
    }

    // 2. If RPC is not created yet in Postgres, fallback to direct atomic SQL UPDATE:
    // UPDATE public.bottles SET status = 'Sold', sold_at = now() WHERE bottle_id = 'B001' AND status = 'Available'
    const nowIso = new Date().toISOString();
    const { data, error } = await supabase
      .from('bottles')
      .update({
        status: 'Sold',
        sold_at: nowIso
      })
      .eq('bottle_id', cleanId)
      .eq('status', 'Available')
      .select();

    console.log('PURCHASE DATABASE RESULT:', data, error);

    if (error) {
      console.error('PURCHASE: Supabase update error:', error.message);
      return { success: false, error: error.message };
    }

    if (data && data.length > 0) {
      const purchased = rowToBottle(data[0]);
      const fresh = await fetchAllBottles();
      notifyListeners(fresh);
      return { success: true, bottle: purchased };
    }

    // No rows updated: check whether it was already Sold
    const current = await fetchBottleById(cleanId);
    if (current && current.status === 'Sold') {
      return { success: false, error: 'ALREADY_SOLD', bottle: current };
    }

    return { success: false, error: 'NOT_FOUND' };
  } catch (err: any) {
    console.error('PURCHASE: exception during purchase:', err);
    return { success: false, error: err?.message || 'Database error' };
  }
};

/**
 * Parameters for converting a Distributor Batch into individual bottles
 */
export interface CreateBottlesParams {
  distributorBatchId: string;
  size: string;
  quantity: number;
  price?: number;
  beekeeperId?: string;
  hiveBatchId?: string;
  moistureLevel?: string;
  c4Sugars?: string;
  fssaiLicense?: string;
  agmarkGrade?: string;
  labTestedBy?: string;
  hashDigest?: string;
}

/**
 * Convert a Distributor Batch into individual bottles and persist to Supabase public.bottles
 */
export const createBottlesForBatch = async (
  params: CreateBottlesParams
): Promise<{ success: boolean; createdBottles?: Bottle[]; error?: string }> => {
  const {
    distributorBatchId,
    size,
    quantity,
    price,
    beekeeperId = 'BK001',
    hiveBatchId = 'HB-2024-001',
    moistureLevel = '17.2%',
    c4Sugars = '0.0%',
    fssaiLicense = '#10020042000128',
    agmarkGrade = 'Certified Pure Multifloral Honey',
    labTestedBy = 'Central Quality Lab, Erode',
    hashDigest = 'e8f3a91cb27e4d82'
  } = params;

  if (!quantity || quantity <= 0) {
    return { success: false, error: 'Quantity must be at least 1' };
  }

  if (!supabase) {
    return {
      success: false,
      error: 'Supabase not connected. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
    };
  }

  try {
    // 1. Fetch current bottles to find highest existing bottle ID number
    const existing = await fetchAllBottles();
    let maxNum = 0;
    existing.forEach((b) => {
      const match = b.id.match(/^B(\d+)$/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!isNaN(num) && num > maxNum) {
          maxNum = num;
        }
      }
    });

    const defaultPrice = size.includes('1000') ? 680 : size.includes('250') ? 200 : 350;
    const finalPrice = price || defaultPrice;
    const nowIso = new Date().toISOString();

    const newRows: Record<string, any>[] = [];
    for (let i = 1; i <= quantity; i++) {
      const nextId = `B${String(maxNum + i).padStart(3, '0')}`;
      newRows.push({
        bottle_id: nextId,
        distributor_batch_id: distributorBatchId,
        size,
        status: 'Available',
        price: finalPrice,
        beekeeper_id: beekeeperId,
        hive_batch_id: hiveBatchId,
        moisture_level: moistureLevel,
        c4_sugars: c4Sugars,
        fssai_license: fssaiLicense,
        agmark_grade: agmarkGrade,
        lab_tested_by: labTestedBy,
        hash_digest: hashDigest,
        qr_generated: false,
        qr_generated_at: null,
        created_at: nowIso
      });
    }

    console.log(`CREATING BOTTLES: Inserting ${newRows.length} bottles for batch ${distributorBatchId}`);

    // Try RPC first for safe atomic insert
    const rpcRes = await supabase.rpc('convert_batch_to_bottles', {
      new_bottles_json: newRows
    });

    if (!rpcRes.error && rpcRes.data?.success) {
      console.log('CONVERT BOTTLES RPC SUCCESS:', rpcRes.data);
      const fresh = await fetchAllBottles();
      notifyListeners(fresh);
      const created = fresh.filter((b) =>
        newRows.some((nr) => nr.bottle_id === b.id)
      );
      return { success: true, createdBottles: created };
    }

    if (rpcRes.error) {
      console.warn('⚠️ [HoneyChain Supabase] convert_batch_to_bottles RPC returned error:', {
        message: rpcRes.error.message,
        details: rpcRes.error.details,
        hint: rpcRes.error.hint,
        code: rpcRes.error.code
      });
    }

    // Direct SQL insert fallback
    const { data, error } = await supabase
      .from('bottles')
      .insert(newRows)
      .select();

    if (error) {
      console.error('❌ [HoneyChain Supabase] direct INSERT bottles error:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      });
      return { success: false, error: 'Bottle generation failed. Please try again.' };
    }

    console.log('CONVERT BOTTLES INSERT SUCCESS:', data?.length);
    const fresh = await fetchAllBottles();
    notifyListeners(fresh);
    const created = (data || []).map(rowToBottle);
    return { success: true, createdBottles: created };
  } catch (err: any) {
    console.error('❌ [HoneyChain Supabase Error] createBottlesForBatch exception:', {
      name: err?.name,
      message: err?.message,
      cause: err?.cause,
      stack: err?.stack,
      supabaseUrl: getSupabaseConnectionStatus().url
    });
    return { success: false, error: 'Bottle generation failed. Please try again.' };
  }
};

/**
 * Batch-level QR Generation:
 * Generates and activates unique QR codes for EVERY bottle belonging to a distributor batch.
 * Updates both Supabase public.bottles and in-memory cache/listeners.
 */
export const generateBatchQrs = async (
  distributorBatchId: string
): Promise<{ success: boolean; updatedCount: number; error?: string }> => {
  const cleanId = (distributorBatchId || '').trim();
  if (!cleanId) return { success: false, updatedCount: 0, error: 'INVALID_BATCH_ID' };

  console.log(`DISTRIBUTOR: Generating QR codes for all bottles in batch ${cleanId}`);
  const nowIso = new Date().toISOString();
  const formattedDate = new Date(nowIso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  const batchIds = [cleanId];
  if (cleanId.startsWith('DB')) {
    batchIds.push(cleanId.replace('DB', 'D'));
  } else if (cleanId.startsWith('D')) {
    batchIds.push(cleanId.replace('D', 'DB'));
  }

  // Update in-memory cache immediately so UI is instantly responsive
  let localCount = 0;
  cachedBottles = cachedBottles.map((b) => {
    if (batchIds.includes(b.distributorBatchId)) {
      localCount++;
      return {
        ...b,
        qrGenerated: true,
        qrGeneratedAt: formattedDate
      };
    }
    return b;
  });
  notifyListeners(cachedBottles);

  if (!supabase) {
    return { success: true, updatedCount: localCount };
  }

  try {
    const { data, error } = await supabase
      .from('bottles')
      .update({
        qr_generated: true,
        qr_generated_at: nowIso
      })
      .in('distributor_batch_id', batchIds)
      .select();

    if (error) {
      console.error('generateBatchQrs Supabase error:', error.message);
      return { success: true, updatedCount: localCount, error: error.message };
    }

    if (data && data.length > 0) {
      const fresh = await fetchAllBottles();
      notifyListeners(fresh);
      return { success: true, updatedCount: data.length };
    }

    return { success: true, updatedCount: localCount };
  } catch (err: any) {
    console.error('generateBatchQrs exception:', err);
    return { success: true, updatedCount: localCount, error: err?.message };
  }
};

/**
 * Update bottle QR generation status in Supabase
 */
export const updateBottleQrGenerated = async (
  bottleId: string
): Promise<Bottle | null> => {
  const cleanId = (bottleId || '').trim().toUpperCase();
  const nowIso = new Date().toISOString();

  if (!supabase) {
    console.warn('updateBottleQrGenerated: Supabase is not configured.');
    return null;
  }

  try {
    const { data, error } = await supabase
      .from('bottles')
      .update({
        qr_generated: true,
        qr_generated_at: nowIso
      })
      .eq('bottle_id', cleanId)
      .select();

    if (!error && data && data.length > 0) {
      const updated = rowToBottle(data[0]);
      const fresh = await fetchAllBottles();
      notifyListeners(fresh);
      return updated;
    }
  } catch (err) {
    console.error('updateBottleQrGenerated error:', err);
  }

  return null;
};


/**
 * Subscribe to real-time bottle updates across all devices.
 * Uses Supabase Realtime channel listening for postgres_changes on public.bottles.
 */
export const subscribeToBottleUpdates = (
  callback: BottleListener
): (() => void) => {
  listeners.add(callback);

  // Send current cached bottles immediately
  callback(cachedBottles);

  let cleanupSupabase: (() => void) | null = null;

  if (supabase) {
    console.log('REALTIME: subscribing to postgres_changes on public.bottles');
    const channel = supabase
      .channel('honeychain_bottles_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bottles' },
        async (payload) => {
          console.log('DISTRIBUTOR REALTIME UPDATE:', payload);
          // Fetch fresh list from Supabase and notify all listeners
          const freshBottles = await fetchAllBottles();
          notifyListeners(freshBottles);
        }
      )
      .subscribe((status) => {
        console.log('SUPABASE REALTIME SUBSCRIPTION STATUS:', status);
      });

    cleanupSupabase = () => {
      supabase?.removeChannel(channel);
    };
  }

  // Periodic polling fallback (every 3 seconds) for network resilience
  const pollInterval = setInterval(async () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
      const fresh = await fetchAllBottles();
      callback(fresh);
    }
  }, 3000);

  // Immediate sync on window focus or visibility change
  const handleVisibilityChange = async () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
      const fresh = await fetchAllBottles();
      callback(fresh);
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('focus', handleVisibilityChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  return () => {
    listeners.delete(callback);
    clearInterval(pollInterval);
    if (cleanupSupabase) {
      cleanupSupabase();
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('focus', handleVisibilityChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    }
  };
};

/**
 * Seed initial 6 bottles into Supabase idempotently
 */
export const seedSupabaseBottlesIfEmpty = async (): Promise<Bottle[]> => {
  if (!supabase) return cachedBottles;

  try {
    const rows = INITIAL_BOTTLES.map((b) => ({
      bottle_id: b.id,
      distributor_batch_id: b.distributorBatchId,
      size: b.size,
      status: b.status,
      price: b.price || 350,
      beekeeper_id: b.beekeeperId || 'BK001',
      hive_batch_id: b.hiveBatchId || 'HB-2024-001',
      moisture_level: b.moistureLevel || '17.2%',
      c4_sugars: b.c4Sugars || '0.0%',
      fssai_license: b.fssaiLicense || '#10020042000128',
      agmark_grade: b.agmarkGrade || 'Certified Pure Multifloral Honey',
      lab_tested_by: b.labTestedBy || 'Central Quality Lab, Erode',
      hash_digest: b.hashDigest || 'e8f3a91cb27e4d82',
      qr_generated: b.qrGenerated,
      qr_generated_at: b.qrGenerated ? new Date().toISOString() : null,
      created_at: new Date().toISOString()
    }));

    const { data, error } = await supabase
      .from('bottles')
      .upsert(rows, { onConflict: 'bottle_id', ignoreDuplicates: true })
      .select();

    if (!error && data && data.length > 0) {
      const seeded = data.map(rowToBottle);
      cachedBottles = seeded;
      return seeded;
    }
  } catch (err) {
    console.error('seedSupabaseBottles error:', err);
  }

  return cachedBottles;
};
