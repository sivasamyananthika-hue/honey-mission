import {
  Hive,
  BeekeeperBatch,
  HarvestRecord,
  HoneySupplyRecord,
  DistributorBatch,
  DistributorProfile,
  BeeBoxRequest,
  BeekeeperProfile,
  Notification,
  Bottle
} from '../types';

export const INITIAL_HIVES: Hive[] = [
  {
    id: 'H001',
    hiveNumber: 'Hive H001',
    status: 'healthy',
    location: 'Farm A',
    lastInspection: '02 Sep 2026',
    colonyType: 'Apis cerana indica',
    note: 'Strong brood cluster, active foraging',
    hiveWeightKg: 38.5,
    sensorStatus: 'Connected',
    temperatureC: 34.2,
    humidityPercent: 64,
    lastSensorUpdate: '5 mins ago',
    batchId: 'B001'
  },
  {
    id: 'H002',
    hiveNumber: 'Hive H002',
    status: 'healthy',
    location: 'Farm A',
    lastInspection: '01 Sep 2026',
    colonyType: 'Apis cerana indica',
    note: 'Queen laying evenly, consistent weight increase',
    hiveWeightKg: 39.8,
    sensorStatus: 'Connected',
    temperatureC: 34.0,
    humidityPercent: 62,
    lastSensorUpdate: '5 mins ago',
    batchId: 'B001'
  },
  {
    id: 'H003',
    hiveNumber: 'Hive H003',
    status: 'healthy',
    location: 'Farm A',
    lastInspection: '30 Aug 2026',
    colonyType: 'Apis cerana indica',
    hiveWeightKg: 37.2,
    sensorStatus: 'Connected',
    temperatureC: 33.8,
    humidityPercent: 65,
    lastSensorUpdate: '12 mins ago',
    batchId: 'B001'
  },
  {
    id: 'H004',
    hiveNumber: 'Hive H004',
    status: 'healthy',
    location: 'Farm A',
    lastInspection: '29 Aug 2026',
    colonyType: 'Apis cerana indica',
    hiveWeightKg: 36.5,
    sensorStatus: 'Connected',
    temperatureC: 34.1,
    humidityPercent: 63,
    lastSensorUpdate: '15 mins ago',
    batchId: 'B001'
  },
  {
    id: 'H005',
    hiveNumber: 'Hive H005',
    status: 'healthy',
    location: 'Farm A',
    lastInspection: '03 Sep 2026',
    colonyType: 'Apis cerana indica',
    hiveWeightKg: 40.1,
    sensorStatus: 'Connected',
    temperatureC: 34.5,
    humidityPercent: 61,
    lastSensorUpdate: '8 mins ago',
    batchId: 'B001'
  },
  {
    id: 'H006',
    hiveNumber: 'Hive H006',
    status: 'healthy',
    location: 'Farm A',
    lastInspection: '02 Sep 2026',
    colonyType: 'Apis cerana indica',
    hiveWeightKg: 38.0,
    sensorStatus: 'Connected',
    temperatureC: 34.0,
    humidityPercent: 63,
    lastSensorUpdate: '10 mins ago',
    batchId: 'B001'
  },
  {
    id: 'H007',
    hiveNumber: 'Hive H007',
    status: 'attention',
    location: 'Farm B',
    lastInspection: '28 Aug 2026',
    colonyType: 'Apis cerana indica',
    note: 'Queen cell check required; minor wax moth traces near lower entrance',
    hiveWeightKg: 31.4,
    sensorStatus: 'Connected',
    temperatureC: 35.8,
    humidityPercent: 71,
    lastSensorUpdate: '18 mins ago',
    batchId: 'B002'
  },
  {
    id: 'H008',
    hiveNumber: 'Hive H008',
    status: 'healthy',
    location: 'Farm B',
    lastInspection: '01 Sep 2026',
    colonyType: 'Apis cerana indica',
    hiveWeightKg: 39.0,
    sensorStatus: 'Connected',
    temperatureC: 34.3,
    humidityPercent: 62,
    lastSensorUpdate: '6 mins ago',
    batchId: 'B002'
  },
  {
    id: 'H009',
    hiveNumber: 'Hive H009',
    status: 'attention',
    location: 'Farm B',
    lastInspection: '25 Aug 2026',
    colonyType: 'Apis cerana indica',
    note: 'Irregular brood pattern, feeder syrup provided',
    hiveWeightKg: 32.8,
    sensorStatus: 'Connected',
    temperatureC: 35.2,
    humidityPercent: 68,
    lastSensorUpdate: '25 mins ago',
    batchId: 'B002'
  },
  {
    id: 'H010',
    hiveNumber: 'Hive H010',
    status: 'healthy',
    location: 'Farm B',
    lastInspection: '02 Sep 2026',
    colonyType: 'Apis mellifera',
    hiveWeightKg: 42.5,
    sensorStatus: 'Connected',
    temperatureC: 33.9,
    humidityPercent: 60,
    lastSensorUpdate: '4 mins ago',
    batchId: 'B002'
  },
  {
    id: 'H011',
    hiveNumber: 'Hive H011',
    status: 'healthy',
    location: 'Farm B',
    lastInspection: '31 Aug 2026',
    colonyType: 'Apis cerana indica',
    hiveWeightKg: 37.9,
    sensorStatus: 'Connected',
    temperatureC: 34.1,
    humidityPercent: 64,
    lastSensorUpdate: '14 mins ago',
    batchId: 'B002'
  },
  {
    id: 'H012',
    hiveNumber: 'Hive H012',
    status: 'attention',
    location: 'Farm B',
    lastInspection: '27 Aug 2026',
    colonyType: 'Apis cerana indica',
    note: 'Ant barrier moat dried up, hive stand requires water refill',
    hiveWeightKg: 33.1,
    sensorStatus: 'Calibrating',
    temperatureC: 35.0,
    humidityPercent: 69,
    lastSensorUpdate: '30 mins ago',
    batchId: 'B002'
  },
];

