import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserRole,
  BeekeeperTab,
  DistributorTab,
  MiddlemanTab,
  KvicTab,
  LabTab,
  AdminTab,
  Hive,
  BeekeeperBatch,
  HarvestRecord,
  HoneySupplyRecord,
  DistributorBatch,
  DistributorProfile,
  BeeBoxRequest,
  BeekeeperProfile,
  Notification,
  Bottle,
  HoneyPurityTest,
  AuthSession,
} from '../types';
import {
  INITIAL_HIVES,
  INITIAL_BATCHES,
  INITIAL_HARVESTS,
  INITIAL_SUPPLIES,
  INITIAL_DISTRIBUTOR_BATCHES,
  DISTRIBUTOR_PROFILE,
  INITIAL_BOX_REQUESTS,
  INITIAL_BEEKEEPERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_BOTTLES,
  INITIAL_LAB_TESTS,
} from '../data/mockData';
import {
  fetchAllBottles,
  fetchBottleById,
  atomicPurchaseBottle,
  updateBottleQrGenerated,
  generateBatchQrs,
  subscribeToBottleUpdates,
  createBottlesForBatch,
  CreateBottlesParams
} from '../services/bottleDatabase';
import {
  fetchAllLabTests,
  saveLabTestToDatabase,
  subscribeToLabTestUpdates
} from '../services/labDatabase';

export const DEMO_STAFF_ACCOUNTS: Record<string, { role: 'beekeeper' | 'lab' | 'distributor' | 'kvic' | 'admin'; name: string }> = {
  'beekeeper@honeymission.demo': { role: 'beekeeper', name: 'Ramesh (Ravi Kumar)' },
  'lab@honeymission.demo': { role: 'lab', name: 'Dr. S. K. Narayanan (Chief Chemist)' },
  'distributor@honeymission.demo': { role: 'distributor', name: 'K. Soundararajan (Kongu Hub)' },
  'kvic@honeymission.demo': { role: 'kvic', name: 'Dr. Ramanathan (KVIC Nodal Officer - Erode Cluster)' },
  'admin@honeymission.demo': { role: 'admin', name: 'Director General (Honey Mission India - National Admin)' },
};


