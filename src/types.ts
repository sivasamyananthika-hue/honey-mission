export type UserRole =
  | 'loading'
  | 'landing'
  | 'login'
  | 'beekeeper'
  | 'lab'
  | 'distributor'
  | 'middleman'
  | 'kvic'
  | 'admin'
  | 'customer';

export type BeekeeperTab =
  | 'dashboard'
  | 'hives'
  | 'batches'
  | 'create-batch'
  | 'harvest'
  | 'supply-chain'
  | 'traceability'
  | 'request-box'
  | 'requests-history'
  | 'profile';

export type LabTab =
  | 'overview'
  | 'pending'
  | 'completed'
  | 'test-form'
  | 'history'
  | 'profile';

export type DistributorTab =
  | 'dashboard'
  | 'supplies'
  | 'create-batch'
  | 'batches'
  | 'generate-qr'
  | 'bottles'
  | 'traceability'
  | 'profile';

export type MiddlemanTab = DistributorTab;

export type KvicTab =
  | 'dashboard'
  | 'beekeepers'
  | 'hives'
  | 'batches'
  | 'requests'
  | 'quality'
  | 'traceability'
  | 'reports'
  | 'alerts';

export type AdminTab =
  | 'overview'
  | 'beekeepers'
  | 'hives'
  | 'batches'
  | 'supplies'
  | 'distributors'
  | 'bottles'
  | 'quality'
  | 'subsidies'
  | 'traceability';

export interface AuthSession {
  isAuthenticated: boolean;
  role: 'beekeeper' | 'lab' | 'distributor' | 'kvic' | 'admin';
  email: string;
  name: string;
}

export interface HoneyPurityTest {
  id: string;
  sampleId: string;
  batchId: string;
  testedDate: string;
  moisture: string;
  hmf: string;
  sucrose: string;
  adulteration: 'Not Detected' | 'Detected';
  overallStatus: 'PASS' | 'FAIL';
  testedBy: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}


export type HiveHealth = 'healthy' | 'attention';

export interface Hive {
  id: string; // e.g. "H001"
  hiveNumber: string; // e.g. "Hive H001"
  status: HiveHealth;
  location: string;
  lastInspection: string;
  colonyType: string;
  note?: string;
  // Sensor fields (Section 6)
  hiveWeightKg: number; // e.g. 38.5
  sensorStatus: 'Connected' | 'Disconnected' | 'Calibrating';
  temperatureC: number; // e.g. 34
  humidityPercent: number; // e.g. 65
  lastSensorUpdate: string;
  batchId?: string; // e.g. "B001"
}

export interface BeekeeperBatch {
  id: string; // "B001"
  name: string; // "Summer Batch 01"
  hiveIds: string[]; // ["H001", "H002", "H003", ...]
  location: string;
  cluster?: string;
  creationDate: string;
  notes?: string;
  sensorTotalHoneyKg: number; // e.g. 42.5 (measured by hive sensors)
  sensorStatus: 'Connected' | 'Calibrating' | 'Offline';
  harvestStatus: 'Pending Harvest' | 'Harvested' | 'Supplied';
}

export interface HarvestRecord {
  id: string; // e.g. "HR-2026-001"
  batchId: string; // "B001"
  batchName: string;
  hiveIds: string[];
  harvestDate: string;
  honeyType: string;
  sensorHoneyKg: number; // Strictly Read-only from sensor (e.g. 42.5 kg)
  beekeeperId: string;
  beekeeperName: string;
  location: string;
  district?: string;
  cluster?: string;
  status: 'Harvested' | 'Supplied';
}