export const INITIAL_BATCHES: BeekeeperBatch[] = [
  {
    id: 'B001',
    name: 'Summer Batch 01',
    hiveIds: ['H001', 'H002', 'H003', 'H004', 'H005', 'H006'],
    location: 'Farm A, Pollachi Road, Coimbatore',
    creationDate: '15 Aug 2026',
    notes: '6 active hives in flowering sunflower zone. High nectar intake.',
    sensorTotalHoneyKg: 42.5,
    sensorStatus: 'Connected',
    harvestStatus: 'Harvested'
  },
  {
    id: 'B002',
    name: 'Orchard Blossom 02',
    hiveIds: ['H007', 'H008', 'H009', 'H010', 'H011', 'H012'],
    location: 'Farm B, Thondamuthur, Coimbatore',
    creationDate: '22 Aug 2026',
    notes: '6 hives in mixed tamarind & coconut grove. 3 hives under observation.',
    sensorTotalHoneyKg: 38.0,
    sensorStatus: 'Connected',
    harvestStatus: 'Pending Harvest'
  }
];

export const INITIAL_HARVESTS: HarvestRecord[] = [
  {
    id: 'HR-2026-001',
    batchId: 'B001',
    batchName: 'Summer Batch 01',
    hiveIds: ['H001', 'H002', 'H003', 'H004', 'H005', 'H006'],
    harvestDate: '05 Sep 2026',
    honeyType: 'Wildflower Honey',
    sensorHoneyKg: 42.5,
    beekeeperId: 'BK001',
    beekeeperName: 'Ramesh (Ravi Kumar)',
    location: 'Farm A, Pollachi Road, Coimbatore',
    status: 'Supplied'
  },
  {
    id: 'HR-2026-002',
    batchId: 'B002',
    batchName: 'Orchard Blossom 02',
    hiveIds: ['H007', 'H008', 'H009', 'H010', 'H011', 'H012'],
    harvestDate: '04 Sep 2026',
    honeyType: 'Wildflower Honey',
    sensorHoneyKg: 38.0,
    beekeeperId: 'BK001',
    beekeeperName: 'Ramesh (Ravi Kumar)',
    location: 'Farm B, Thondamuthur, Coimbatore',
    status: 'Harvested'
  }
];