interface AppStateContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  beekeeperTab: BeekeeperTab;
  setBeekeeperTab: (tab: BeekeeperTab) => void;
  distributorTab: DistributorTab;
  setDistributorTab: (tab: DistributorTab) => void;
  middlemanTab: MiddlemanTab;
  setMiddlemanTab: (tab: MiddlemanTab) => void;
  kvicTab: KvicTab;
  setKvicTab: (tab: KvicTab) => void;
  labTab: LabTab;
  setLabTab: (tab: LabTab) => void;
  adminTab: AdminTab;
  setAdminTab: (tab: AdminTab) => void;

  // Auth & Session
  authSession: AuthSession | null;
  login: (email: string) => { success: boolean; role?: UserRole; error?: string };
  logout: () => void;

  // Data State
  hives: Hive[];
  batches: BeekeeperBatch[];
  harvests: HarvestRecord[];
  supplies: HoneySupplyRecord[];
  collections: HoneySupplyRecord[]; // Alias for backwards compatibility
  distributorBatches: DistributorBatch[];
  distributorProfile: DistributorProfile;
  boxRequests: BeeBoxRequest[];
  beekeepers: BeekeeperProfile[];
  notifications: Notification[];
  bottles: Bottle[];
  labTests: HoneyPurityTest[];

  // Active Selections
  selectedBatch: BeekeeperBatch | null;
  setSelectedBatch: (batch: BeekeeperBatch | null) => void;
  selectedDistributorBatch: DistributorBatch | null;
  setSelectedDistributorBatch: (batch: DistributorBatch | null) => void;
  selectedSupply: HoneySupplyRecord | null;
  setSelectedSupply: (supply: HoneySupplyRecord | null) => void;
  selectedHive: Hive | null;
  setSelectedHive: (hive: Hive | null) => void;
  selectedBeekeeper: BeekeeperProfile | null;
  setSelectedBeekeeper: (beekeeper: BeekeeperProfile | null) => void;
  selectedLabBatchId: string | null;
  setSelectedLabBatchId: (id: string | null) => void;
  activeBottleId: string | null;
  setActiveBottleId: (bottleId: string | null) => void;

  // Actions
  addHive: (newHive: Omit<Hive, 'id'>) => void;
  createBatch: (data: { name: string; hiveIds: string[]; location: string; notes?: string }) => BeekeeperBatch;
  recordBatchHarvest: (data: {
    batchId: string;
    harvestDate: string;
    honeyType: string;
  }) => HarvestRecord;
  submitSupplyToSupplyChain: (data: {
    harvestRecordId: string;
    batchId: string;
    honeySentKg: number;
    wasteProducedKg: number;
  }) => HoneySupplyRecord;
  createDistributorBatch: (data: {
    name: string;
    supplyIds: string[];
    destination?: string;
    notes?: string;
  }) => DistributorBatch;
  generateBottleQr: (bottleId: string) => Promise<void>;
  generateBatchQrs: (distributorBatchId: string) => Promise<{ success: boolean; updatedCount: number; error?: string }>;
  getBatchQrStatus: (distributorBatchId: string) => { totalBottles: number; qrCount: number; isGenerated: boolean };
  buyBottle: (bottleId: string) => Promise<{ success: boolean; error?: string }>;
  refreshBottles: () => Promise<void>;
  convertBatchToBottles: (params: CreateBottlesParams) => Promise<{ success: boolean; createdBottles?: Bottle[]; error?: string }>;
  isSyncingBottles: boolean;
  saveLabTest: (test: HoneyPurityTest) => Promise<{ success: boolean; test?: HoneyPurityTest; error?: string }>;
  getLabTestForBatch: (batchId: string) => HoneyPurityTest | undefined;
  submitBoxRequest: (data: {
    boxesCount: number;
    boxType: string;
    reason: string;
    farmLocation: string;
  }) => BeeBoxRequest;
  approveBoxRequest: (id: string) => void;
  rejectBoxRequest: (id: string) => void;
  replayLoading: () => void;
  resetAllData: () => void;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

