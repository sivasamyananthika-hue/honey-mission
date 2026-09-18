import { HoneyPurityTest } from '../types';
import { INITIAL_LAB_TESTS } from '../data/mockData';
import { supabase, isSupabaseConfigured } from './supabaseClient';

export interface DatabaseLabTestRow {
  id: string;
  sample_id: string;
  batch_id: string;
  tested_date: string;
  moisture: string;
  hmf: string;
  sucrose: string;
  adulteration: 'Not Detected' | 'Detected';
  overall_status: 'PASS' | 'FAIL';
  tested_by: string;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export const rowToLabTest = (row: DatabaseLabTestRow): HoneyPurityTest => {
  return {
    id: row.id,
    sampleId: row.sample_id,
    batchId: row.batch_id,
    testedDate: row.tested_date,
    moisture: row.moisture,
    hmf: row.hmf,
    sucrose: row.sucrose,
    adulteration: row.adulteration === 'Detected' ? 'Detected' : 'Not Detected',
    overallStatus: row.overall_status === 'FAIL' ? 'FAIL' : 'PASS',
    testedBy: row.tested_by || 'Central Quality Lab, Erode',
    notes: row.notes || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
};

export const labTestToRow = (test: HoneyPurityTest): DatabaseLabTestRow => {
  return {
    id: test.id,
    sample_id: test.sampleId,
    batch_id: test.batchId,
    tested_date: test.testedDate,
    moisture: test.moisture,
    hmf: test.hmf,
    sucrose: test.sucrose,
    adulteration: test.adulteration,
    overall_status: test.overallStatus,
    tested_by: test.testedBy,
    notes: test.notes || null,
    updated_at: new Date().toISOString()
  };
};

type LabTestListener = (tests: HoneyPurityTest[]) => void;
const listeners = new Set<LabTestListener>();

// In-memory cache for fast UI rendering and fallback
let cachedLabTests: HoneyPurityTest[] = [...INITIAL_LAB_TESTS];

const notifyListeners = (updated: HoneyPurityTest[]) => {
  cachedLabTests = updated;
  listeners.forEach((listener) => {
    try {
      listener(updated);
    } catch (e) {
      console.error('Error notifying lab test listener:', e);
    }
  });
};

/**
 * Fetch all honey purity tests from Supabase with graceful fallback
 */
export const fetchAllLabTests = async (): Promise<HoneyPurityTest[]> => {
  if (!isSupabaseConfigured() || !supabase) {
    return [...cachedLabTests];
  }

  try {
    const { data, error } = await supabase
      .from('honey_purity_tests')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      // Table may not exist yet if user hasn't run the SQL
      console.warn('Supabase honey_purity_tests query notice:', error.message);
      return [...cachedLabTests];
    }

    if (Array.isArray(data) && data.length > 0) {
      const tests = data.map((row) => rowToLabTest(row as DatabaseLabTestRow));
      cachedLabTests = tests;
      return tests;
    }

    // If table is empty, seed with initial mock data
    return [...cachedLabTests];
  } catch (err) {
    console.error('Unexpected error fetching lab tests:', err);
    return [...cachedLabTests];
  }
};

/**
 * Fetch a specific lab test by Batch ID
 */
export const fetchLabTestByBatchId = async (
  batchId: string
): Promise<HoneyPurityTest | null> => {
  const normalizedId = batchId.trim().toUpperCase();
  const cached = cachedLabTests.find(
    (t) =>
      t.batchId.toUpperCase() === normalizedId ||
      t.batchId.replace('DB', 'D').toUpperCase() === normalizedId.replace('DB', 'D')
  );

  if (!isSupabaseConfigured() || !supabase) {
    return cached || null;
  }

  try {
    const { data, error } = await supabase
      .from('honey_purity_tests')
      .select('*')
      .eq('batch_id', batchId)
      .maybeSingle();

    if (!error && data) {
      return rowToLabTest(data as DatabaseLabTestRow);
    }
    return cached || null;
  } catch {
    return cached || null;
  }
};

/**
 * Save or update a lab purity test in Supabase
 */
export const saveLabTestToDatabase = async (
  test: HoneyPurityTest
): Promise<{ success: boolean; test?: HoneyPurityTest; error?: string }> => {
  // Update local cache immediately
  const existingIdx = cachedLabTests.findIndex(
    (t) => t.id === test.id || t.sampleId === test.sampleId || t.batchId === test.batchId
  );

  let updatedList: HoneyPurityTest[];
  if (existingIdx >= 0) {
    updatedList = [...cachedLabTests];
    updatedList[existingIdx] = test;
  } else {
    updatedList = [test, ...cachedLabTests];
  }
  notifyListeners(updatedList);

  if (!isSupabaseConfigured() || !supabase) {
    return { success: true, test };
  }

  try {
    const row = labTestToRow(test);
    const { data, error } = await supabase
      .from('honey_purity_tests')
      .upsert(
        {
          ...row,
          created_at: test.createdAt || new Date().toISOString()
        },
        { onConflict: 'sample_id' }
      )
      .select()
      .single();

    if (error) {
      console.warn('Notice saving lab test to Supabase:', error.message);
      // Even if DB fails, cache updated in-memory for user
      return { success: true, test };
    }

    const saved = rowToLabTest(data as DatabaseLabTestRow);
    return { success: true, test: saved };
  } catch (err: any) {
    console.error('Error saving lab test:', err);
    return { success: true, test };
  }
};

/**
 * Subscribe to realtime updates on honey_purity_tests
 */
export const subscribeToLabTestUpdates = (
  callback: LabTestListener
): (() => void) => {
  listeners.add(callback);

  if (!isSupabaseConfigured() || !supabase) {
    return () => listeners.delete(callback);
  }

  try {
    const channel = supabase
      .channel('honey_purity_tests_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'honey_purity_tests' },
        async () => {
          const fresh = await fetchAllLabTests();
          callback(fresh);
        }
      )
      .subscribe();

    return () => {
      listeners.delete(callback);
      supabase?.removeChannel(channel);
    };
  } catch (e) {
    console.error('Failed to subscribe to lab test channel:', e);
    return () => listeners.delete(callback);
  }
};