// Beekeeper Supply Records (Supplied to Supply Chain for Distributor)
export const INITIAL_SUPPLIES: HoneySupplyRecord[] = [
  {
    id: 'SUP001',
    harvestRecordId: 'HR-2026-001',
    sourceBatchId: 'B001',
    sourceBatchName: 'Summer Batch 01',
    sourceHiveIds: ['H001', 'H002', 'H003', 'H004', 'H005', 'H006'],
    beekeeperId: 'BK001',
    beekeeperName: 'Ravi Kumar',
    availableHarvestKg: 42.5,
    honeySentKg: 30.0,
    wasteProducedKg: 2.5,
    supplyDate: '05 Sep 2026',
    honeyType: 'Wildflower Honey',
    location: 'Coimbatore, Tamil Nadu',
    status: 'Assigned to Distributor Batch',
    distributorBatchId: 'D001'
  },
  {
    id: 'SUP002',
    harvestRecordId: 'HR-2026-003',
    sourceBatchId: 'B003',
    sourceBatchName: 'Sunflower Ridge Batch 03',
    sourceHiveIds: ['H021', 'H022', 'H023', 'H024'],
    beekeeperId: 'BK002',
    beekeeperName: 'Priya Devi',
    availableHarvestKg: 28.0,
    honeySentKg: 25.0,
    wasteProducedKg: 1.8,
    supplyDate: '04 Sep 2026',
    honeyType: 'Sunflower Honey',
    location: 'Pollachi, Tamil Nadu',
    status: 'Assigned to Distributor Batch',
    distributorBatchId: 'D001'
  },
  {
    id: 'SUP003',
    harvestRecordId: 'HR-2026-004',
    sourceBatchId: 'B004',
    sourceBatchName: 'Mustard Valley Batch 04',
    sourceHiveIds: ['H031', 'H032', 'H033'],
    beekeeperId: 'BK003',
    beekeeperName: 'Kumar',
    availableHarvestKg: 30.0,
    honeySentKg: 25.0,
    wasteProducedKg: 2.0,
    supplyDate: '04 Sep 2026',
    honeyType: 'Mustard Honey',
    location: 'Mettupalayam, Tamil Nadu',
    status: 'Assigned to Distributor Batch',
    distributorBatchId: 'D001'
  },
  {
    id: 'SUP004',
    harvestRecordId: 'HR-2026-002',
    sourceBatchId: 'B002',
    sourceBatchName: 'Orchard Blossom 02',
    sourceHiveIds: ['H007', 'H008', 'H009', 'H010', 'H011', 'H012'],
    beekeeperId: 'BK001',
    beekeeperName: 'Ravi Kumar',
    availableHarvestKg: 38.0,
    honeySentKg: 35.0,
    wasteProducedKg: 2.0,
    supplyDate: '05 Sep 2026',
    honeyType: 'Wildflower Honey',
    location: 'Coimbatore, Tamil Nadu',
    status: 'Available'
  },
  {
    id: 'SUP005',
    harvestRecordId: 'HR-2026-005',
    sourceBatchId: 'B005',
    sourceBatchName: 'Forest Blossom 05',
    sourceHiveIds: ['H051', 'H052', 'H053', 'H054'],
    beekeeperId: 'BK004',
    beekeeperName: 'Anitha Selvam',
    availableHarvestKg: 32.0,
    honeySentKg: 28.0,
    wasteProducedKg: 1.5,
    supplyDate: '05 Sep 2026',
    honeyType: 'Forest Bloom Honey',
    location: 'Sathyamangalam, Tamil Nadu',
    status: 'Available'
  },
  {
    id: 'SUP006',
    harvestRecordId: 'HR-2026-006',
    sourceBatchId: 'B006',
    sourceBatchName: 'Eucalyptus Hill 06',
    sourceHiveIds: ['H061', 'H062', 'H063'],
    beekeeperId: 'BK005',
    beekeeperName: 'Murugan P.',
    availableHarvestKg: 30.0,
    honeySentKg: 26.5,
    wasteProducedKg: 1.2,
    supplyDate: '05 Sep 2026',
    honeyType: 'Eucalyptus Honey',
    location: 'Nilgiris Foothills, Tamil Nadu',
    status: 'Available'
  }
];