const getInitialBottleParam = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const fromSearch = searchParams.get('bottle');
    if (fromSearch) return fromSearch.trim().toUpperCase();

    if (window.location.hash) {
      const hash = window.location.hash;
      const qIdx = hash.indexOf('?');
      if (qIdx !== -1) {
        const hashParams = new URLSearchParams(hash.substring(qIdx));
        const fromHash = hashParams.get('bottle');
        if (fromHash) return fromHash.trim().toUpperCase();
      }
      const match = hash.match(/[#/](?:bottle|scan)\/([A-Za-z0-9-_]+)/i);
      if (match) return match[1].trim().toUpperCase();
    }
  } catch {
    // fallback
  }
  return null;
};

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialBottleFromUrl = getInitialBottleParam();
  const [role, setRole] = useState<UserRole>(() => (initialBottleFromUrl ? 'customer' : 'login'));
  const [beekeeperTab, setBeekeeperTab] = useState<BeekeeperTab>('dashboard');
  const [distributorTab, setDistributorTab] = useState<DistributorTab>('dashboard');
  const [kvicTab, setKvicTab] = useState<KvicTab>('dashboard');
  const [labTab, setLabTab] = useState<LabTab>('overview');
  const [adminTab, setAdminTab] = useState<AdminTab>('overview');

  const [authSession, setAuthSession] = useState<AuthSession | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = sessionStorage.getItem('honeychain_auth_session');
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return null;
  });

  const [hives, setHives] = useState<Hive[]>(INITIAL_HIVES);
  const [batches, setBatches] = useState<BeekeeperBatch[]>(INITIAL_BATCHES);
  const [harvests, setHarvests] = useState<HarvestRecord[]>(INITIAL_HARVESTS);
  const [supplies, setSupplies] = useState<HoneySupplyRecord[]>(INITIAL_SUPPLIES);
  const [distributorBatches, setDistributorBatches] = useState<DistributorBatch[]>(INITIAL_DISTRIBUTOR_BATCHES);
  const [distributorProfile] = useState<DistributorProfile>(DISTRIBUTOR_PROFILE);
  const [boxRequests, setBoxRequests] = useState<BeeBoxRequest[]>(INITIAL_BOX_REQUESTS);
  const [beekeepers] = useState<BeekeeperProfile[]>(INITIAL_BEEKEEPERS);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const [bottles, setBottles] = useState<Bottle[]>(INITIAL_BOTTLES);
  const [labTests, setLabTests] = useState<HoneyPurityTest[]>(INITIAL_LAB_TESTS);
  const [isSyncingBottles, setIsSyncingBottles] = useState(false);
  const [activeBottleId, setActiveBottleId] = useState<string | null>(initialBottleFromUrl);
  const [selectedLabBatchId, setSelectedLabBatchId] = useState<string | null>(null);

  // Protected Role Setter: protects staff routes from unauthenticated direct switches
  const setRoleProtected = (newRole: UserRole) => {
    if (
      newRole === 'beekeeper' ||
      newRole === 'lab' ||
      newRole === 'distributor' ||
      newRole === 'middleman' ||
      newRole === 'kvic' ||
      newRole === 'admin'
    ) {
      const targetStaffRole = newRole === 'middleman' ? 'distributor' : newRole;
      if (!authSession || authSession.role !== targetStaffRole) {
        setRole('login');
        return;
      }
    }
    setRole(newRole);
  };

  const login = (email: string): { success: boolean; role?: UserRole; error?: string } => {
    const normalized = email.trim().toLowerCase();
    const account = DEMO_STAFF_ACCOUNTS[normalized];
    if (!account) {
      return {
        success: false,
        error: 'Invalid staff email. Please use your authorized Honey Mission demo email.'
      };
    }

    const session: AuthSession = {
      isAuthenticated: true,
      role: account.role,
      email: normalized,
      name: account.name
    };

    setAuthSession(session);
    try {
      sessionStorage.setItem('honeychain_auth_session', JSON.stringify(session));
    } catch {}

    setRole(account.role);
    return { success: true, role: account.role };
  };

  const logout = () => {
    setAuthSession(null);
    try {
      sessionStorage.removeItem('honeychain_auth_session');
    } catch {}
    setRole('login');
  };

  // Subscribe to real-time bottle updates across all devices
  useEffect(() => {
    const unsubscribe = subscribeToBottleUpdates((updatedBottles) => {
      if (Array.isArray(updatedBottles) && updatedBottles.length > 0) {
        setBottles(updatedBottles);
      }
    });

    fetchAllBottles().then((latest) => {
      if (Array.isArray(latest) && latest.length > 0) {
        setBottles(latest);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Subscribe to real-time honey purity tests
  useEffect(() => {
    const unsubscribe = subscribeToLabTestUpdates((updatedTests) => {
      if (Array.isArray(updatedTests) && updatedTests.length > 0) {
        setLabTests(updatedTests);
      }
    });

    fetchAllLabTests().then((latest) => {
      if (Array.isArray(latest) && latest.length > 0) {
        setLabTests(latest);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);


  const refreshBottles = async () => {
    setIsSyncingBottles(true);
    try {
      const latest = await fetchAllBottles();
      if (Array.isArray(latest) && latest.length > 0) {
        setBottles(latest);
      }
    } finally {
      setIsSyncingBottles(false);
    }
  };

  const [selectedBatch, setSelectedBatch] = useState<BeekeeperBatch | null>(null);
  const [selectedDistributorBatch, setSelectedDistributorBatch] = useState<DistributorBatch | null>(null);
  const [selectedSupply, setSelectedSupply] = useState<HoneySupplyRecord | null>(null);
  const [selectedHive, setSelectedHive] = useState<Hive | null>(null);
  const [selectedBeekeeper, setSelectedBeekeeper] = useState<BeekeeperProfile | null>(null);

  // Middleman Tab shim
  const middlemanTab = distributorTab;
  const setMiddlemanTab = setDistributorTab;

  // Generate Bottle QR in shared database
  const generateBottleQr = async (bottleId: string) => {
    await updateBottleQrGenerated(bottleId);
  };

  // Generate Batch QR in shared database for ALL bottles belonging to the batch
  const generateBatchQrsAction = async (distributorBatchId: string) => {
    const res = await generateBatchQrs(distributorBatchId);
    if (res.success) {
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          type: 'success',
          message: `🏷️ Generated & activated QR codes for all ${res.updatedCount} bottles in Batch #${distributorBatchId}.`,
          timestamp: 'Just now',
          read: false
        },
        ...prev
      ]);
    }
    return res;
  };

  // Helper to compute batch QR status
  const getBatchQrStatus = (distributorBatchId: string) => {
    const cleanId = (distributorBatchId || '').trim();
    const batchIds = [cleanId];
    if (cleanId.startsWith('DB')) {
      batchIds.push(cleanId.replace('DB', 'D'));
    } else if (cleanId.startsWith('D')) {
      batchIds.push(cleanId.replace('D', 'DB'));
    }

    const matchingBottles = bottles.filter((b) => batchIds.includes(b.distributorBatchId));
    const totalBottles = matchingBottles.length;
    const qrCount = matchingBottles.filter((b) => b.qrGenerated).length;
    const isGenerated = totalBottles > 0 && qrCount === totalBottles;

    return { totalBottles, qrCount, isGenerated };
  };

  // Customer Buys Bottle - Atomic cross-device execution
  const buyBottle = async (
    bottleId: string
  ): Promise<{ success: boolean; error?: string }> => {
    const result = await atomicPurchaseBottle(bottleId);
    if (result.success && result.bottle) {
      setBottles((prev) =>
        prev.map((b) => (b.id === result.bottle!.id ? result.bottle! : b))
      );

      // Record notification in distributor alert feed
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          type: 'success',
          message: `🎉 Bottle ${bottleId} purchased! Payment simulated & QR code deactivated.`,
          timestamp: 'Just now',
          read: false
        },
        ...prev
      ]);
      return { success: true };
    }
    return { success: false, error: result.error };
  };

  // Convert Distributor Batch into individual bottles in shared database
  const convertBatchToBottles = async (
    params: CreateBottlesParams
  ): Promise<{ success: boolean; createdBottles?: Bottle[]; error?: string }> => {
    const result = await createBottlesForBatch(params);
    if (result.success && result.createdBottles) {
      await refreshBottles();
      // Add notification in distributor alert feed
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          type: 'success',
          message: `🍾 Generated ${result.createdBottles!.length} bottles (${params.size}) for Batch #${params.distributorBatchId}.`,
          timestamp: 'Just now',
          read: false
        },
        ...prev
      ]);
    }
    return result;
  };

  // Add Hive
  const addHive = (hiveData: Omit<Hive, 'id'>) => {
    const newId = `H${String(hives.length + 1).padStart(3, '0')}`;
    const newHive: Hive = {
      ...hiveData,
      id: newId,
      hiveWeightKg: hiveData.hiveWeightKg || 38.0,
      sensorStatus: hiveData.sensorStatus || 'Connected',
      temperatureC: hiveData.temperatureC || 34.0,
      humidityPercent: hiveData.humidityPercent || 65,
      lastSensorUpdate: 'Just now'
    };
    setHives((prev) => [newHive, ...prev]);

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        type: 'info',
        message: `New hive ${newHive.hiveNumber} registered with IoT weight sensor scale.`,
        timestamp: 'Just now',
        read: false
      },
      ...prev
    ]);
  };

  // Create Beekeeper Hive Batch
  const createBatch = (data: {
    name: string;
    hiveIds: string[];
    location: string;
    notes?: string;
  }): BeekeeperBatch => {
    const newBatchId = `B${String(batches.length + 1).padStart(3, '0')}`;

    // Calculate aggregated honey based on sensors
    const totalSensorWeight = data.hiveIds.reduce((sum, hId) => {
      const h = hives.find((hive) => hive.id === hId);
      return sum + (h ? Math.max(0, Number((h.hiveWeightKg - 32.0).toFixed(1))) : 7.0);
    }, 0);

    const calculatedHoney = Number(Math.max(15, totalSensorWeight).toFixed(1));

    const newBatch: BeekeeperBatch = {
      id: newBatchId,
      name: data.name,
      hiveIds: data.hiveIds,
      location: data.location,
      creationDate: '05 Sep 2026',
      notes: data.notes || 'Aggregated hive batch for extraction',
      sensorTotalHoneyKg: calculatedHoney,
      sensorStatus: 'Connected',
      harvestStatus: 'Pending Harvest'
    };

    setBatches((prev) => [newBatch, ...prev]);

    // Update hives with new batchId
    setHives((prev) =>
      prev.map((h) => (data.hiveIds.includes(h.id) ? { ...h, batchId: newBatchId } : h))
    );

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        type: 'success',
        message: `Beekeeper Batch ${newBatch.id} created with ${data.hiveIds.length} hives. Live sensor scale: ${calculatedHoney} kg.`,
        timestamp: 'Just now',
        read: false
      },
      ...prev
    ]);

    return newBatch;
  };

  // Record Harvest (Strictly sensor-derived, NO wastage field - Section 5)
  const recordBatchHarvest = (data: {
    batchId: string;
    harvestDate: string;
    honeyType: string;
  }) => {
    const batch = batches.find((b) => b.id === data.batchId) || batches[0];
    const sensorHoney = batch.sensorTotalHoneyKg;

    const harvestId = `HR-2026-00${harvests.length + 1}`;

    const newRecord: HarvestRecord = {
      id: harvestId,
      batchId: batch.id,
      batchName: batch.name,
      hiveIds: batch.hiveIds,
      harvestDate: data.harvestDate,
      honeyType: data.honeyType,
      sensorHoneyKg: sensorHoney,
      beekeeperId: 'BK001',
      beekeeperName: 'Ramesh (Ravi Kumar)',
      location: batch.location,
      status: 'Harvested'
    };

    setHarvests((prev) => [newRecord, ...prev]);

    // Mark batch as harvested
    setBatches((prev) =>
      prev.map((b) => (b.id === batch.id ? { ...b, harvestStatus: 'Harvested' } : b))
    );

    // Notification
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        type: 'success',
        message: `Batch ${batch.id} harvest recorded (${sensorHoney} kg sensor data). Ready for supply chain dispatch.`,
        timestamp: 'Just now',
        read: false
      },
      ...prev
    ]);

    return newRecord;
  };

  // Submit Supply to Supply Chain (Sections 6 & 7)
  const submitSupplyToSupplyChain = (data: {
    harvestRecordId: string;
    batchId: string;
    honeySentKg: number;
    wasteProducedKg: number;
  }): HoneySupplyRecord => {
    const harvest = harvests.find((h) => h.id === data.harvestRecordId) || harvests[0];
    const batch = batches.find((b) => b.id === data.batchId) || batches[0];

    const maxNum = supplies.reduce((max, s) => {
      const num = parseInt(s.id.replace(/\D/g, ''), 10) || 0;
      return num > max ? num : max;
    }, 0);
    const supplyId = `SUP${String(maxNum + 1).padStart(3, '0')}`;

    const newSupply: HoneySupplyRecord = {
      id: supplyId,
      harvestRecordId: harvest ? harvest.id : 'HR-2026-001',
      sourceBatchId: batch ? batch.id : 'B001',
      sourceBatchName: batch ? batch.name : 'Summer Batch 01',
      sourceHiveIds: batch ? batch.hiveIds : ['H001', 'H002', 'H003', 'H004'],
      beekeeperId: 'BK001',
      beekeeperName: 'Ravi Kumar',
      availableHarvestKg: harvest ? harvest.sensorHoneyKg : 42.5,
      honeySentKg: data.honeySentKg,
      wasteProducedKg: data.wasteProducedKg,
      supplyDate: '05 Sep 2026',
      honeyType: harvest ? harvest.honeyType : 'Wildflower Honey',
      location: batch ? batch.location : 'Coimbatore, Tamil Nadu',
      status: 'Available'
    };

    setSupplies((prev) => [newSupply, ...prev]);

    // Mark harvest as Supplied
    if (harvest) {
      setHarvests((prev) =>
        prev.map((h) => (h.id === harvest.id ? { ...h, status: 'Supplied' } : h))
      );
    }

    // Notification
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        type: 'success',
        message: `Supply record #${supplyId} submitted: ${data.honeySentKg} kg dispatched to distributor (Comb waste: ${data.wasteProducedKg} kg).`,
        timestamp: 'Just now',
        read: false
      },
      ...prev
    ]);

    return newSupply;
  };

  // Create Distributor Batch (Sections 2 & 3)
  const createDistributorBatch = (data: {
    name: string;
    supplyIds: string[];
    destination?: string;
    notes?: string;
  }): DistributorBatch => {
    const maxNum = distributorBatches.reduce((max, b) => {
      const num = parseInt(b.id.replace(/\D/g, ''), 10) || 0;
      return num > max ? num : max;
    }, 0);
    const newId = `D${String(maxNum + 1).padStart(3, '0')}`;

    // Gather selected supplies
    const selected = supplies.filter((s) => data.supplyIds.includes(s.id));

    const totalHoney = Number(
      selected.reduce((acc, s) => acc + s.honeySentKg, 0).toFixed(1)
    );
    const totalWaste = Number(
      selected.reduce((acc, s) => acc + s.wasteProducedKg, 0).toFixed(1)
    );

    // Get unique beekeepers count
    const beekeeperIds = Array.from(new Set(selected.map((s) => s.beekeeperId)));

    const newBatch: DistributorBatch = {
      id: newId,
      name: data.name || `Distributor Batch ${newId}`,
      supplyIds: data.supplyIds,
      supplies: selected.map((s) => ({
        supplyId: s.id,
        beekeeperId: s.beekeeperId,
        beekeeperName: s.beekeeperName,
        sourceBatchId: s.sourceBatchId,
        honeyKg: s.honeySentKg,
        wasteKg: s.wasteProducedKg,
        sourceHiveIds: s.sourceHiveIds,
        location: s.location,
        honeyType: s.honeyType
      })),
      totalHoneyKg: totalHoney,
      totalWasteKg: totalWaste,
      beekeepersCount: beekeeperIds.length,
      creationDate: '05 Sep 2026',
      distributorId: distributorProfile.id,
      distributorName: distributorProfile.name,
      status: 'Batch Created',
      destination: data.destination || 'KVIC Central Quality Lab, Erode',
      notes: data.notes || 'Multi-beekeeper supply batch grouped for processing.'
    };

    // Update status of supplies to assigned
    setSupplies((prev) =>
      prev.map((s) =>
        data.supplyIds.includes(s.id)
          ? { ...s, status: 'Assigned to Distributor Batch', distributorBatchId: newId }
          : s
      )
    );

    setDistributorBatches((prev) => [newBatch, ...prev]);

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        type: 'success',
        message: `Distributor Batch #${newId} created: ${totalHoney} kg aggregated from ${beekeeperIds.length} beekeepers.`,
        timestamp: 'Just now',
        read: false
      },
      ...prev
    ]);

    return newBatch;
  };

  // Submit Bee Box Request by Beekeeper
  const submitBoxRequest = (data: {
    boxesCount: number;
    boxType: string;
    reason: string;
    farmLocation: string;
  }): BeeBoxRequest => {
    const newReq: BeeBoxRequest = {
      id: `REQ-${Date.now().toString().slice(-4)}`,
      beekeeperId: 'BK-001',
      beekeeperName: 'Ramesh Kumar',
      farmLocation: data.farmLocation,
      boxesCount: data.boxesCount,
      boxType: data.boxType,
      reason: data.reason,
      submittedDate: '05 Sep 2026',
      status: 'submitted',
      timeline: [
        { step: 'Request Submitted', date: '05 Sep 2026', done: true },
        { step: 'Under Review', date: 'Expected 06 Sep 2026', done: false },
        { step: 'Approved', date: 'Pending', done: false },
        { step: 'Delivered', date: 'Pending', done: false },
      ]
    };

    setBoxRequests((prev) => [newReq, ...prev]);

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        type: 'info',
        message: `Bee-box request #${newReq.id} submitted for ${data.boxesCount} boxes. Forwarded to KVIC Coimbatore office.`,
        timestamp: 'Just now',
        read: false
      },
      ...prev
    ]);

    return newReq;
  };

  // Approve Box Request by KVIC
  const approveBoxRequest = (id: string) => {
    setBoxRequests((prev) =>
      prev.map((req) => {
        if (req.id === id) {
          return {
            ...req,
            status: 'approved' as const,
            timeline: req.timeline.map((item) => {
              if (item.step === 'Approved') {
                return { ...item, date: '05 Sep 2026 - Approved by KVIC', done: true };
              }
              return item;
            })
          };
        }
        return req;
      })
    );

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        type: 'success',
        message: `KVIC Officer Dr. Ramanathan approved bee-box request ${id}!`,
        timestamp: 'Just now',
        read: false
      },
      ...prev
    ]);
  };

  // Save Lab Test
  const saveLabTest = async (
    test: HoneyPurityTest
  ): Promise<{ success: boolean; test?: HoneyPurityTest; error?: string }> => {
    const res = await saveLabTestToDatabase(test);
    if (res.success && res.test) {
      setLabTests((prev) => {
        const idx = prev.findIndex(
          (t) => t.id === test.id || t.sampleId === test.sampleId || t.batchId === test.batchId
        );
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = res.test!;
          return updated;
        }
        return [res.test!, ...prev];
      });

      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          type: res.test!.overallStatus === 'PASS' ? 'success' : 'danger',
          message: `🧪 Lab Purity Test for Batch #${test.batchId} saved: ${res.test!.overallStatus} (${res.test!.moisture} moisture).`,
          timestamp: 'Just now',
          read: false
        },
        ...prev
      ]);
    }
    return res;
  };

  // Get Lab Test for Batch
  const getLabTestForBatch = (batchId: string): HoneyPurityTest | undefined => {
    if (!batchId) return undefined;
    const normalized = batchId.trim().toUpperCase();
    return labTests.find(
      (t) =>
        t.batchId.toUpperCase() === normalized ||
        t.batchId.replace('DB', 'D').toUpperCase() === normalized.replace('DB', 'D')
    );
  };

  // Reject Box Request
  const rejectBoxRequest = (id: string) => {
    setBoxRequests((prev) => prev.filter((r) => r.id !== id));
  };

  // Replay Loading
  const replayLoading = () => {
    setRole('loading');
  };

  // Reset All Data
  const resetAllData = () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('honeychain_bottles_v2');
      } catch {
        // fallback
      }
    }
    setHives(INITIAL_HIVES);
    setBatches(INITIAL_BATCHES);
    setHarvests(INITIAL_HARVESTS);
    setSupplies(INITIAL_SUPPLIES);
    setDistributorBatches(INITIAL_DISTRIBUTOR_BATCHES);
    setBoxRequests(INITIAL_BOX_REQUESTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setBottles(INITIAL_BOTTLES);
    setLabTests(INITIAL_LAB_TESTS);
    setActiveBottleId(null);
  };

  return (
    <AppStateContext.Provider
      value={{
        role,
        setRole: setRoleProtected,
        beekeeperTab,
        setBeekeeperTab,
        distributorTab,
        setDistributorTab,
        middlemanTab,
        setMiddlemanTab,
        kvicTab,
        setKvicTab,
        labTab,
        setLabTab,
        adminTab,
        setAdminTab,
        authSession,
        login,
        logout,
        hives,
        batches,
        harvests,
        supplies,
        collections: supplies,
        distributorBatches,
        distributorProfile,
        boxRequests,
        beekeepers,
        notifications,
        bottles,
        labTests,
        activeBottleId,
        setActiveBottleId,
        selectedBatch,
        setSelectedBatch,
        selectedDistributorBatch,
        setSelectedDistributorBatch,
        selectedSupply,
        setSelectedSupply,
        selectedHive,
        setSelectedHive,
        selectedBeekeeper,
        setSelectedBeekeeper,
        selectedLabBatchId,
        setSelectedLabBatchId,
        addHive,
        createBatch,
        recordBatchHarvest,
        submitSupplyToSupplyChain,
        createDistributorBatch,
        generateBottleQr,
        generateBatchQrs: generateBatchQrsAction,
        getBatchQrStatus,
        buyBottle,
        refreshBottles,
        convertBatchToBottles,
        isSyncingBottles,
        saveLabTest,
        getLabTestForBatch,
        submitBoxRequest,
        approveBoxRequest,
        rejectBoxRequest,
        replayLoading,
        resetAllData,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = (): AppStateContextType => {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
};