// Beekeeper Supply to Supply Chain (Sections 6 & 8)
export interface HoneySupplyRecord {
  id: string; // e.g. "SUP001"
  harvestRecordId: string; // "HR-2026-001"
  sourceBatchId: string; // "B001"
  sourceBatchName: string;
  sourceHiveIds: string[]; // ["H001", "H002", "H003", ...]
  beekeeperId: string; // "BK001"
  beekeeperName: string; // "Ravi Kumar"
  availableHarvestKg: number; // 42.5 kg (from sensor harvest, read-only)
  honeySentKg: number; // 40.0 kg (manually entered by beekeeper)
  wasteProducedKg: number; // 2.5 kg (manually entered by beekeeper)
  supplyDate: string; // "05 Sep 2026"
  honeyType: string;
  location: string;
  district?: string;
  cluster?: string;
  status: 'Available' | 'Assigned to Distributor Batch';
  distributorBatchId?: string; // "D001"
}

// Distributor Batch grouping multiple beekeepers (Sections 2 & 3)
export interface DistributorBatch {
  id: string; // e.g. "D001"
  name: string; // "Distributor Batch D001"
  supplyIds: string[]; // ["SUP001", "SUP002", "SUP003"]
  supplies: {
    supplyId: string;
    beekeeperId: string; // "BK001"
    beekeeperName: string; // "Ravi Kumar"
    sourceBatchId: string; // "B001"
    honeyKg: number; // 30.0 kg
    wasteKg: number; // 2.5 kg
    sourceHiveIds: string[];
    location: string;
    honeyType: string;
  }[];
  totalHoneyKg: number; // 80.0 kg (sum of supplies)
  totalWasteKg: number; // 5.5 kg
  beekeepersCount: number; // 3
  creationDate: string; // "05 Sep 2026"
  distributorId: string; // "DIST-01"
  distributorName: string; // "Kongu Natural Honey Hub"
  status: 'Batch Created' | 'Quality Verified' | 'Dispatched to KVIC Hub';
  destination?: string;
  cluster?: string;
  notes?: string;
}

export interface DistributorProfile {
  id: string; // "DIST-01"
  name: string; // "Kongu Natural Honey Hub"
  contactPerson: string; // "K. Soundararajan"
  phone: string;
  location: string;
  district: string;
  state: string;
  licenseNumber: string;
  registeredBeekeepersCount: number;
  totalBatchesCreated: number;
  totalHoneyProcuredKg: number;
}

// Bottle Traceability and QR Purchase Flow
export type BottleStatus = 'Available' | 'Sold';

export interface Bottle {
  id: string; // e.g. "B001"
  distributorBatchId: string; // e.g. "D001"
  size: string; // e.g. "500 ml"
  status: BottleStatus;
  qrGenerated: boolean;
  qrGeneratedAt?: string;
  soldAt?: string;
  price?: number; // Simulated price in INR, e.g. 350
  beekeeperId?: string;
  hiveBatchId?: string;
  moistureLevel?: string;
  c4Sugars?: string;
  fssaiLicense?: string;
  agmarkGrade?: string;
  labTestedBy?: string;
  hashDigest?: string;
  createdAt?: string;
}

// Backward compatibility shim during migration
export type HoneyCollection = HoneySupplyRecord;

export interface BeeBoxRequest {
  id: string; // "BOX-2026-0018"
  beekeeperId: string;
  beekeeperName: string;
  boxesCount: number;
  boxType: string;
  reason: string;
  farmLocation: string;
  district?: string;
  cluster?: string;
  submittedDate: string;
  status: 'submitted' | 'under_review' | 'approved' | 'delivered';
  timeline: {
    step: 'Request Submitted' | 'Under Review' | 'Approved' | 'Delivered';
    date: string;
    done: boolean;
  }[];
}

export interface BeekeeperProfile {
  id: string; // "BK-001"
  name: string;
  phone: string;
  location: string;
  district: string;
  state: string;
  cluster?: string;
  kvicCenter: string;
  totalHives: number;
  healthyHives: number;
  needsAttentionHives: number;
  totalHoneyHarvestedKg: number;
  activeSince: string;
  avatar: string;
  status: 'Active' | 'Under Training' | 'Inspection Scheduled';
}

export interface Notification {
  id: string;
  type: 'success' | 'warning' | 'danger' | 'info';
  message: string;
  timestamp: string;
  read: boolean;
}

export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  flag?: string;
}