// Distributor Batches (Grouped honey supplies from multiple beekeepers)
export const INITIAL_DISTRIBUTOR_BATCHES: DistributorBatch[] = [
  {
    id: 'D001',
    name: 'Distributor Batch D001 - Western Ghats Reserve',
    supplyIds: ['SUP001', 'SUP002', 'SUP003'],
    supplies: [
      {
        supplyId: 'SUP001',
        beekeeperId: 'BK001',
        beekeeperName: 'Ravi Kumar',
        sourceBatchId: 'B001',
        honeyKg: 30.0,
        wasteKg: 2.5,
        sourceHiveIds: ['H001', 'H002', 'H003', 'H004', 'H005', 'H006'],
        location: 'Coimbatore, Tamil Nadu',
        honeyType: 'Wildflower Honey'
      },
      {
        supplyId: 'SUP002',
        beekeeperId: 'BK002',
        beekeeperName: 'Priya Devi',
        sourceBatchId: 'B003',
        honeyKg: 25.0,
        wasteKg: 1.8,
        sourceHiveIds: ['H021', 'H022', 'H023', 'H024'],
        location: 'Pollachi, Tamil Nadu',
        honeyType: 'Sunflower Honey'
      },
      {
        supplyId: 'SUP003',
        beekeeperId: 'BK003',
        beekeeperName: 'Kumar',
        sourceBatchId: 'B004',
        honeyKg: 25.0,
        wasteKg: 2.0,
        sourceHiveIds: ['H031', 'H032', 'H033'],
        location: 'Mettupalayam, Tamil Nadu',
        honeyType: 'Mustard Honey'
      }
    ],
    totalHoneyKg: 80.0, // Exactly matches Requirement 2 (30 + 25 + 25 = 80 kg)
    totalWasteKg: 6.3,
    beekeepersCount: 3,
    creationDate: '05 Sep 2026',
    distributorId: 'DIST-01',
    distributorName: 'Kongu Natural Honey Hub',
    status: 'Batch Created',
    destination: 'KVIC Central Processing & Quality Lab, Erode',
    notes: 'Aggregated regional floral blend. Moisture test scheduled.'
  },
  {
    id: 'D002',
    name: 'Distributor Batch D002 - Premium Nilgiri Harvest',
    supplyIds: [],
    supplies: [
      {
        supplyId: 'SUP007',
        beekeeperId: 'BK006',
        beekeeperName: 'Karthik Raja',
        sourceBatchId: 'B011',
        honeyKg: 35.0,
        wasteKg: 2.0,
        sourceHiveIds: ['H071', 'H072', 'H073'],
        location: 'Kotagiri, Nilgiris',
        honeyType: 'Organic Hill Honey'
      },
      {
        supplyId: 'SUP008',
        beekeeperId: 'BK007',
        beekeeperName: 'Lakshmi Narayanan',
        sourceBatchId: 'B012',
        honeyKg: 30.0,
        wasteKg: 1.5,
        sourceHiveIds: ['H081', 'H082'],
        location: 'Coonoor, Nilgiris',
        honeyType: 'Organic Hill Honey'
      }
    ],
    totalHoneyKg: 65.0,
    totalWasteKg: 3.5,
    beekeepersCount: 2,
    creationDate: '03 Sep 2026',
    distributorId: 'DIST-01',
    distributorName: 'Kongu Natural Honey Hub',
    status: 'Quality Verified',
    destination: 'Khadi India Mega Store, Chennai',
    notes: 'Grade A Certified by Agmark Lab #TN-04.'
  }
];

export const DISTRIBUTOR_PROFILE: DistributorProfile = {
  id: 'DIST-01',
  name: 'Kongu Natural Honey Hub',
  contactPerson: 'K. Soundararajan',
  phone: '+91 94432 88910',
  location: 'Avinashi Road, Civil Aerodrome Post',
  district: 'Coimbatore',
  state: 'Tamil Nadu',
  licenseNumber: 'KVIC-DIST-TN-2024-0082',
  registeredBeekeepersCount: 24,
  totalBatchesCreated: 18,
  totalHoneyProcuredKg: 1420.0
};

// Backward-compatibility shim
export const INITIAL_COLLECTIONS: any[] = INITIAL_SUPPLIES;

export const INITIAL_BOX_REQUESTS: BeeBoxRequest[] = [
  {
    id: 'BOX-2026-0018',
    beekeeperId: 'BK-001',
    beekeeperName: 'Ramesh',
    boxesCount: 2,
    boxType: 'Standard Bee Box (Langstroth 10-frame)',
    reason: 'Apiary expansion for autumn flower blossom bloom',
    farmLocation: 'Farm A, Pollachi Road, Coimbatore',
    submittedDate: '04 Sep 2026',
    status: 'under_review',
    timeline: [
      { step: 'Request Submitted', date: '04 Sep 2026', done: true },
      { step: 'Under Review', date: '04 Sep 2026', done: true },
      { step: 'Approved', date: 'Pending KVIC Officer Review', done: false },
      { step: 'Delivered', date: 'Awaiting dispatch', done: false },
    ]
  },
  {
    id: 'BOX-2026-0009',
    beekeeperId: 'BK-001',
    beekeeperName: 'Ramesh',
    boxesCount: 3,
    boxType: 'Standard Bee Box (Langstroth 10-frame)',
    reason: 'Replacing older weathered timber boxes',
    farmLocation: 'Farm B, Thondamuthur, Coimbatore',
    submittedDate: '12 Jul 2026',
    status: 'delivered',
    timeline: [
      { step: 'Request Submitted', date: '12 Jul 2026', done: true },
      { step: 'Under Review', date: '14 Jul 2026', done: true },
      { step: 'Approved', date: '16 Jul 2026', done: true },
      { step: 'Delivered', date: '21 Jul 2026', done: true },
    ]
  },
  {
    id: 'BOX-2026-0004',
    beekeeperId: 'BK-001',
    beekeeperName: 'Ramesh',
    boxesCount: 1,
    boxType: 'ISI Type A 8-frame Bee Box',
    reason: 'Initial setup colony expansion',
    farmLocation: 'Farm A, Pollachi Road, Coimbatore',
    submittedDate: '05 May 2026',
    status: 'delivered',
    timeline: [
      { step: 'Request Submitted', date: '05 May 2026', done: true },
      { step: 'Under Review', date: '06 May 2026', done: true },
      { step: 'Approved', date: '08 May 2026', done: true },
      { step: 'Delivered', date: '12 May 2026', done: true },
    ]
  }
];

export const INITIAL_BEEKEEPERS: BeekeeperProfile[] = [
  {
    id: 'BK-001',
    name: 'Ramesh (Ravi Kumar)',
    phone: '+91 94432 18920',
    location: 'Coimbatore',
    district: 'Coimbatore',
    state: 'Tamil Nadu',
    kvicCenter: 'KVIC Regional Office, Coimbatore',
    totalHives: 12,
    healthyHives: 9,
    needsAttentionHives: 3,
    totalHoneyHarvestedKg: 85,
    activeSince: 'March 2024',
    avatar: '👨‍🌾',
    status: 'Active'
  },
  {
    id: 'BK-002',
    name: 'Meenakshi Sundaram',
    phone: '+91 98421 77210',
    location: 'Madurai',
    district: 'Madurai',
    state: 'Tamil Nadu',
    kvicCenter: 'KVIC Sub-Station, Madurai',
    totalHives: 16,
    healthyHives: 15,
    needsAttentionHives: 1,
    totalHoneyHarvestedKg: 120,
    activeSince: 'January 2023',
    avatar: '👩‍🌾',
    status: 'Active'
  },
  {
    id: 'BK-003',
    name: 'Suresh Kumar',
    phone: '+91 97890 33412',
    location: 'Salem',
    district: 'Salem',
    state: 'Tamil Nadu',
    kvicCenter: 'KVIC Hub, Salem',
    totalHives: 8,
    healthyHives: 7,
    needsAttentionHives: 1,
    totalHoneyHarvestedKg: 54,
    activeSince: 'October 2024',
    avatar: '👨‍🌾',
    status: 'Active'
  },
  {
    id: 'BK-004',
    name: 'Anitha Krishnan',
    phone: '+91 94860 99801',
    location: 'Kotagiri',
    district: 'Nilgiris',
    state: 'Tamil Nadu',
    kvicCenter: 'KVIC Hill Tribe Apiary Center, Ooty',
    totalHives: 22,
    healthyHives: 20,
    needsAttentionHives: 2,
    totalHoneyHarvestedKg: 180,
    activeSince: 'June 2022',
    avatar: '👩‍🌾',
    status: 'Active'
  }
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-1',
    type: 'success',
    message: 'Sensor harvest for Batch B001 (42.5 kg) registered and transferred to Distributor.',
    timestamp: 'Today, 02:45 PM',
    read: false
  },
  {
    id: 'notif-2',
    type: 'warning',
    message: 'Your bee-box request BOX-2026-0018 is under review by KVIC.',
    timestamp: 'Today, 11:30 AM',
    read: false
  },
  {
    id: 'notif-3',
    type: 'danger',
    message: 'Hive H007 needs attention: Temperature 35.8°C with minor wax moth traces.',
    timestamp: 'Yesterday',
    read: false
  }
];

export const KVIC_STATS = {
  registeredBeekeepers: 1245,
  totalBeeHives: 3840,
  honeyProducedTonnes: 12.5,
  pendingBeeBoxRequests: 48,
  healthyHivesPercent: 86,
  attentionHivesPercent: 14,
};

// Initial Packaged Honey Bottles for Distributor Batches
export const INITIAL_BOTTLES: Bottle[] = [
  {
    id: 'B001',
    distributorBatchId: 'D001',
    size: '500 ml',
    status: 'Available',
    qrGenerated: true,
    qrGeneratedAt: '05 Sep 2026',
    price: 350
  },
  {
    id: 'B002',
    distributorBatchId: 'D001',
    size: '500 ml',
    status: 'Available',
    qrGenerated: false,
    price: 350
  },
  {
    id: 'B003',
    distributorBatchId: 'D001',
    size: '500 ml',
    status: 'Available',
    qrGenerated: false,
    price: 350
  },
  {
    id: 'B004',
    distributorBatchId: 'D001',
    size: '500 ml',
    status: 'Available',
    qrGenerated: false,
    price: 350
  },
  {
    id: 'B005',
    distributorBatchId: 'D002',
    size: '500 ml',
    status: 'Available',
    qrGenerated: false,
    price: 420
  },
  {
    id: 'B006',
    distributorBatchId: 'D002',
    size: '1000 ml',
    status: 'Available',
    qrGenerated: false,
    price: 780
  }
];
