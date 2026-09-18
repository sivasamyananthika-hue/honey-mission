import React, { useState, useMemo, useEffect } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { HoneySupplyRecord, DistributorBatch, DistributorTab, Bottle } from '../../types';
import { HoneycombBg } from '../common/HoneycombBg';
import { QrCodeSvg } from '../common/QrCodeSvg';
import { getBottleQrUrl } from '../../utils/qrUtils';
import { isSupabaseConfigured } from '../../services/supabaseClient';
import {
  Truck,
  Package,
  Layers,
  CheckCircle2,
  Radio,
  Scale,
  Calendar,
  Eye,
  Plus,
  ArrowRight,
  Sparkles,
  Link,
  Search,
  Filter,
  Check,
  ShieldCheck,
  ChevronDown,
  ChevronRight,
  User,
  MapPin,
  Building2,
  AlertCircle,
  FileText,
  BarChart3,
  Clock,
  ExternalLink,
  QrCode,
  ShoppingBag,
  Copy,
  Lock,
  RefreshCw
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const DistributorDashboard: React.FC = () => {
  const {
    distributorTab,
    setDistributorTab,
    supplies,
    distributorBatches,
    createDistributorBatch,
    distributorProfile,
    batches,
    hives,
    harvests,
    submitSupplyToSupplyChain,
    bottles,
    generateBottleQr,
    generateBatchQrs,
    getBatchQrStatus,
    refreshBottles,
    convertBatchToBottles,
    isSyncingBottles,
    setActiveBottleId,
    setRole,
    getLabTestForBatch
  } = useAppState();
  const { t } = useLanguage();

  // Bottle Management State (Feature 1 & Feature 5)
  const [bottleBatchFilter, setBottleBatchFilter] = useState<string>('all');
  const [bottleStatusFilter, setBottleStatusFilter] = useState<'all' | 'Available' | 'Sold'>('all');
  const [selectedBottleForQr, setSelectedBottleForQr] = useState<Bottle | null>(null);
  const [selectedBottleForDetails, setSelectedBottleForDetails] = useState<Bottle | null>(null);
  const [copiedQrLinkId, setCopiedQrLinkId] = useState<string | null>(null);

  // Batch QR Preview & Print Modal State
  const [selectedBatchForQrModal, setSelectedBatchForQrModal] = useState<DistributorBatch | null>(null);
  const [selectedQrBatchId, setSelectedQrBatchId] = useState<string>('');
  const [isGeneratingBatchQr, setIsGeneratingBatchQr] = useState<boolean>(false);

  // Handle batch QR generation
  const handleGenerateBatchQrs = async (batchId: string) => {
    setIsGeneratingBatchQr(true);
    try {
      const res = await generateBatchQrs(batchId);
      if (res.success) {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 }
        });
      }
    } finally {
      setIsGeneratingBatchQr(false);
    }
  };

  // Convert Batch to Bottles Modal State
  const [convertModalOpen, setConvertModalOpen] = useState(false);
  const [selectedBatchForConvert, setSelectedBatchForConvert] = useState<DistributorBatch | null>(null);
  const [convertBottleSize, setConvertBottleSize] = useState<'250ml' | '500ml' | '1000ml'>('500ml');
  const [convertQuantity, setConvertQuantity] = useState<number>(10);
  const [convertError, setConvertError] = useState<string>('');
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [convertedBottlesResult, setConvertedBottlesResult] = useState<Bottle[] | null>(null);

  // Batch Honey & Bottle Calculation Helper
  const getBatchBottleStats = (batch: DistributorBatch) => {
    const batchBottles = bottles.filter(
      (b) => b.distributorBatchId === batch.id || b.distributorBatchId.replace('DB', 'D') === batch.id.replace('DB', 'D')
    );
    const bottledKg = batchBottles.reduce((sum, b) => {
      if (b.size.includes('1000')) return sum + 1.0;
      if (b.size.includes('250')) return sum + 0.25;
      return sum + 0.5;
    }, 0);
    const roundedBottledKg = Math.round(bottledKg * 100) / 100;
    const availableKg = Math.max(0, Math.round((batch.totalHoneyKg - roundedBottledKg) * 100) / 100);
    return {
      batchBottles,
      bottledCount: batchBottles.length,
      bottledKg: roundedBottledKg,
      availableKg
    };
  };

  const handleOpenConvertModal = (batch: DistributorBatch) => {
    setSelectedBatchForConvert(batch);
    setConvertBottleSize('500ml');
    const stats = getBatchBottleStats(batch);
    const maxBottles = Math.floor(stats.availableKg / 0.5);
    setConvertQuantity(maxBottles > 0 ? maxBottles : 1);
    setConvertError('');
    setConvertedBottlesResult(null);
    setConvertModalOpen(true);
  };

  const handleConvertBatchToBottles = async () => {
    if (!selectedBatchForConvert) return;
    setConvertError('');

    const sizeKg = convertBottleSize === '1000ml' ? 1.0 : convertBottleSize === '250ml' ? 0.25 : 0.5;
    const stats = getBatchBottleStats(selectedBatchForConvert);
    const requiredKg = Math.round(convertQuantity * sizeKg * 100) / 100;

    if (convertQuantity <= 0 || !Number.isInteger(convertQuantity)) {
      setConvertError('Please enter a valid positive integer quantity of bottles.');
      return;
    }

    if (requiredKg > stats.availableKg) {
      setConvertError(
        `${t.exceedsAvailableHoney} (${requiredKg} kg required, but only ${stats.availableKg} kg available in batch #${selectedBatchForConvert.id})`
      );
      return;
    }

    setIsConverting(true);
    try {
      const price = convertBottleSize === '1000ml' ? 680 : convertBottleSize === '250ml' ? 200 : 350;
      const firstSupply = selectedBatchForConvert.supplies[0];

      const res = await convertBatchToBottles({
        distributorBatchId: selectedBatchForConvert.id,
        size: convertBottleSize,
        quantity: convertQuantity,
        price,
        beekeeperId: firstSupply?.beekeeperId || 'BK001',
        hiveBatchId: firstSupply?.sourceBatchId || 'BATCH-2026-08-A',
        moistureLevel: '18.2%',
        c4Sugars: '0.0% (Pure)',
        fssaiLicense: 'FSSAI-12423008000192',
        agmarkGrade: 'Agmark Special Grade A',
        labTestedBy: 'KVIC Central Quality Lab, Erode',
        hashDigest: '0x' + Math.random().toString(16).substring(2, 10) + '...'
      });

      if (res.success && res.createdBottles) {
        setConvertedBottlesResult(res.createdBottles);
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } else {
        setConvertError(res.error || 'Failed to create bottles in database. Please check Supabase connection.');
      }
    } catch (err: any) {
      setConvertError(err?.message || 'An unexpected error occurred during conversion.');
    } finally {
      setIsConverting(false);
    }
  };

  // Create Batch Form State
  const [selectedSupplyIds, setSelectedSupplyIds] = useState<string[]>([]);
  const [batchNameInput, setBatchNameInput] = useState('');
  const [destinationInput, setDestinationInput] = useState('KVIC Central Quality Lab, Erode');
  const [notesInput, setNotesInput] = useState('Aggregated multi-beekeeper lot ready for Agmark purity testing.');
  const [batchError, setBatchError] = useState('');
  const [showBatchSuccessModal, setShowBatchSuccessModal] = useState(false);
  const [createdBatch, setCreatedBatch] = useState<DistributorBatch | null>(null);
  const [includeAssignedSupplies, setIncludeAssignedSupplies] = useState(false);

  // Auto-select available supplies when create-batch tab is opened if none selected
  useEffect(() => {
    if (distributorTab === 'create-batch') {
      const avail = supplies.filter((s) => s.status === 'Available');
      if (selectedSupplyIds.length === 0 && avail.length > 0) {
        setSelectedSupplyIds(avail.map((s) => s.id));
      }
    }
  }, [distributorTab, supplies]);

  // Refresh bottles from shared database whenever distributorTab opens or changes
  useEffect(() => {
    refreshBottles();
  }, [distributorTab]);

  // Search & Filter State for Supplies
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Available' | 'Assigned'>('all');

  // Traceability Modal State
  const [traceModalOpen, setTraceModalOpen] = useState(false);
  const [traceBatch, setTraceBatch] = useState<DistributorBatch | null>(null);
  const [traceSupply, setTraceSupply] = useState<HoneySupplyRecord | null>(null);

  // Traceability Tab selected batch
  const [selectedTraceBatchId, setSelectedTraceBatchId] = useState<string>(
    distributorBatches[0]?.id || ''
  );

  // Overview metrics
  const totalHoneyReceived = useMemo(() => {
    return supplies.reduce((acc, s) => acc + s.honeySentKg, 0);
  }, [supplies]);

  const totalWasteRecorded = useMemo(() => {
    return supplies.reduce((acc, s) => acc + s.wasteProducedKg, 0);
  }, [supplies]);

  const activeSupplies = useMemo(() => {
    return supplies.filter((s) => s.status === 'Available');
  }, [supplies]);

  const uniqueBeekeepersCount = useMemo(() => {
    const ids = new Set(supplies.map((s) => s.beekeeperId));
    return ids.size;
  }, [supplies]);

  // Filtered supplies list
  const filteredSupplies = useMemo(() => {
    return supplies.filter((s) => {
      const matchesSearch =
        s.beekeeperName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.beekeeperId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.sourceBatchId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.honeyType.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'Available' && s.status === 'Available') ||
        (statusFilter === 'Assigned' && s.status !== 'Available');

      return matchesSearch && matchesStatus;
    });
  }, [supplies, searchQuery, statusFilter]);

  // Bottle Inventory & Sales Memos (Feature 1 & Feature 5)
  const soldBottlesCount = useMemo(() => {
    return bottles.filter((b) => b.status === 'Sold').length;
  }, [bottles]);

  const availableBottlesCount = useMemo(() => {
    return bottles.filter((b) => b.status === 'Available').length;
  }, [bottles]);

  const lastSoldBottle = useMemo(() => {
    const sold = bottles.filter((b) => b.status === 'Sold');
    return sold.length > 0 ? sold[sold.length - 1] : null;
  }, [bottles]);

  const filteredBottles = useMemo(() => {
    return bottles.filter((b) => {
      const matchesBatch = bottleBatchFilter === 'all' || b.distributorBatchId === bottleBatchFilter;
      const matchesStatus =
        bottleStatusFilter === 'all' ||
        (bottleStatusFilter === 'Available' && b.status === 'Available') ||
        (bottleStatusFilter === 'Sold' && b.status === 'Sold');
      return matchesBatch && matchesStatus;
    });
  }, [bottles, bottleBatchFilter, bottleStatusFilter]);

  // Selected supplies for batch creation
  const selectedSuppliesObjects = useMemo(() => {
    return supplies.filter((s) => selectedSupplyIds.includes(s.id));
  }, [supplies, selectedSupplyIds]);

  const selectedHoneyTotal = useMemo(() => {
    return Number(
      selectedSuppliesObjects.reduce((acc, s) => acc + s.honeySentKg, 0).toFixed(1)
    );
  }, [selectedSuppliesObjects]);

  const selectedWasteTotal = useMemo(() => {
    return Number(
      selectedSuppliesObjects.reduce((acc, s) => acc + s.wasteProducedKg, 0).toFixed(1)
    );
  }, [selectedSuppliesObjects]);

  // Toggle supply selection
  const handleToggleSupply = (supplyId: string) => {
    setSelectedSupplyIds((prev) =>
      prev.includes(supplyId) ? prev.filter((id) => id !== supplyId) : [...prev, supplyId]
    );
    setBatchError('');
  };

  // Select all available supplies (or all supplies if none are purely Available)
  const handleSelectAllAvailable = () => {
    const availableIds = supplies.filter((s) => s.status === 'Available').map((s) => s.id);
    if (availableIds.length > 0) {
      setSelectedSupplyIds(availableIds);
    } else {
      setSelectedSupplyIds(supplies.map((s) => s.id));
    }
    setBatchError('');
  };

  const handleDeselectAll = () => {
    setSelectedSupplyIds([]);
  };

  // Generate sample beekeeper honey supply dispatch if needed
  const handleGenerateSampleSupply = () => {
    const sampleOptions = [
      {
        harvestRecordId: harvests[0]?.id || 'HR-2026-001',
        batchId: batches[0]?.id || 'B001',
        honeySentKg: 35.0,
        wasteProducedKg: 2.2
      },
      {
        harvestRecordId: harvests[1]?.id || 'HR-2026-002',
        batchId: batches[1]?.id || 'B002',
        honeySentKg: 28.5,
        wasteProducedKg: 1.6
      },
      {
        harvestRecordId: harvests[0]?.id || 'HR-2026-001',
        batchId: batches[0]?.id || 'B001',
        honeySentKg: 32.0,
        wasteProducedKg: 2.0
      }
    ];
    const pick = sampleOptions[supplies.length % sampleOptions.length];
    const newSupply = submitSupplyToSupplyChain(pick);
    if (newSupply) {
      setSelectedSupplyIds((prev) => [...prev, newSupply.id]);
      setBatchError('');
    }
  };

  // Switch to Create Batch tab with selected supplies
  const handleGoToCreateBatch = () => {
    if (selectedSupplyIds.length === 0) {
      const availableIds = supplies.filter((s) => s.status === 'Available').map((s) => s.id);
      if (availableIds.length > 0) {
        setSelectedSupplyIds(availableIds);
      }
    }
    setBatchError('');
    setDistributorTab('create-batch');
  };

  // Handle Create Distributor Batch Submission
  const handleCreateBatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let idsToUse = [...selectedSupplyIds];
    if (idsToUse.length === 0) {
      const avail = supplies.filter((s) => s.status === 'Available');
      if (avail.length > 0) {
        idsToUse = avail.map((s) => s.id);
        setSelectedSupplyIds(idsToUse);
      } else if (supplies.length > 0) {
        idsToUse = supplies.slice(0, 2).map((s) => s.id);
        setSelectedSupplyIds(idsToUse);
      } else {
        setBatchError('Please select or generate at least one beekeeper honey supply to group into a batch.');
        return;
      }
    }

    setBatchError('');

    const newBatchName =
      batchNameInput.trim() ||
      `Distributor Batch D${String(distributorBatches.length + 1).padStart(3, '0')}`;

    const created = createDistributorBatch({
      name: newBatchName,
      supplyIds: idsToUse,
      destination: destinationInput,
      notes: notesInput
    });

    if (created) {
      setCreatedBatch(created);
      setShowBatchSuccessModal(true);
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#059669', '#10B981', '#F59E0B']
        });
      } catch {
        // safe
      }
    }

    // Reset selection and form inputs
    setSelectedSupplyIds([]);
    setBatchNameInput('');
  };

  // Open Traceability Modal for a Batch
  const handleOpenBatchTrace = (batch: DistributorBatch) => {
    setTraceBatch(batch);
    setTraceSupply(null);
    setTraceModalOpen(true);
  };

  // Open Traceability Modal for a Supply Record
  const handleOpenSupplyTrace = (supply: HoneySupplyRecord) => {
    setTraceSupply(supply);
    setTraceBatch(null);
    setTraceModalOpen(true);
  };

  // Active batch for Traceability Tab
  const activeTraceBatch = useMemo(() => {
    return (
      distributorBatches.find((b) => b.id === selectedTraceBatchId) ||
      distributorBatches[0] ||
      null
    );
  }, [distributorBatches, selectedTraceBatchId]);

  return (
    <div className="relative pb-24 md:pb-12 min-h-screen bg-[#FFFDF7]">
      <HoneycombBg />

      {/* Top Banner (Government / KVIC Distributor Node) */}
      <div className="bg-emerald-900 text-white px-4 sm:px-6 py-4 border-b border-emerald-800 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-emerald-800/90 border border-emerald-400 flex items-center justify-center text-2xl shadow-inner shrink-0">
              🚚
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-300">
                  {t.roleDistributor}
                </span>
                <span className="text-[10px] bg-emerald-800/80 text-emerald-200 border border-emerald-700 px-2.5 py-0.5 rounded-full font-bold">
                  License #{distributorProfile.licenseNumber}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold font-serif text-white tracking-tight">
                {t.distributorDashboard}
              </h1>
              <p className="text-xs text-emerald-200/90">
                {distributorProfile.name} • {distributorProfile.district}, {distributorProfile.state}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-800/80 border border-emerald-700 text-emerald-100 text-xs font-semibold">
              <Radio className="w-3.5 h-3.5 text-emerald-300 animate-pulse" />
              {t.realtimeTelemetry}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">

        {/* Distributor Navigation Sub-Bar (Sections 8 & 11: ZERO Bottling) */}
        <div className="flex border-b border-amber-200 gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setDistributorTab('dashboard')}
            className={`py-2.5 px-3.5 font-bold text-xs sm:text-sm rounded-2xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              distributorTab === 'dashboard'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-stone-600 hover:bg-emerald-50 hover:text-emerald-900'
            }`}
          >
            <span>📊</span>
            <span>{t.overview}</span>
          </button>

          <button
            onClick={() => setDistributorTab('supplies')}
            className={`py-2.5 px-3.5 font-bold text-xs sm:text-sm rounded-2xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              distributorTab === 'supplies'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-stone-600 hover:bg-emerald-50 hover:text-emerald-900'
            }`}
          >
            <span>📥</span>
            <span>{t.availableSupplies}</span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                distributorTab === 'supplies'
                  ? 'bg-emerald-900 text-emerald-200'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {activeSupplies.length}
            </span>
          </button>

          <button
            onClick={handleGoToCreateBatch}
            className={`py-2.5 px-3.5 font-bold text-xs sm:text-sm rounded-2xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              distributorTab === 'create-batch'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-stone-600 hover:bg-emerald-50 hover:text-emerald-900'
            }`}
          >
            <span>➕</span>
            <span>{t.createDistributorBatch}</span>
          </button>

          <button
            onClick={() => setDistributorTab('batches')}
            className={`py-2.5 px-3.5 font-bold text-xs sm:text-sm rounded-2xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              distributorTab === 'batches'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-stone-600 hover:bg-emerald-50 hover:text-emerald-900'
            }`}
          >
            <span>📦</span>
            <span>{t.myDistributorBatches}</span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                distributorTab === 'batches'
                  ? 'bg-emerald-900 text-emerald-200'
                  : 'bg-amber-100 text-amber-900'
              }`}
            >
              {distributorBatches.length}
            </span>
          </button>

          <button
            onClick={() => setDistributorTab('generate-qr')}
            className={`py-2.5 px-3.5 font-bold text-xs sm:text-sm rounded-2xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              distributorTab === 'generate-qr'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-stone-600 hover:bg-emerald-50 hover:text-emerald-900'
            }`}
          >
            <span>📱</span>
            <span>Generate QR</span>
          </button>

          <button
            onClick={() => setDistributorTab('bottles')}
            className={`py-2.5 px-3.5 font-bold text-xs sm:text-sm rounded-2xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              distributorTab === 'bottles'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-stone-600 hover:bg-emerald-50 hover:text-emerald-900'
            }`}
          >
            <span>🍾</span>
            <span>{t.bottles}</span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                distributorTab === 'bottles'
                  ? 'bg-emerald-900 text-emerald-200'
                  : 'bg-amber-100 text-amber-900'
              }`}
            >
              {bottles.length}
            </span>
          </button>

          <button
            onClick={() => setDistributorTab('traceability')}
            className={`py-2.5 px-3.5 font-bold text-xs sm:text-sm rounded-2xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              distributorTab === 'traceability'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-stone-600 hover:bg-emerald-50 hover:text-emerald-900'
            }`}
          >
            <span>🔗</span>
            <span>{t.traceability}</span>
          </button>

          <button
            onClick={() => setDistributorTab('profile')}
            className={`py-2.5 px-3.5 font-bold text-xs sm:text-sm rounded-2xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              distributorTab === 'profile'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-stone-600 hover:bg-emerald-50 hover:text-emerald-900'
            }`}
          >
            <span>🏢</span>
            <span>{t.distributorProfile}</span>
          </button>
        </div>

        {/* ========================================================================= */}
        {/* VIEW 1: DASHBOARD OVERVIEW                                                */}
        {/* ========================================================================= */}
        {distributorTab === 'dashboard' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* 5 Key Metric Cards (Including Bottle Retail Sales) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
              {/* 1. Total Honey Received */}
              <div className="bg-white rounded-3xl p-5 border-2 border-emerald-200 shadow-xs hover:border-emerald-300 transition-all">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
                  {t.totalHoneyReceived}
                </span>
                <span className="text-3xl font-extrabold text-emerald-950 font-serif mt-1 block">
                  {totalHoneyReceived.toFixed(1)}{' '}
                  <span className="text-sm font-sans text-emerald-700 font-bold">kg</span>
                </span>
                <span className="text-[10px] text-emerald-700 font-semibold mt-1 block">
                  From {supplies.length} beekeeper supply dispatches
                </span>
              </div>

              {/* 2. Active Available Supplies */}
              <div className="bg-white rounded-3xl p-5 border-2 border-amber-200 shadow-xs hover:border-amber-300 transition-all">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
                  {t.activeSupplies}
                </span>
                <span className="text-3xl font-extrabold text-amber-950 font-serif mt-1 block">
                  {activeSupplies.length}
                </span>
                <span className="text-[10px] text-amber-800 font-semibold mt-1 block">
                  {t.groupDistributorBatches}
                </span>
              </div>

              {/* 3. Distributor Batches */}
              <div className="bg-white rounded-3xl p-5 border-2 border-emerald-200 shadow-xs hover:border-emerald-300 transition-all">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
                  {t.distributorBatches}
                </span>
                <span className="text-3xl font-extrabold text-emerald-950 font-serif mt-1 block">
                  {distributorBatches.length}
                </span>
                <span className="text-[10px] text-emerald-700 font-semibold mt-1 block">
                  {t.distributorBatches}
                </span>
              </div>

              {/* 4. Beekeepers Supplying */}
              <div className="bg-white rounded-3xl p-5 border-2 border-stone-200 shadow-xs hover:border-stone-300 transition-all">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
                  {t.beekeepersSupplying}
                </span>
                <span className="text-3xl font-extrabold text-stone-900 font-serif mt-1 block">
                  {uniqueBeekeepersCount}
                </span>
                <span className="text-[10px] text-stone-500 font-semibold mt-1 block">
                  {t.registeredBeekeepers}
                </span>
              </div>

              {/* 5. Bottles Sold & Inventory (Feature 5) */}
              <div
                onClick={() => setDistributorTab('bottles')}
                className="bg-white rounded-3xl p-5 border-2 border-amber-300 shadow-xs hover:border-amber-400 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900 block">
                    {t.bottlesSold}
                  </span>
                  <span className="text-xs group-hover:scale-110 transition-transform">🍾</span>
                </div>
                <span className="text-3xl font-extrabold text-amber-950 font-serif mt-1 block">
                  {soldBottlesCount}{' '}
                  <span className="text-sm font-sans text-stone-500 font-bold">/ {bottles.length}</span>
                </span>
                <span className="text-[10px] text-emerald-700 font-semibold mt-1 flex items-center justify-between">
                  <span>{availableBottlesCount} {t.bottleAvailable}</span>
                  <span className="font-bold underline">{t.viewQr} →</span>
                </span>
              </div>
            </div>

            {/* Feature 5: Recent Direct Retail Sale Indicator */}
            {lastSoldBottle && (
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-200">
                <div className="flex items-center gap-3">
                  <span className="text-2xl p-2 rounded-xl bg-amber-200/80 border border-amber-300 shrink-0">🎉</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <strong className="text-xs sm:text-sm font-bold text-amber-950">
                        {t.recentSaleAlert}
                      </strong>
                      <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300 font-extrabold text-[10px]">
                        {t.bottleSold}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 mt-0.5">
                      {t.bottleId}: <strong className="font-mono text-stone-900">{lastSoldBottle.id}</strong> ({lastSoldBottle.size}) • {t.distributorBatchLabel}: <strong className="font-mono">{lastSoldBottle.distributorBatchId}</strong> • {t.qrStatus}: <strong className="text-rose-700">{t.qrInactive}</strong>
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setDistributorTab('bottles')}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold rounded-xl text-xs transition-colors shrink-0 cursor-pointer self-start sm:self-center"
                >
                  {t.bottles} →
                </button>
              </div>
            )}

            {/* Quick Action Hero Card: Group Supplies into Distributor Batch */}
            <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-3xl p-6 sm:p-7 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
              <div className="space-y-1.5 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-700/70 border border-emerald-500/40 text-[11px] font-extrabold text-emerald-200 uppercase tracking-wide">
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  {t.sourceBreakdown}
                </div>
                <h2 className="text-xl sm:text-2xl font-bold font-serif text-white">
                  {t.groupDistributorBatches}
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
                  {t.distributorSubtitle}
                </p>
              </div>

              <button
                onClick={handleGoToCreateBatch}
                className="shrink-0 px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold text-xs sm:text-sm transition-all shadow-md hover:shadow-lg flex items-center gap-2 cursor-pointer"
              >
                <span>➕</span>
                <span>{t.createDistributorBatch}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Supply-Chain Flow Visual (User Requirement 9: Multi-Tier Traceability) */}
            <div className="bg-white rounded-3xl p-6 border-2 border-emerald-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-amber-100">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🔗</span>
                  <h2 className="text-base font-bold text-amber-950 font-serif">
                    {t.traceChainTitle}
                  </h2>
                </div>
                <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                  {t.traceabilityHierarchy}
                </span>
              </div>

              {/* 8-Step Flow Diagram */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 pt-2 text-center text-xs">
                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200">
                  <span className="text-2xl block mb-1">👨‍🌾</span>
                  <strong className="text-stone-900 block font-serif text-[11px]">
                    1. {t.traceStepBeekeeper}
                  </strong>
                  <span className="text-[10px] text-stone-500">Ravi Kumar (BK001)</span>
                </div>

                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200">
                  <span className="text-2xl block mb-1">📦</span>
                  <strong className="text-stone-900 block font-serif text-[11px]">
                    2. {t.traceStepBeekeeperHiveBatch}
                  </strong>
                  <span className="text-[10px] text-stone-500">Batch B001</span>
                </div>

                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200">
                  <span className="text-2xl block mb-1">🐝</span>
                  <strong className="text-stone-900 block font-serif text-[11px]">
                    3. {t.traceStepIndividualHives}
                  </strong>
                  <span className="text-[10px] text-stone-500">H001 – H003</span>
                </div>

                <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200">
                  <span className="text-2xl block mb-1">📡</span>
                  <strong className="text-emerald-950 block font-serif text-[11px]">
                    4. {t.traceStepSensorData}
                  </strong>
                  <span className="text-[10px] text-emerald-700">{t.sensorScaleVerified}</span>
                </div>

                <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200">
                  <span className="text-2xl block mb-1">🍯</span>
                  <strong className="text-emerald-950 block font-serif text-[11px]">
                    5. {t.traceStepHoneyHarvest}
                  </strong>
                  <span className="text-[10px] text-emerald-700">42.5 kg Harvest</span>
                </div>

                <div className="p-3 bg-teal-50 rounded-2xl border border-teal-200">
                  <span className="text-2xl block mb-1">📋</span>
                  <strong className="text-teal-950 block font-serif text-[11px]">
                    6. {t.traceStepSupplyRecord}
                  </strong>
                  <span className="text-[10px] text-teal-700">30 kg Sent (2 kg waste)</span>
                </div>

                <div className="p-3 bg-emerald-100 rounded-2xl border-2 border-emerald-300">
                  <span className="text-2xl block mb-1">🚚</span>
                  <strong className="text-emerald-950 block font-serif text-[11px]">
                    7. {t.traceStepDistributor}
                  </strong>
                  <span className="text-[10px] text-emerald-800 font-semibold">Kongu Hub</span>
                </div>

                <div className="p-3 bg-amber-100 rounded-2xl border-2 border-amber-300">
                  <span className="text-2xl block mb-1">🏢</span>
                  <strong className="text-amber-950 block font-serif text-[11px]">
                    8. {t.traceStepDistributorBatch}
                  </strong>
                  <span className="text-[10px] text-amber-900 font-extrabold">Batch D001 (80 kg)</span>
                </div>
              </div>
            </div>

            {/* Recent Supplies Section */}
            <div className="bg-white rounded-3xl p-6 border-2 border-emerald-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-amber-100">
                <div className="flex items-center gap-2">
                  <span className="text-xl">📋</span>
                  <h2 className="text-base font-bold text-amber-950 font-serif">
                    {t.recentSupplies}
                  </h2>
                </div>
                <button
                  onClick={() => setDistributorTab('supplies')}
                  className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline cursor-pointer flex items-center gap-1"
                >
                  <span>{t.availableSupplies}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {supplies.slice(0, 6).map((sup) => (
                  <div
                    key={sup.id}
                    className="p-4 rounded-2xl bg-stone-50 border border-stone-200 hover:border-emerald-300 transition-all flex flex-col justify-between text-xs space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span className="font-mono font-bold text-amber-950 bg-amber-100 px-2.5 py-0.5 rounded-lg border border-amber-300 text-[11px]">
                          {sup.id}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            sup.status === 'Available'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {sup.status === 'Available'
                            ? `✓ ${t.statusAvailableForDistributor}`
                            : `📦 ${sup.distributorBatchId || 'Assigned'}`}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-lg">👨‍🌾</span>
                        <div>
                          <strong className="text-stone-900 font-serif text-sm block">
                            {sup.beekeeperName}
                          </strong>
                          <span className="text-stone-500 text-[11px]">
                            {sup.beekeeperId} • Batch {sup.sourceBatchId}
                          </span>
                        </div>
                      </div>

                      <div className="mt-2.5 p-2.5 rounded-xl bg-white border border-stone-200 grid grid-cols-2 gap-2 text-center">
                        <div>
                          <span className="text-[10px] text-stone-500 block uppercase font-semibold">
                            {t.honeySent}
                          </span>
                          <strong className="text-emerald-800 text-sm font-bold">
                            {sup.honeySentKg} kg
                          </strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-stone-500 block uppercase font-semibold">
                            {t.waste}
                          </span>
                          <strong className="text-stone-600 text-sm font-bold">
                            {sup.wasteProducedKg} kg
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-stone-200 text-[11px] text-stone-500">
                      <span>{sup.supplyDate}</span>
                      <button
                        onClick={() => handleOpenSupplyTrace(sup)}
                        className="font-bold text-emerald-700 hover:text-emerald-800 hover:underline cursor-pointer flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>{t.traceability}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 2: AVAILABLE SUPPLIES TABLE (Sections 8 & 11)                        */}
        {/* ========================================================================= */}
        {distributorTab === 'supplies' && (
          <div className="bg-white rounded-3xl p-6 border-2 border-emerald-200 shadow-xs space-y-4 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-100">
              <div>
                <h2 className="text-xl font-bold text-amber-950 font-serif">
                  {t.availableSupplies}
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  {t.receiveSensorSupplies}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleSelectAllAvailable}
                  className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs cursor-pointer transition-colors"
                >
                  {t.selectAll}
                </button>
                <button
                  onClick={handleDeselectAll}
                  className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs cursor-pointer transition-colors"
                >
                  {t.deselectAll}
                </button>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={t.search}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Filter className="w-3.5 h-3.5 text-stone-500" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="text-xs py-2 px-3 rounded-xl border border-stone-300 bg-stone-50 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                >
                  <option value="all">{t.filterAll} ({supplies.length})</option>
                  <option value="Available">{t.statusAvailableForDistributor} ({activeSupplies.length})</option>
                  <option value="Assigned">{t.statusAssignedToDistributorBatch}</option>
                </select>
              </div>
            </div>

            {/* Sticky / Active Selection Bar */}
            {selectedSupplyIds.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-400 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center gap-2 text-xs">
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                    {selectedSupplyIds.length}
                  </span>
                  <span className="font-bold text-emerald-950">
                    {selectedSupplyIds.length} {t.selectedSuppliesCount}
                  </span>
                  <span className="text-stone-400">•</span>
                  <span className="font-extrabold text-emerald-800 text-sm font-serif">
                    {selectedHoneyTotal} kg {t.totalSelectedHoney}
                  </span>
                  <span className="text-stone-500 text-[11px]">
                    ({selectedWasteTotal} kg waste)
                  </span>
                </div>

                <button
                  onClick={handleGoToCreateBatch}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>➕ {t.createDistributorBatch}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* MOBILE CARDS LIST (md:hidden) */}
            <div className="md:hidden space-y-3">
              {filteredSupplies.map((sup) => {
                const isSelected = selectedSupplyIds.includes(sup.id);
                const isAvailable = sup.status === 'Available';

                return (
                  <div
                    key={sup.id}
                    className={`p-4 rounded-2xl border-2 transition-colors space-y-3 ${
                      isSelected
                        ? 'bg-emerald-50/70 border-emerald-400'
                        : 'bg-stone-50/50 border-stone-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          disabled={!isAvailable}
                          onChange={() => handleToggleSupply(sup.id)}
                          className="w-5 h-5 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer disabled:opacity-40"
                          title={isAvailable ? 'Select to group into batch' : 'Already assigned to a batch'}
                        />
                        <div>
                          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-white text-amber-950 border border-amber-200">
                            {sup.id}
                          </span>
                          <h4 className="text-sm font-bold text-stone-900 font-serif mt-1">
                            {sup.beekeeperName}
                          </h4>
                          <span className="text-[10px] text-stone-500 font-mono">
                            {sup.beekeeperId}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          isAvailable
                            ? 'bg-green-100 text-green-800'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        }`}
                      >
                        {isAvailable ? `● ${t.statusAvailableForDistributor}` : `✓ ${sup.distributorBatchId || 'D001'}`}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 bg-white rounded-xl border border-stone-200">
                        <span className="text-[10px] text-stone-500 uppercase font-semibold block">
                          {t.honeySupplied}
                        </span>
                        <strong className="text-emerald-800 text-sm font-bold block">
                          {sup.honeySentKg} kg
                        </strong>
                        <span className="text-[10px] text-stone-500 block">
                          {t.waste}: {sup.wasteProducedKg} kg
                        </span>
                      </div>

                      <div className="p-2.5 bg-white rounded-xl border border-stone-200">
                        <span className="text-[10px] text-stone-500 uppercase font-semibold block">
                          {t.sourceBatch}
                        </span>
                        <strong className="text-amber-900 font-mono text-xs block">
                          {sup.sourceBatchId}
                        </strong>
                        <span className="text-[10px] text-stone-500 block truncate">
                          {sup.sourceHiveIds.join(', ')}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-stone-200/80 text-[11px]">
                      <span className="text-stone-500">{sup.supplyDate} • {sup.honeyType}</span>
                      <button
                        onClick={() => handleOpenSupplyTrace(sup)}
                        className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition-colors cursor-pointer inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{t.traceability}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* DESKTOP TABLE (hidden md:block) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-amber-200 text-stone-500 font-bold uppercase tracking-wider text-[11px]">
                    <th className="pb-3 px-3 w-8">{t.actions}</th>
                    <th className="pb-3 px-3">ID</th>
                    <th className="pb-3 px-3">{t.sourceBeekeeper}</th>
                    <th className="pb-3 px-3">{t.sourceBatch}</th>
                    <th className="pb-3 px-3">{t.sourceHives}</th>
                    <th className="pb-3 px-3">{t.honeySupplied}</th>
                    <th className="pb-3 px-3">{t.wasteDeducted}</th>
                    <th className="pb-3 px-3">{t.honeyType}</th>
                    <th className="pb-3 px-3">{t.date}</th>
                    <th className="pb-3 px-3">{t.status}</th>
                    <th className="pb-3 px-3 text-right">{t.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100 text-stone-800">
                  {filteredSupplies.map((sup) => {
                    const isSelected = selectedSupplyIds.includes(sup.id);
                    const isAvailable = sup.status === 'Available';

                    return (
                      <tr
                        key={sup.id}
                        className={`hover:bg-amber-50/50 transition-colors ${
                          isSelected ? 'bg-emerald-50/60' : ''
                        }`}
                      >
                        <td className="py-3 px-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            disabled={!isAvailable}
                            onChange={() => handleToggleSupply(sup.id)}
                            className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer disabled:opacity-40"
                            title={isAvailable ? 'Select to group into batch' : 'Already assigned to a batch'}
                          />
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-amber-950">
                          {sup.id}
                        </td>
                        <td className="py-3 px-3">
                          <strong className="text-stone-900 block font-serif">
                            {sup.beekeeperName}
                          </strong>
                          <span className="text-[11px] text-stone-500 font-mono">
                            {sup.beekeeperId}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-amber-900">
                          {sup.sourceBatchId}
                        </td>
                        <td className="py-3 px-3 font-mono text-xs text-stone-600 max-w-[140px] truncate">
                          {sup.sourceHiveIds.join(', ')}
                        </td>
                        <td className="py-3 px-3 font-extrabold text-emerald-800 text-sm">
                          {sup.honeySentKg} kg
                        </td>
                        <td className="py-3 px-3 font-semibold text-stone-500">
                          {sup.wasteProducedKg} kg
                        </td>
                        <td className="py-3 px-3 text-stone-700 text-xs">
                          {sup.honeyType}
                        </td>
                        <td className="py-3 px-3 text-stone-500 text-xs whitespace-nowrap">
                          {sup.supplyDate}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 ${
                              isAvailable
                                ? 'bg-green-100 text-green-800'
                                : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            }`}
                          >
                            {isAvailable
                              ? `● ${t.statusAvailableForDistributor}`
                              : `✓ Batch ${sup.distributorBatchId || 'D001'}`}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => handleOpenSupplyTrace(sup)}
                            className="px-2.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition-colors cursor-pointer inline-flex items-center gap-1"
                            title="Trace to source hive"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{t.traceability}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 3: CREATE DISTRIBUTOR BATCH (Sections 2 & 8: Multi-Beekeeper Grouping)*/}
        {/* ========================================================================= */}
        {distributorTab === 'create-batch' && (
          <div className="max-w-4xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border-2 border-emerald-200 shadow-sm space-y-6 animate-in fade-in duration-200">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center text-xl font-bold">
                  ➕
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-emerald-950 font-serif">
                    {t.createDistributorBatch}
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {t.selectSuppliesPrompt}
                  </p>
                </div>
              </div>
            </div>

            {batchError && (
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{batchError}</span>
              </div>
            )}

            <form onSubmit={handleCreateBatchSubmit} className="space-y-6">
              {/* Step 1: Select Available Supplies */}
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">
                      1
                    </span>
                    <h3 className="text-sm font-bold text-stone-900 font-serif">
                      {t.selectSuppliesPrompt}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSelectAllAvailable}
                      className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                    >
                      {t.selectAll}
                    </button>
                    <span className="text-stone-300">•</span>
                    <button
                      type="button"
                      onClick={handleDeselectAll}
                      className="text-xs font-bold text-stone-500 hover:underline cursor-pointer"
                    >
                      {t.deselectAll}
                    </button>
                    <span className="text-stone-300">•</span>
                    <button
                      type="button"
                      onClick={handleGenerateSampleSupply}
                      className="text-xs font-bold text-amber-800 hover:text-amber-950 hover:underline cursor-pointer flex items-center gap-1"
                      title={t.actions}
                    >
                      <span>➕</span>
                      <span>{t.actions}</span>
                    </button>
                  </div>
                </div>

                {/* Supplies Checklist */}
                {(() => {
                  const eligibleSupplies = supplies.filter(
                    (s) => includeAssignedSupplies || s.status === 'Available' || selectedSupplyIds.includes(s.id)
                  );

                  if (eligibleSupplies.length === 0) {
                    return (
                      <div className="p-6 rounded-2xl bg-amber-50/90 border-2 border-dashed border-amber-300 text-center space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center mx-auto text-2xl">
                          🍯
                        </div>
                        <div>
                          <h4 className="font-bold text-amber-950 font-serif text-sm">
                            {t.statusAssignedToDistributorBatch}
                          </h4>
                          <p className="text-xs text-stone-600 mt-1 max-w-md mx-auto">
                            {t.distributorSubtitle}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                          <button
                            type="button"
                            onClick={handleGenerateSampleSupply}
                            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-sm cursor-pointer flex items-center gap-1.5 transition-all"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>➕ {t.supplyToSupplyChain} (35 kg)</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setIncludeAssignedSupplies(true)}
                            className="px-4 py-2 bg-white border border-stone-300 hover:bg-stone-100 text-stone-700 font-bold text-xs rounded-xl cursor-pointer transition-all"
                          >
                            {t.previousSupplies}
                          </button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                      {eligibleSupplies.map((s) => {
                        const isChecked = selectedSupplyIds.includes(s.id);
                        return (
                          <div
                            key={s.id}
                            onClick={() => handleToggleSupply(s.id)}
                            className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all select-none ${
                              isChecked
                                ? 'bg-emerald-50/90 border-emerald-400 ring-2 ring-emerald-400 shadow-xs'
                                : 'bg-stone-50 border-stone-200 hover:border-stone-300 hover:bg-white'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                readOnly
                                className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 pointer-events-none"
                              />
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-bold text-xs text-amber-950 bg-amber-100 px-2 py-0.5 rounded">
                                    {s.id}
                                  </span>
                                  <strong className="text-stone-900 text-xs font-serif">
                                    {s.beekeeperName}
                                  </strong>
                                  <span className="text-[11px] text-stone-500">
                                    ({s.beekeeperId})
                                  </span>
                                  {s.status !== 'Available' && (
                                    <span className="text-[10px] bg-stone-200 text-stone-700 px-2 py-0.5 rounded-full font-semibold">
                                      In Batch #{s.distributorBatchId || 'D001'}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-stone-600 mt-0.5">
                                  {t.sourceBatch}: <strong className="font-mono">{s.sourceBatchId}</strong> ({s.sourceHiveIds.length} {t.hivesNav}: {s.sourceHiveIds.join(', ')}) • {s.honeyType}
                                </p>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <span className="text-sm font-extrabold text-emerald-800 block">
                                {s.honeySentKg} kg
                              </span>
                              <span className="text-[10px] text-stone-500">
                                Waste: {s.wasteProducedKg} kg
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              {/* Step 2: Live Breakdown Summary (User Requirement 2: Source Breakdown) */}
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 border-2 border-amber-300 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-950">
                    {t.summaryBeforeSubmission} ({t.sourceBreakdown})
                  </span>
                  <span className="text-xs font-bold text-amber-900 bg-amber-200/80 px-2.5 py-0.5 rounded-full">
                    {selectedSuppliesObjects.length} Supplies Selected
                  </span>
                </div>

                {selectedSuppliesObjects.length === 0 ? (
                  <p className="text-xs text-stone-500 italic">
                    {t.noSuppliesSelected}. Check the boxes above to include beekeeper supplies in this batch.
                  </p>
                ) : (
                  <>
                    {/* Source Breakdown Table */}
                    <div className="overflow-x-auto bg-white rounded-xl border border-amber-200">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-amber-200 text-stone-500 font-bold uppercase text-[10px] bg-amber-100/50">
                            <th className="py-2 px-3">{t.beekeeperNameCol}</th>
                            <th className="py-2 px-3">ID</th>
                            <th className="py-2 px-3">{t.sourceBatch}</th>
                            <th className="py-2 px-3 text-right">{t.honeySent} (kg)</th>
                            <th className="py-2 px-3 text-right">{t.waste} (kg)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-amber-100">
                          {selectedSuppliesObjects.map((s) => (
                            <tr key={s.id}>
                              <td className="py-2 px-3 font-serif font-bold text-stone-900">
                                {s.beekeeperName}
                              </td>
                              <td className="py-2 px-3 font-mono text-stone-600">
                                {s.beekeeperId}
                              </td>
                              <td className="py-2 px-3 font-mono text-amber-900 font-bold">
                                {s.sourceBatchId}
                              </td>
                              <td className="py-2 px-3 text-right font-bold text-emerald-800">
                                {s.honeySentKg} kg
                              </td>
                              <td className="py-2 px-3 text-right text-stone-600">
                                {s.wasteProducedKg} kg
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="border-t-2 border-amber-300 bg-amber-50 font-bold text-xs">
                            <td colSpan={3} className="py-2.5 px-3 text-stone-900 uppercase tracking-wider">
                              {t.totalSelectedHoney}:
                            </td>
                            <td className="py-2.5 px-3 text-right text-emerald-950 font-serif text-sm">
                              {selectedHoneyTotal} kg
                            </td>
                            <td className="py-2.5 px-3 text-right text-stone-700">
                              {selectedWasteTotal} kg
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </>
                )}
              </div>

              {/* Step 3: Batch Details */}
              <div className="space-y-4 pt-2 border-t border-stone-200">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">
                    2
                  </span>
                  <h3 className="text-sm font-bold text-stone-900 font-serif">
                    {t.createDistributorBatch}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="font-bold text-stone-700 block mb-1">
                      {t.batchName}
                    </label>
                    <input
                      type="text"
                      placeholder={`Distributor Batch D${String(distributorBatches.length + 1).padStart(3, '0')}`}
                      value={batchNameInput}
                      onChange={(e) => setBatchNameInput(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-stone-300 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-stone-700 block mb-1">
                      {t.destinationHub}
                    </label>
                    <input
                      type="text"
                      value={destinationInput}
                      onChange={(e) => setDestinationInput(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-stone-300 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    />
                  </div>
                </div>

                <div className="text-xs">
                  <label className="font-bold text-stone-700 block mb-1">
                    {t.distributorNotes}
                  </label>
                  <textarea
                    rows={2}
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-300 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end gap-3 pt-4 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setDistributorTab('batches')}
                  className="px-5 py-2.5 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-700 font-bold text-xs cursor-pointer transition-colors"
                >
                  {t.cancel}
                </button>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-95 text-white font-bold text-xs shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>➕</span>
                  <span>
                    {selectedSupplyIds.length > 0
                      ? `${t.createDistributorBatchBtn} (${selectedSupplyIds.length} supplies • ${selectedHoneyTotal} kg)`
                      : `${t.createDistributorBatchBtn} (Auto-select available)`}
                  </span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 4: MY DISTRIBUTOR BATCHES (Section 2 & 8: Full Source Breakdown)      */}
        {/* ========================================================================= */}
        {distributorTab === 'batches' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl p-6 border-2 border-emerald-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-amber-950 font-serif">
                  {t.myDistributorBatches}
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Official distributor aggregated batches dispatched for KVIC quality certification & distribution
                </p>
              </div>

              <button
                onClick={handleGoToCreateBatch}
                className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>➕</span>
                <span>{t.createDistributorBatch}</span>
              </button>
            </div>

            {/* List of Distributor Batches */}
            <div className="space-y-4">
              {distributorBatches.map((batch) => {
                const labTest = getLabTestForBatch(batch.id);
                return (
                <div
                  key={batch.id}
                  className="bg-white rounded-3xl p-6 border-2 border-emerald-200 shadow-xs hover:border-emerald-300 transition-all space-y-5"
                >
                  {/* Batch Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-200">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-extrabold text-base text-emerald-950 bg-emerald-100 border border-emerald-300 px-3 py-1 rounded-xl">
                        #{batch.id}
                      </span>
                      <div>
                        <h3 className="text-lg font-bold text-stone-900 font-serif">
                          {batch.name}
                        </h3>
                        <span className="text-xs text-stone-500">
                          Created: {batch.creationDate} • Hub: {batch.distributorName}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {labTest ? (
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Lab Test Completed • {labTest.overallStatus}</span>
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-amber-700" />
                          <span>Lab Test Pending</span>
                        </span>
                      )}

                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-300">
                        ✓ {batch.status}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleOpenConvertModal(batch)}
                        className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-amber-950 font-extrabold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
                        title={t.convertToBottles}
                      >
                        <span>🍾</span>
                        <span>{t.convertToBottles}</span>
                      </button>
                      <button
                        onClick={() => handleOpenBatchTrace(batch)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{t.traceability}</span>
                      </button>
                    </div>
                  </div>

                  {/* 4 High-Level Metric Pills (Including Bottles) */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
                    <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200">
                      <span className="text-[10px] uppercase font-bold text-emerald-800 block">
                        {t.totalHoneyReceived}
                      </span>
                      <strong className="text-xl font-extrabold text-emerald-950 font-serif">
                        {batch.totalHoneyKg} <span className="text-xs font-sans">kg</span>
                      </strong>
                    </div>

                    <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200">
                      <span className="text-[10px] uppercase font-bold text-amber-800 block">
                        {t.waste}
                      </span>
                      <strong className="text-xl font-extrabold text-stone-700 font-serif">
                        {batch.totalWasteKg} <span className="text-xs font-sans">kg</span>
                      </strong>
                    </div>

                    <div className="p-3 bg-teal-50 rounded-2xl border border-teal-200">
                      <span className="text-[10px] uppercase font-bold text-teal-800 block">
                        {t.beekeepersSupplying}
                      </span>
                      <strong className="text-xl font-extrabold text-teal-950 font-serif">
                        {batch.beekeepersCount}
                      </strong>
                    </div>

                    {/* Bottles In Batch (Feature 1) */}
                    <div
                      onClick={() => {
                        setBottleBatchFilter(batch.id);
                        setDistributorTab('bottles');
                      }}
                      className="p-3 bg-amber-50/80 hover:bg-amber-100 rounded-2xl border-2 border-amber-300 transition-all cursor-pointer group flex flex-col justify-between"
                      title={t.bottles}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold text-amber-900 block">
                          {t.bottles}
                        </span>
                        <span className="text-xs group-hover:scale-110 transition-transform">🍾</span>
                      </div>
                      <div className="flex items-baseline justify-between mt-1">
                        <strong className="text-xl font-extrabold text-amber-950 font-serif">
                          {bottles.filter((b) => b.distributorBatchId === batch.id).length}
                        </strong>
                        <span className="text-[10px] font-bold text-emerald-800 hover:underline">
                          {bottles.filter((b) => b.distributorBatchId === batch.id && b.status === 'Available').length} {t.bottleAvailable} →
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Lab Test Parameters Card */}
                  {labTest ? (
                    <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-emerald-950 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                          <span>🔬</span>
                          <span>Government Lab Purity Endorsement • Sample {labTest.sampleId}</span>
                        </span>
                        <span className="text-[10px] font-bold text-emerald-800">
                          Tested: {labTest.testedDate} • {labTest.testedBy}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] pt-1">
                        <div className="p-2 rounded-xl bg-white border border-emerald-100">
                          <span className="text-stone-500 block text-[10px]">Moisture</span>
                          <strong className="text-stone-900">{labTest.moisture}</strong>
                        </div>
                        <div className="p-2 rounded-xl bg-white border border-emerald-100">
                          <span className="text-stone-500 block text-[10px]">HMF</span>
                          <strong className="text-stone-900">{labTest.hmf}</strong>
                        </div>
                        <div className="p-2 rounded-xl bg-white border border-emerald-100">
                          <span className="text-stone-500 block text-[10px]">Sucrose</span>
                          <strong className="text-stone-900">{labTest.sucrose}</strong>
                        </div>
                        <div className="p-2 rounded-xl bg-white border border-emerald-100">
                          <span className="text-stone-500 block text-[10px]">Adulteration</span>
                          <strong className="text-emerald-700 font-bold">{labTest.adulteration}</strong>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs flex items-center justify-between">
                      <div className="flex items-center gap-2 text-amber-950">
                        <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                        <span>Lab Purity Test Pending. Honey lot submitted to Central Quality Lab, Erode.</span>
                      </div>
                      <span className="text-[10px] font-bold text-amber-800 bg-amber-200/60 px-2.5 py-0.5 rounded-full">
                        Awaiting Purity Report
                      </span>
                    </div>
                  )}

                  {/* Source Breakdown Table (User Requirement 2 & 8) */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-stone-600 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{t.sourceBreakdown} ({batch.supplies.length} contributing supplies)</span>
                      </h4>
                      <span className="text-[11px] text-stone-500">
                        {t.destinationHub}: <strong className="text-stone-700">{batch.destination}</strong>
                      </span>
                    </div>

                    {/* MOBILE CARD LIST (md:hidden) */}
                    <div className="md:hidden space-y-2">
                      {batch.supplies.map((s, idx) => (
                        <div
                          key={idx}
                          className="p-3 bg-white rounded-xl border border-stone-200 text-xs space-y-1.5"
                        >
                          <div className="flex items-start justify-between gap-1">
                            <div>
                              <strong className="text-stone-900 font-serif block">
                                👨‍🌾 {s.beekeeperName}
                              </strong>
                              <span className="text-[10px] text-stone-500 font-mono">
                                {s.beekeeperId}
                              </span>
                            </div>
                            <span className="font-extrabold text-emerald-800 text-sm font-serif">
                              {s.honeyKg} kg
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-stone-600 pt-1 border-t border-stone-100">
                            <span>Batch: <strong className="font-mono text-amber-900">{s.sourceBatchId}</strong> ({s.sourceHiveIds.join(', ')})</span>
                            <span className="text-stone-500">{s.honeyType}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* DESKTOP TABLE (hidden md:block) */}
                    <div className="hidden md:block overflow-x-auto rounded-2xl border border-stone-200 bg-stone-50/50">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-stone-200 text-stone-500 font-bold uppercase text-[10px] bg-stone-100">
                            <th className="py-2.5 px-3">{t.beekeeperNameCol}</th>
                            <th className="py-2.5 px-3">ID</th>
                            <th className="py-2.5 px-3">{t.sourceBatch}</th>
                            <th className="py-2.5 px-3">{t.sourceHives}</th>
                            <th className="py-2.5 px-3">{t.honeyType}</th>
                            <th className="py-2.5 px-3 text-right">{t.honeySupplied}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200 text-stone-800 bg-white">
                          {batch.supplies.map((s, idx) => (
                            <tr key={idx} className="hover:bg-amber-50/40">
                              <td className="py-2.5 px-3 font-serif font-bold text-stone-900">
                                👨‍🌾 {s.beekeeperName}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-stone-600">
                                {s.beekeeperId}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-amber-900 font-bold">
                                {s.sourceBatchId}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-stone-500">
                                {s.sourceHiveIds.join(', ')}
                              </td>
                              <td className="py-2.5 px-3 text-stone-600 text-[11px]">
                                {s.honeyType}
                              </td>
                              <td className="py-2.5 px-3 text-right font-extrabold text-emerald-800 text-sm">
                                {s.honeyKg} kg
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* BOTTLES & QR CONTROLS (Requirement 1) */}
                  <div className="space-y-2 pt-2 border-t border-stone-200">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-950 flex items-center gap-1.5">
                        <span className="text-sm">🍾</span>
                        <span>{t.bottles} ({bottles.filter((b) => b.distributorBatchId === batch.id || b.distributorBatchId.replace('DB', 'D') === batch.id.replace('DB', 'D')).length})</span>
                      </h4>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-stone-500 font-medium">
                          {t.distributorBatchLabel}: <strong className="font-mono text-emerald-900">{batch.id}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenConvertModal(batch)}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 font-bold text-[11px] transition-colors cursor-pointer flex items-center gap-1 active:scale-95"
                          title={t.convertToBottles}
                        >
                          <span>+ {t.convertToBottles}</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {bottles
                        .filter((b) => b.distributorBatchId === batch.id || b.distributorBatchId.replace('DB', 'D') === batch.id.replace('DB', 'D'))
                        .map((b) => {
                          const isSold = b.status === 'Sold';
                          return (
                            <div
                              key={b.id}
                              className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-2 text-xs shadow-2xs ${
                                isSold
                                  ? 'bg-rose-50/50 border-rose-200 text-rose-950'
                                  : 'bg-stone-50 border-stone-200 text-stone-800 hover:border-amber-300'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <strong className="font-mono font-extrabold text-stone-900 text-sm">
                                    {b.id}
                                  </strong>
                                  <span className="text-stone-400 font-bold">•</span>
                                  <span className="text-stone-600 font-medium">
                                    {b.size}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5 mt-1">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                      isSold
                                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                                        : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                    }`}
                                  >
                                    {isSold ? t.bottleSold : t.bottleAvailable}
                                  </span>
                                </div>
                              </div>

                              <div className="shrink-0 flex items-center gap-1.5">
                                <button
                                  onClick={() => setSelectedBottleForDetails(b)}
                                  className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-stone-100 text-stone-800 font-bold text-[11px] border border-stone-300 flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
                                  title={t.distributorBottleDetails}
                                >
                                  <span>🔍</span>
                                  <span>{t.openBottleDetails}</span>
                                </button>

                                {isSold ? (
                                  <button
                                    onClick={() => setSelectedBottleForQr(b)}
                                    className="px-2.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-[11px] border border-stone-300 flex items-center gap-1 transition-colors cursor-pointer"
                                    title={t.qrInactive}
                                  >
                                    <Lock className="w-3 h-3 text-stone-500" />
                                    <span>{t.qrInactive.split(' ')[0]}</span>
                                  </button>
                                ) : !b.qrGenerated ? (
                                  <span className="px-2.5 py-1.5 rounded-xl bg-stone-100 text-stone-500 font-medium text-[11px] border border-stone-200">
                                    QR Not Generated
                                  </span>
                                ) : (
                                  <button
                                    onClick={() => setSelectedBottleForQr(b)}
                                    className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                                  >
                                    <QrCode className="w-3 h-3 text-emerald-700" />
                                    <span>{t.viewQr}</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>

                  {/* Notes & Destination */}
                  <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs flex flex-col sm:flex-row justify-between gap-2 text-stone-600">
                    <p>
                      <strong>{t.distributorNotes}:</strong> {batch.notes}
                    </p>
                    <span className="font-mono text-[11px] text-stone-400 shrink-0">
                      SHA-256 Ledger Hash: 4e82...c79a
                    </span>
                  </div>
                </div>
              );
            })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 4.4: DEDICATED DISTRIBUTOR BATCH QR GENERATION & PRINTING            */}
        {/* ========================================================================= */}
        {distributorTab === 'generate-qr' && (() => {
          const activeQrBatchId = selectedQrBatchId || distributorBatches[0]?.id || '';
          const currentQrBatch = distributorBatches.find((b) => b.id === activeQrBatchId) || distributorBatches[0];
          const stats = currentQrBatch ? getBatchBottleStats(currentQrBatch) : null;
          const qrStats = currentQrBatch ? getBatchQrStatus(currentQrBatch.id) : null;
          const batchBottles = stats ? stats.batchBottles : [];
          const bottleSize = batchBottles[0]?.size || '500ml';

          return (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Print Isolation Styles */}
              <style>{`
                @media print {
                  body * {
                    visibility: hidden !important;
                  }
                  #printable-batch-qr-grid, #printable-batch-qr-grid * {
                    visibility: visible !important;
                  }
                  #printable-batch-qr-grid {
                    position: absolute !important;
                    left: 0 !important;
                    top: 0 !important;
                    width: 100% !important;
                    margin: 0 !important;
                    padding: 16px !important;
                    background: white !important;
                  }
                  .no-print {
                    display: none !important;
                  }
                  .qr-card-print {
                    page-break-inside: avoid !important;
                    break-inside: avoid !important;
                    border: 1.5px solid #222 !important;
                    background: white !important;
                    color: black !important;
                    box-shadow: none !important;
                  }
                }
              `}</style>

              {/* Header */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border-2 border-emerald-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-2xl shrink-0 shadow-inner">
                    📱
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-amber-950 font-serif">
                      Batch QR Code Generator & Labels
                    </h2>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Generate unique consumer-facing QR codes for all individual bottles in a Distributor Batch and print retail packaging labels
                    </p>
                  </div>
                </div>

                {distributorBatches.length > 0 && (
                  <div className="flex items-center gap-2 self-start md:self-auto">
                    <span className="text-xs font-bold text-stone-600">Select Batch:</span>
                    <select
                      value={activeQrBatchId}
                      onChange={(e) => setSelectedQrBatchId(e.target.value)}
                      className="text-xs py-2 px-3 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                    >
                      {distributorBatches.map((b) => {
                        const bStats = getBatchBottleStats(b);
                        const bQrStats = getBatchQrStatus(b.id);
                        return (
                          <option key={b.id} value={b.id}>
                            #{b.id} — {b.totalHoneyKg} kg ({bStats.bottledCount} bottles • {bQrStats.isGenerated ? 'QR: GENERATED' : 'QR: NOT GENERATED'})
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}
              </div>

              {/* Batch Cards Grid Selector (Batch ID, Honey Quantity, Bottle Size, Bottle Count, QR Status) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Distributor Batches:
                  </span>
                  <span className="text-[11px] text-stone-400">
                    Select a batch to generate or print bottle QR labels
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {distributorBatches.map((batch) => {
                    const bStats = getBatchBottleStats(batch);
                    const bQrStats = getBatchQrStatus(batch.id);
                    const isSelected = batch.id === activeQrBatchId;
                    const bBottleSize = bStats.batchBottles[0]?.size || (bStats.bottledCount > 0 ? `${Math.round((batch.totalHoneyKg * 1000) / bStats.bottledCount)}g` : '500ml');

                    return (
                      <div
                        key={batch.id}
                        onClick={() => setSelectedQrBatchId(batch.id)}
                        className={`p-4 rounded-3xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                          isSelected
                            ? 'border-emerald-600 bg-emerald-50/40 shadow-sm ring-2 ring-emerald-500/20'
                            : 'border-stone-200 bg-white hover:border-emerald-300 shadow-xs'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm font-black px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-950 border border-emerald-300">
                              #{batch.id}
                            </span>
                            <div>
                              <h4 className="text-xs font-bold text-stone-900 line-clamp-1">{batch.name}</h4>
                              <span className="text-[10px] text-stone-500">Hub: {batch.distributorName}</span>
                            </div>
                          </div>
                          <span
                            className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                              bQrStats.isGenerated
                                ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                : 'bg-amber-100 text-amber-900 border-amber-300'
                            }`}
                          >
                            {bQrStats.isGenerated ? '✓ GENERATED' : 'NOT GENERATED'}
                          </span>
                        </div>

                        {/* Batch Summary Metrics */}
                        <div className="grid grid-cols-3 gap-2 text-center text-xs">
                          <div className="p-2 rounded-xl bg-white border border-stone-200 shadow-2xs">
                            <span className="text-[9px] uppercase font-bold text-stone-400 block">Honey</span>
                            <strong className="font-mono text-xs font-bold text-stone-900">{batch.totalHoneyKg} kg</strong>
                          </div>
                          <div className="p-2 rounded-xl bg-white border border-stone-200 shadow-2xs">
                            <span className="text-[9px] uppercase font-bold text-stone-400 block">Size</span>
                            <strong className="text-xs font-bold text-stone-900">{bBottleSize}</strong>
                          </div>
                          <div className="p-2 rounded-xl bg-white border border-stone-200 shadow-2xs">
                            <span className="text-[9px] uppercase font-bold text-stone-400 block">Bottles</span>
                            <strong className="font-mono text-xs font-bold text-emerald-900">{bStats.bottledCount}</strong>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Selected Batch Details & Action Area */}
              {currentQrBatch && stats && qrStats && (
                <div className="space-y-6">
                  {/* Status Banner Card */}
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border-2 border-emerald-200 shadow-xs space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-base font-black px-3 py-1 rounded-xl bg-emerald-100 text-emerald-950 border border-emerald-300">
                            Distributor Batch #{currentQrBatch.id}
                          </span>
                          <span className="text-xs text-stone-500 font-bold">• {currentQrBatch.name}</span>
                        </div>
                        <p className="text-xs text-stone-500">
                          Total Honey: <strong className="text-stone-800">{currentQrBatch.totalHoneyKg} kg</strong> • Bottled: <strong className="text-stone-800">{stats.bottledKg} kg ({stats.bottledCount} bottles)</strong>
                        </p>
                      </div>

                      {/* Top Action Button */}
                      <div>
                        {batchBottles.length === 0 ? (
                          <button
                            type="button"
                            onClick={() => handleOpenConvertModal(currentQrBatch)}
                            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-amber-950 font-black text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                          >
                            <span>🍾</span>
                            <span>Convert Batch to Bottles First</span>
                          </button>
                        ) : !qrStats.isGenerated ? (
                          <button
                            type="button"
                            disabled={isGeneratingBatchQr}
                            onClick={() => handleGenerateBatchQrs(currentQrBatch.id)}
                            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-amber-950 font-black text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
                          >
                            <QrCode className="w-4 h-4 text-amber-950" />
                            <span>{isGeneratingBatchQr ? 'Generating QR Codes...' : `Generate QR for Batch (${batchBottles.length} Bottles)`}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-black text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                          >
                            <span>🖨️</span>
                            <span>Print All QR Codes ({batchBottles.length} Labels)</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* 4 Information Metric Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
                      <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200">
                        <span className="text-[10px] uppercase font-bold text-stone-500 block">Distributor Batch</span>
                        <strong className="font-mono text-sm font-black text-emerald-950">{currentQrBatch.id}</strong>
                      </div>
                      <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200">
                        <span className="text-[10px] uppercase font-bold text-stone-500 block">Honey Quantity</span>
                        <strong className="text-sm font-black text-stone-900">{currentQrBatch.totalHoneyKg} kg</strong>
                      </div>
                      <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200">
                        <span className="text-[10px] uppercase font-bold text-stone-500 block">Bottle Size & Count</span>
                        <strong className="text-sm font-black text-stone-900">{bottleSize} • {batchBottles.length} bottles</strong>
                      </div>
                      <div className={`p-3 rounded-2xl border ${qrStats.isGenerated ? 'bg-emerald-50 border-emerald-300' : 'bg-amber-50 border-amber-300'}`}>
                        <span className={`text-[10px] uppercase font-bold block ${qrStats.isGenerated ? 'text-emerald-800' : 'text-amber-800'}`}>
                          QR Status
                        </span>
                        <strong className={`text-sm font-black ${qrStats.isGenerated ? 'text-emerald-900' : 'text-amber-900'}`}>
                          {qrStats.isGenerated ? `GENERATED (${qrStats.qrCount}/${qrStats.totalBottles})` : 'NOT GENERATED'}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Empty state if 0 bottles converted */}
                  {batchBottles.length === 0 && (
                    <div className="p-8 rounded-3xl bg-white border-2 border-dashed border-stone-300 text-center space-y-4">
                      <div className="w-16 h-16 rounded-3xl bg-amber-100 border-2 border-amber-300 text-3xl flex items-center justify-center mx-auto shadow-inner">
                        🍾
                      </div>
                      <div className="max-w-md mx-auto space-y-1">
                        <h3 className="text-lg font-bold text-amber-950 font-serif">
                          No Bottles in Batch #{currentQrBatch.id}
                        </h3>
                        <p className="text-xs text-stone-600 leading-relaxed">
                          This distributor batch has not been converted into retail bottles yet. Use the "Convert to Bottles" feature to divide the bulk honey into individual bottle units before generating QR codes.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenConvertModal(currentQrBatch)}
                        className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-amber-950 font-black text-xs shadow-md transition-all inline-flex items-center gap-2 cursor-pointer active:scale-95"
                      >
                        <span>🍾</span>
                        <span>Convert to Bottles</span>
                      </button>
                    </div>
                  )}

                  {/* If NOT GENERATED: Informative Banner & Prominent Generate Button */}
                  {batchBottles.length > 0 && !qrStats.isGenerated && (
                    <div className="p-8 rounded-3xl bg-amber-50/70 border-2 border-dashed border-amber-300 text-center space-y-4">
                      <div className="w-16 h-16 rounded-3xl bg-amber-100 border-2 border-amber-300 text-3xl flex items-center justify-center mx-auto shadow-inner">
                        📱
                      </div>
                      <div className="max-w-md mx-auto space-y-1">
                        <h3 className="text-lg font-bold text-amber-950 font-serif">
                          QR Codes Not Generated Yet
                        </h3>
                        <p className="text-xs text-stone-600 leading-relaxed">
                          Click below to generate unique consumer-facing QR codes for all <strong>{batchBottles.length} bottles</strong> in Batch #{currentQrBatch.id}. Each QR code allows instant customer verification and purchase.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={isGeneratingBatchQr}
                        onClick={() => handleGenerateBatchQrs(currentQrBatch.id)}
                        className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-amber-950 font-black text-sm shadow-md transition-all inline-flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
                      >
                        <QrCode className="w-4 h-4 text-amber-950" />
                        <span>{isGeneratingBatchQr ? 'Generating QR Codes for Batch...' : 'Generate QR for Batch'}</span>
                      </button>
                    </div>
                  )}

                  {/* If GENERATED: Clean Grid of All Bottle QR Codes */}
                  {batchBottles.length > 0 && qrStats.isGenerated && (
                    <div id="printable-batch-qr-grid" className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-stone-200">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black uppercase tracking-wider text-stone-700">
                            Printable Bottle QR Labels ({batchBottles.length} Bottles)
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                            QR Status: GENERATED
                          </span>
                        </div>
                        <div className="flex items-center gap-2 no-print">
                          <span className="text-[11px] text-stone-500">
                            Ready for adhesive label & packaging print
                          </span>
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-extrabold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                          >
                            <span>🖨️</span>
                            <span>Print All QR Codes</span>
                          </button>
                        </div>
                      </div>

                      {/* Responsive & Multi-Page Printable Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 print:grid-cols-3 print:gap-4">
                        {batchBottles.map((b) => {
                          const qrUrl = getBottleQrUrl(b.id);
                          const isSold = b.status === 'Sold';
                          return (
                            <div
                              key={b.id}
                              className="qr-card-print p-4 rounded-3xl bg-white border-2 border-stone-300 flex flex-col items-center justify-between text-center space-y-3 shadow-xs hover:border-emerald-400 transition-all"
                            >
                              {/* Label Header */}
                              <div className="w-full flex items-center justify-between text-[10px] border-b border-stone-200 pb-1.5 font-bold text-stone-600">
                                <span className="flex items-center gap-1">
                                  <span>🍯</span>
                                  <span>HONEY MISSION</span>
                                </span>
                                <span className="font-mono text-emerald-800 font-extrabold">{b.distributorBatchId}</span>
                              </div>

                              {/* Scannable QR Code SVG */}
                              <div className="p-2.5 bg-white rounded-2xl border border-stone-200 shadow-2xs">
                                <QrCodeSvg value={qrUrl} size={140} />
                              </div>

                              {/* Bottle Details */}
                              <div className="w-full space-y-1">
                                <strong className="font-mono text-base font-black text-stone-900 block leading-tight">
                                  {b.id}
                                </strong>
                                <div className="flex items-center justify-center gap-2 text-xs text-stone-600 font-semibold">
                                  <span>{b.size}</span>
                                  <span>•</span>
                                  <span className="font-mono font-bold text-amber-900">₹{b.price}</span>
                                </div>
                                <span className="text-[9px] text-stone-400 block tracking-tight">
                                  Scan to verify purity & origin
                                </span>
                              </div>

                              {/* Status Tag */}
                              <span
                                className={`w-full py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                                  isSold
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                }`}
                              >
                                {isSold ? 'SOLD' : 'AVAILABLE'}
                              </span>

                              {/* Quick Test Link Button (hidden on print) */}
                              <div className="w-full pt-1.5 border-t border-stone-100 no-print">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveBottleId(b.id);
                                    setRole('customer');
                                  }}
                                  className="w-full py-1 px-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-950 font-bold text-[10px] transition-colors cursor-pointer border border-amber-200 flex items-center justify-center gap-1"
                                >
                                  <ExternalLink className="w-3 h-3 text-amber-700" />
                                  <span>Preview Customer Trace</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })()}

        {/* ========================================================================= */}
        {/* VIEW 4.5: BOTTLE INVENTORY & QR TRACEABILITY MANAGEMENT (Feature 1 & 5)   */}
        {/* ========================================================================= */}
        {distributorTab === 'bottles' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Supabase Disconnected Warning Banner */}
            {!isSupabaseConfigured() && (
              <div className="p-4 sm:p-5 rounded-3xl bg-amber-500/10 border-2 border-amber-400 text-amber-950 text-xs flex items-start gap-3 shadow-xs">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <strong className="block text-sm font-bold text-amber-950">
                    ⚠️ Supabase not connected. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
                  </strong>
                  <p className="text-xs text-stone-700 leading-relaxed">
                    Cross-device synchronization requires connecting to your Supabase project. Replace placeholder values in <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono font-bold">.env</code> with your project credentials and run <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono">supabase_schema.sql</code> in your Supabase SQL Editor.
                  </p>
                </div>
              </div>
            )}

            {/* Header & Stats Banner */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border-2 border-emerald-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-2xl p-2 rounded-2xl bg-amber-100 border border-amber-300">🍾</span>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-amber-950 font-serif">
                      {t.bottlesManagementTitle}
                    </h2>
                    <p className="text-xs text-stone-500">
                      {t.bottlesManagementDesc}
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Summary Counts */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="px-3.5 py-2 rounded-2xl bg-amber-50 border border-amber-200 text-center min-w-[90px]">
                  <span className="text-[10px] uppercase font-bold text-stone-500 block">{t.totalBottles}</span>
                  <span className="text-lg font-extrabold text-stone-900 font-serif">{bottles.length}</span>
                </div>
                <div className="px-3.5 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-center min-w-[90px]">
                  <span className="text-[10px] uppercase font-bold text-emerald-700 block">{t.bottlesAvailable}</span>
                  <span className="text-lg font-extrabold text-emerald-900 font-serif">{availableBottlesCount}</span>
                </div>
                <div className="px-3.5 py-2 rounded-2xl bg-rose-50 border border-rose-200 text-center min-w-[90px]">
                  <span className="text-[10px] uppercase font-bold text-rose-700 block">{t.bottlesSold}</span>
                  <span className="text-lg font-extrabold text-rose-900 font-serif">{soldBottlesCount}</span>
                </div>
                <button
                  type="button"
                  onClick={() => refreshBottles()}
                  disabled={isSyncingBottles}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95 disabled:opacity-60 shrink-0"
                  title="Synchronize bottle status with cloud database"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-amber-700 ${isSyncingBottles ? 'animate-spin' : ''}`} />
                  <span>{isSyncingBottles ? 'Syncing...' : 'Sync Live'}</span>
                </button>
                {distributorBatches.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const targetBatch = distributorBatches.find((b) => b.id === bottleBatchFilter) || distributorBatches[0];
                      handleOpenConvertModal(targetBatch);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-amber-950 text-xs font-black transition-all shadow-xs cursor-pointer active:scale-95 shrink-0"
                    title={t.convertToBottles}
                  >
                    <span>🍾</span>
                    <span>{t.convertToBottles}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Filter Controls Bar */}
            <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {/* Batch Filter */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-stone-600 shrink-0">{t.filterByBatch}:</span>
                <select
                  value={bottleBatchFilter}
                  onChange={(e) => setBottleBatchFilter(e.target.value)}
                  className="text-xs py-1.5 px-3 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-400"
                >
                  <option value="all">{t.allBatches} ({bottles.length})</option>
                  {distributorBatches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.id} - {b.name} ({bottles.filter((bt) => bt.distributorBatchId === b.id).length} {t.bottles})
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1.5 self-end sm:self-auto">
                <button
                  onClick={() => setBottleStatusFilter('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    bottleStatusFilter === 'all'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {t.filterAll} ({bottles.length})
                </button>
                <button
                  onClick={() => setBottleStatusFilter('Available')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    bottleStatusFilter === 'Available'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  ✓ {t.bottleAvailable} ({availableBottlesCount})
                </button>
                <button
                  onClick={() => setBottleStatusFilter('Sold')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    bottleStatusFilter === 'Sold'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-rose-50 text-rose-800 hover:bg-rose-100'
                  }`}
                >
                  🏷️ {t.bottleSold} ({soldBottlesCount})
                </button>
              </div>
            </div>

            {/* Bottles Grid */}
            {filteredBottles.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-stone-300">
                <span className="text-4xl block mb-2">🍾</span>
                <p className="text-sm font-bold text-stone-600">{t.bottles}: 0</p>
                <p className="text-xs text-stone-400 mt-1">({t.filterAll})</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredBottles.map((b) => {
                  const isSold = b.status === 'Sold';
                  return (
                    <div
                      key={b.id}
                      className={`bg-white rounded-3xl p-5 border-2 transition-all flex flex-col justify-between space-y-4 shadow-xs hover:shadow-md ${
                        isSold
                          ? 'border-rose-200/80 bg-gradient-to-br from-white to-rose-50/20'
                          : 'border-emerald-200 hover:border-emerald-300'
                      }`}
                    >
                      {/* Top Row: Bottle ID + Status Badge */}
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="w-9 h-9 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-lg shrink-0">
                              🍾
                            </span>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <strong className="font-mono text-base font-extrabold text-amber-950">
                                  {b.id}
                                </strong>
                                <span className="text-xs text-stone-500 font-bold">
                                  ({b.size})
                                </span>
                              </div>
                              <span className="text-[11px] text-stone-500 flex items-center gap-1">
                                <span>{t.distributorBatchLabel}:</span>
                                <strong className="font-mono text-emerald-900">{b.distributorBatchId}</strong>
                              </span>
                            </div>
                          </div>

                          {/* Status Badge */}
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 ${
                              isSold
                                ? 'bg-rose-100 text-rose-800 border border-rose-300'
                                : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            }`}
                          >
                            {isSold ? `🏷️ ${t.bottleSold}` : `✓ ${t.bottleAvailable}`}
                          </span>
                        </div>

                        {/* Price & Sold Timestamp Info */}
                        <div className="mt-3 p-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-xs flex items-center justify-between">
                          <span className="text-stone-500 font-medium">
                            {t.unitPrice}: <strong className="text-stone-900 font-mono text-sm">₹{b.price}</strong>
                          </span>
                          {isSold ? (
                            <span className="text-[10px] text-rose-700 font-bold truncate max-w-[150px]">
                              {b.soldAt || 'Purchased'}
                            </span>
                          ) : (
                            <span className="text-[10px] text-emerald-700 font-bold">
                              Ready for Retail
                            </span>
                          )}
                        </div>

                        {/* QR Code Status Indicator */}
                        <div className="mt-2.5 flex items-center justify-between text-xs px-1">
                          <span className="text-[11px] text-stone-500 font-medium">
                            {t.qrStatus}:
                          </span>
                          {b.qrGenerated ? (
                            isSold ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-lg border border-rose-200">
                                <Lock className="w-3 h-3 text-rose-600" />
                                {t.qrInactive}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                {t.qrGenerated}
                              </span>
                            )
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-stone-500 bg-stone-100 px-2 py-0.5 rounded-lg">
                              <Radio className="w-3 h-3 text-stone-400" />
                              {t.qrNotGenerated}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="pt-2 border-t border-stone-100 flex items-center gap-2">
                        <button
                          onClick={() => setSelectedBottleForDetails(b)}
                          className="flex-1 py-2 px-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer border border-stone-300"
                          title={t.distributorBottleDetails}
                        >
                          <span>🔍</span>
                          <span>{t.openBottleDetails}</span>
                        </button>

                        {!b.qrGenerated ? (
                          <span className="flex-1 py-2 px-2 bg-stone-100 text-stone-500 font-semibold rounded-xl text-[11px] flex items-center justify-center border border-stone-200 text-center">
                            QR Not Generated
                          </span>
                        ) : (
                          <button
                            onClick={() => setSelectedBottleForQr(b)}
                            className="flex-1 py-2 px-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer"
                            title={t.viewQr}
                          >
                            <QrCode className="w-3.5 h-3.5 text-emerald-700" />
                            <span>{t.viewQr}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 5: MULTI-TIER TRACEABILITY (Section 9: Beekeeper -> Distributor)      */}
        {/* ========================================================================= */}
        {distributorTab === 'traceability' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-emerald-200 shadow-xs space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-100">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-amber-950 font-serif">
                  {t.traceabilityHierarchy}
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  {t.traceChainTitle}
                </p>
              </div>

              {/* Batch Selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-stone-600">{t.selectBatch}:</span>
                <select
                  value={selectedTraceBatchId}
                  onChange={(e) => setSelectedTraceBatchId(e.target.value)}
                  className="text-xs py-1.5 px-3 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-950 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-400"
                >
                  {distributorBatches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.id} - {b.name} ({b.totalHoneyKg} kg)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {activeTraceBatch ? (
              <div className="space-y-6">
                {/* Batch Overview Banner */}
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-800 to-teal-900 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-300">
                        {activeTraceBatch.id}
                      </span>
                      <span className="text-[10px] bg-emerald-700 text-emerald-200 px-2 py-0.5 rounded-full font-bold">
                        {activeTraceBatch.status}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold font-serif text-white mt-0.5">
                      {activeTraceBatch.name}
                    </h3>
                    <p className="text-xs text-emerald-200/90 mt-0.5">
                      {t.honeySupplied}: <strong>{activeTraceBatch.totalHoneyKg} kg</strong> • <strong>{activeTraceBatch.beekeepersCount} {t.roleBeekeeper}</strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-3 py-1 rounded-xl bg-emerald-700/80 border border-emerald-500/40 font-mono text-[11px]">
                      {t.sensorScaleVerified}
                    </span>
                  </div>
                </div>

                {/* 8-Tier Hierarchy Flow (User Requirement 9) */}
                <div className="relative pl-6 sm:pl-8 before:absolute before:left-3 sm:before:left-4 before:top-4 before:bottom-4 before:w-1 before:bg-gradient-to-b before:from-amber-400 before:via-emerald-400 before:to-emerald-700 space-y-6">
                  
                  {/* TIER 1: RURAL BEEKEEPERS */}
                  <div className="relative flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-amber-500 text-stone-950 font-bold flex items-center justify-center text-sm shadow-md ring-4 ring-white absolute -left-6 sm:-left-8">
                      1
                    </div>
                    <div className="flex-1 p-4 bg-amber-50 rounded-2xl border border-amber-200 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                          <span>👨‍🌾</span>
                          <span>{t.traceStepBeekeeper}</span>
                        </span>
                        <span className="text-[11px] font-bold text-amber-800 bg-amber-200/70 px-2 py-0.5 rounded-full">
                          {activeTraceBatch.beekeepersCount} {t.roleBeekeeper}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs">
                        {activeTraceBatch.supplies.map((s, i) => (
                          <div key={i} className="p-2.5 rounded-xl bg-white border border-amber-200">
                            <strong className="text-stone-900 block font-serif">{s.beekeeperName}</strong>
                            <span className="text-stone-500 text-[11px] font-mono">{s.beekeeperId}</span>
                            <span className="text-amber-900 font-bold block mt-1">{s.honeyKg} kg {t.honeySupplied}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* TIER 2: BEEKEEPER HIVE BATCHES */}
                  <div className="relative flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-amber-500 text-stone-950 font-bold flex items-center justify-center text-sm shadow-md ring-4 ring-white absolute -left-6 sm:-left-8">
                      2
                    </div>
                    <div className="flex-1 p-4 bg-amber-50 rounded-2xl border border-amber-200 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                          <span>📦</span>
                          <span>{t.traceStepBeekeeperHiveBatch}</span>
                        </span>
                        <span className="text-[11px] text-stone-500">{t.myHiveBatches}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs">
                        {activeTraceBatch.supplies.map((s, i) => (
                          <div key={i} className="p-2.5 rounded-xl bg-white border border-amber-200 font-mono">
                            <strong className="text-amber-950 block">Batch {s.sourceBatchId}</strong>
                            <span className="text-stone-500 text-[11px]">{s.sourceHiveIds.length} {t.hivesNav}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* TIER 3: INDIVIDUAL HIVES */}
                  <div className="relative flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-amber-500 text-stone-950 font-bold flex items-center justify-center text-sm shadow-md ring-4 ring-white absolute -left-6 sm:-left-8">
                      3
                    </div>
                    <div className="flex-1 p-4 bg-amber-50 rounded-2xl border border-amber-200 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                          <span>🐝</span>
                          <span>{t.traceStepIndividualHives}</span>
                        </span>
                        <span className="text-[11px] text-stone-500">{t.myBeeHives}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {activeTraceBatch.supplies.flatMap((s) => s.sourceHiveIds).map((hId) => (
                          <span
                            key={hId}
                            className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 font-mono font-bold text-xs text-amber-950"
                          >
                            🐝 {hId}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* TIER 4: IOT SENSOR DATA */}
                  <div className="relative flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-sm shadow-md ring-4 ring-white absolute -left-6 sm:-left-8">
                      4
                    </div>
                    <div className="flex-1 p-4 bg-emerald-50 rounded-2xl border border-emerald-200 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                          <Radio className="w-3.5 h-3.5 text-emerald-700 animate-pulse" />
                          <span>{t.traceStepSensorData}</span>
                        </span>
                        <span className="text-[11px] font-bold text-emerald-800 bg-emerald-200/70 px-2 py-0.5 rounded-full">
                          {t.sensorScaleVerified}
                        </span>
                      </div>
                      <p className="text-xs text-stone-700 leading-relaxed">
                        {t.measuredViaIotNotice}
                      </p>
                    </div>
                  </div>

                  {/* TIER 5: SENSOR HONEY HARVEST */}
                  <div className="relative flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-sm shadow-md ring-4 ring-white absolute -left-6 sm:-left-8">
                      5
                    </div>
                    <div className="flex-1 p-4 bg-emerald-50 rounded-2xl border border-emerald-200 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                          <span>🍯</span>
                          <span>{t.traceStepHoneyHarvest}</span>
                        </span>
                        <span className="text-[11px] font-bold text-emerald-800">
                          {t.sensorReadOnlyBadge}
                        </span>
                      </div>
                      <p className="text-xs text-stone-700">
                        {t.readOnlySensorNotice}
                      </p>
                    </div>
                  </div>

                  {/* TIER 6: SUPPLY RECORDS */}
                  <div className="relative flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-teal-600 text-white font-bold flex items-center justify-center text-sm shadow-md ring-4 ring-white absolute -left-6 sm:-left-8">
                      6
                    </div>
                    <div className="flex-1 p-4 bg-teal-50 rounded-2xl border border-teal-200 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-teal-900 flex items-center gap-1.5">
                          <span>📋</span>
                          <span>{t.traceStepSupplyRecord}</span>
                        </span>
                        <span className="text-[11px] font-bold text-teal-800">
                          {activeTraceBatch.supplies.length} {t.previousSupplies}
                        </span>
                      </div>
                      <p className="text-xs text-stone-700">
                        {t.dispatchVerifiedLots}
                      </p>
                    </div>
                  </div>

                  {/* TIER 7: DISTRIBUTOR NODE */}
                  <div className="relative flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-emerald-800 text-white font-bold flex items-center justify-center text-sm shadow-md ring-4 ring-white absolute -left-6 sm:-left-8">
                      7
                    </div>
                    <div className="flex-1 p-4 bg-emerald-100/70 rounded-2xl border-2 border-emerald-300 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-950 flex items-center gap-1.5">
                          <span>🚚</span>
                          <span>{t.traceStepDistributor}</span>
                        </span>
                        <span className="text-[11px] font-bold text-emerald-800 font-mono">
                          {distributorProfile.id}
                        </span>
                      </div>
                      <div className="text-xs text-stone-800 space-y-1">
                        <strong className="block font-serif text-sm">{distributorProfile.name}</strong>
                        <p>{distributorProfile.district}, {distributorProfile.state} • License #{distributorProfile.licenseNumber}</p>
                      </div>
                    </div>
                  </div>

                  {/* TIER 8: DISTRIBUTOR BATCH */}
                  <div className="relative flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-amber-500 text-amber-950 font-bold flex items-center justify-center text-sm shadow-md ring-4 ring-white absolute -left-6 sm:-left-8">
                      8
                    </div>
                    <div className="flex-1 p-4 bg-gradient-to-br from-amber-100 to-amber-50 rounded-2xl border-2 border-amber-400 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-950 flex items-center gap-1.5">
                          <span>🏢</span>
                          <span>{t.traceStepDistributorBatch}</span>
                        </span>
                        <span className="text-xs font-extrabold text-amber-950 font-mono">
                          Batch #{activeTraceBatch.id}
                        </span>
                      </div>
                      <p className="text-sm font-bold font-serif text-amber-950">
                        {activeTraceBatch.name} — Total {activeTraceBatch.totalHoneyKg} kg Verified Honey
                      </p>
                      <p className="text-xs text-stone-600">
                        {t.destinationHub}: {activeTraceBatch.destination}
                      </p>
                    </div>
                  </div>

                </div>
              </div>
            ) : (
              <p className="text-xs text-stone-500">{t.noBatch}</p>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 6: DISTRIBUTOR PROFILE                                               */}
        {/* ========================================================================= */}
        {distributorTab === 'profile' && (
          <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-emerald-200 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center text-3xl shadow-inner shrink-0">
                    🏢
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-emerald-800 uppercase tracking-wide">
                        {t.roleDistributor}
                      </span>
                      <span className="text-[10px] bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-bold">
                        {t.sensorConnected}
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold font-serif text-stone-900 mt-0.5">
                      {distributorProfile.name}
                    </h2>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {distributorProfile.location}, {distributorProfile.district}
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right text-xs">
                  <span className="text-stone-500 block">{t.distributorId}</span>
                  <span className="font-mono font-bold text-base text-emerald-950 block">
                    {distributorProfile.id}
                  </span>
                  <span className="text-stone-400 text-[11px]">
                    {t.licenseNumber}: #{distributorProfile.licenseNumber}
                  </span>
                </div>
              </div>

              {/* Profile Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
                  <span className="text-[10px] uppercase font-bold text-stone-500 block">
                    {t.overview}
                  </span>
                  <ul className="space-y-1.5 text-stone-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{t.sensorTelemetry} ({t.sensorConnected})</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{t.kvicQualityLab} — {t.adulterationFreeCompliance}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{t.regionalHubCoimbatore} (20°C - 24°C)</span>
                    </li>
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
                  <span className="text-[10px] uppercase font-bold text-stone-500 block">
                    {t.overview}
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-center pt-1">
                    <div className="p-2.5 bg-white rounded-xl border border-stone-200">
                      <span className="text-[10px] text-stone-500 block">{t.totalHoneyReceived}</span>
                      <strong className="text-sm font-bold text-emerald-900">{totalHoneyReceived.toFixed(1)} kg</strong>
                    </div>
                    <div className="p-2.5 bg-white rounded-xl border border-stone-200">
                      <span className="text-[10px] text-stone-500 block">{t.activeBatches}</span>
                      <strong className="text-sm font-bold text-emerald-900">{distributorBatches.length}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Compliance & Contact */}
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
                  <div>
                    <strong className="text-emerald-950 font-serif block">
                      {t.complianceNoteTitle}
                    </strong>
                    <span className="text-stone-600 text-[11px]">
                      {t.complianceNoteDesc}
                    </span>
                  </div>
                </div>

                <span className="text-[11px] font-mono text-emerald-800 font-bold bg-white px-3 py-1 rounded-xl border border-emerald-300">
                  {t.sensorConnected}
                </span>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* ========================================================================= */}
      {/* MODAL: BATCH CREATED SUCCESS DIALOG                                       */}
      {/* ========================================================================= */}
      {showBatchSuccessModal && createdBatch && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border-2 border-emerald-400 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150 space-y-5">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 border-2 border-emerald-300 text-emerald-800 flex items-center justify-center text-3xl mx-auto shadow-inner">
                🎉
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-bold text-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t.batchCreatedSuccessDistributor}</span>
              </div>
              <h3 className="text-2xl font-bold text-stone-900 font-serif">
                {createdBatch.name}
              </h3>
              <p className="text-xs text-stone-600">
                {t.batchCreatedSuccessDistributorDesc} <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">#{createdBatch.id}</span>
              </p>
            </div>

            {/* Batch Metrics Grid */}
            <div className="grid grid-cols-3 gap-2.5 p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-center">
              <div>
                <span className="text-[10px] text-stone-500 font-bold uppercase block">{t.honeySupplied}</span>
                <span className="text-lg font-black text-emerald-950 font-serif">{createdBatch.totalHoneyKg} <span className="text-xs">kg</span></span>
              </div>
              <div>
                <span className="text-[10px] text-stone-500 font-bold uppercase block">{t.waste}</span>
                <span className="text-lg font-black text-stone-700 font-serif">{createdBatch.totalWasteKg} <span className="text-xs">kg</span></span>
              </div>
              <div>
                <span className="text-[10px] text-stone-500 font-bold uppercase block">{t.roleBeekeeper}</span>
                <span className="text-lg font-black text-emerald-900 font-serif">{createdBatch.beekeepersCount}</span>
              </div>
            </div>

            {/* Source Dispatches Included */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
                {t.sourceBreakdown} ({createdBatch.supplies.length}):
              </span>
              <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1 text-xs">
                {createdBatch.supplies.map((s, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 flex justify-between items-center"
                  >
                    <div>
                      <strong className="text-stone-900 font-serif">👨‍🌾 {s.beekeeperName}</strong>
                      <span className="text-stone-500 text-[11px] ml-1.5 font-mono">
                        ({s.beekeeperId} • Batch {s.sourceBatchId})
                      </span>
                      <div className="text-[10px] text-stone-500">
                        {s.sourceHiveIds.length} hives: {s.sourceHiveIds.join(', ')} • {s.honeyType}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <strong className="text-emerald-800 font-bold block">{s.honeyKg} kg</strong>
                      <span className="text-[10px] text-stone-500">{s.wasteKg} kg waste</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Destination Hub */}
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs flex items-center justify-between">
              <div>
                <span className="text-[10px] text-amber-800 font-bold uppercase block">{t.destinationHub}</span>
                <strong className="text-stone-900">{createdBatch.destination}</strong>
              </div>
              <span className="px-2.5 py-1 bg-amber-200 text-amber-900 rounded-lg text-[10px] font-bold">
                {t.agmarkCertifiedGradeA}
              </span>
            </div>

            {/* Primary Action: Convert to Bottles */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowBatchSuccessModal(false);
                  handleOpenConvertModal(createdBatch);
                }}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-amber-950 font-black text-sm rounded-2xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95"
              >
                <span className="text-lg">🍾</span>
                <span>{t.convertToBottles}</span>
                <ArrowRight className="w-4 h-4 text-amber-900" />
              </button>
            </div>

            {/* Modal Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowBatchSuccessModal(false);
                  setDistributorTab('batches');
                }}
                className="py-2.5 px-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>📦</span>
                <span>{t.myDistributorBatches}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowBatchSuccessModal(false);
                  handleOpenBatchTrace(createdBatch);
                }}
                className="py-2.5 px-3 bg-white border-2 border-emerald-600 text-emerald-800 hover:bg-emerald-50 font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{t.traceability}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowBatchSuccessModal(false);
                }}
                className="py-2.5 px-3 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs rounded-xl transition-colors cursor-pointer text-center"
              >
                + {t.createDistributorBatch}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: SOURCE TRACEABILITY DIALOG                                         */}
      {/* ========================================================================= */}
      {traceModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border-2 border-emerald-400 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-amber-100 mb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  {t.sourceTraceability}
                </span>
                <h3 className="text-xl font-bold text-amber-950 font-serif">
                  {traceBatch
                    ? `Distributor Batch #${traceBatch.id}`
                    : `Supply Dispatch #${traceSupply?.id}`}
                </h3>
              </div>
              <button
                onClick={() => setTraceModalOpen(false)}
                className="text-stone-400 hover:text-stone-600 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Trace Details */}
            <div className="space-y-4 text-xs">
              {traceSupply && (
                <div className="space-y-3 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-emerald-300 pl-1">
                  <div className="relative flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold ring-4 ring-white z-10 shrink-0">
                      👨‍🌾
                    </div>
                    <div className="flex-1 p-3 bg-amber-50 rounded-2xl border border-amber-200">
                      <span className="text-[10px] text-stone-500 uppercase font-bold block">{t.traceStepBeekeeper}</span>
                      <strong className="text-stone-900 text-sm">{traceSupply.beekeeperName}</strong>
                      <span className="text-stone-500 text-xs block mt-0.5">ID: {traceSupply.beekeeperId} • {traceSupply.location}</span>
                    </div>
                  </div>

                  <div className="relative flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold ring-4 ring-white z-10 shrink-0">
                      📦
                    </div>
                    <div className="flex-1 p-3 bg-amber-50 rounded-2xl border border-amber-200">
                      <span className="text-[10px] text-stone-500 uppercase font-bold block">{t.traceStepBeekeeperHiveBatch}</span>
                      <strong className="text-stone-900 text-sm">Batch {traceSupply.sourceBatchId}</strong>
                      <span className="text-stone-500 text-xs block mt-0.5">Honey Type: {traceSupply.honeyType}</span>
                    </div>
                  </div>

                  <div className="relative flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold ring-4 ring-white z-10 shrink-0">
                      🐝
                    </div>
                    <div className="flex-1 p-3 bg-amber-50 rounded-2xl border border-amber-200">
                      <span className="text-[10px] text-stone-500 uppercase font-bold block">{t.traceStepIndividualHives}</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {traceSupply.sourceHiveIds.map((hId) => (
                          <span key={hId} className="px-2 py-0.5 rounded-md bg-amber-200 text-amber-950 font-mono font-bold text-xs">
                            {hId}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="relative flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold ring-4 ring-white z-10 shrink-0">
                      🍯
                    </div>
                    <div className="flex-1 p-3 bg-emerald-50 rounded-2xl border border-emerald-200">
                      <span className="text-[10px] text-emerald-800 uppercase font-bold block">{t.traceStepHoneyHarvest}</span>
                      <strong className="text-emerald-950 text-sm">{traceSupply.honeySentKg} kg Sent for Supply Chain</strong>
                      <span className="text-stone-500 text-xs block mt-0.5">Comb wax waste recorded: {traceSupply.wasteProducedKg} kg</span>
                    </div>
                  </div>
                </div>
              )}

              {traceBatch && (
                <div className="space-y-3">
                  <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200">
                    <strong className="text-emerald-950 block text-sm font-serif">{traceBatch.name}</strong>
                    <span className="text-xs text-stone-600">{t.honeySupplied}: {traceBatch.totalHoneyKg} kg • {traceBatch.beekeepersCount} {t.roleBeekeeper}</span>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      {t.sourceBreakdown}:
                    </span>
                    {traceBatch.supplies.map((s, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex justify-between items-center text-xs">
                        <div>
                          <strong className="text-stone-900 font-serif">👨‍🌾 {s.beekeeperName}</strong>
                          <span className="text-stone-500 ml-1.5">({s.beekeeperId} • Batch {s.sourceBatchId})</span>
                        </div>
                        <strong className="text-emerald-800 font-bold">{s.honeyKg} kg</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setTraceModalOpen(false)}
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DISTRIBUTOR-ONLY BOTTLE DETAILS MODAL (Requirement 1)                    */}
      {/* ========================================================================= */}
      {selectedBottleForDetails && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border-2 border-emerald-300 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-xl bg-amber-100 text-amber-900 text-lg">🍾</span>
                <div>
                  <h3 className="text-base font-bold text-amber-950 font-serif">
                    {t.distributorBottleDetails}
                  </h3>
                  <p className="text-[11px] text-stone-500">
                    Distributor Operations
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedBottleForDetails(null)}
                className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center text-sm font-bold cursor-pointer"
                title={t.close}
              >
                ✕
              </button>
            </div>

            {/* Required Distributor Bottle Details */}
            <div className="space-y-3 bg-stone-50 p-4 rounded-2xl border border-stone-200 text-xs">
              {/* Bottle ID */}
              <div className="flex items-center justify-between py-1 border-b border-stone-200/70">
                <span className="font-bold text-stone-500 uppercase text-[10px] tracking-wider">
                  {t.bottleId}
                </span>
                <strong className="font-mono text-sm text-stone-900 font-extrabold bg-white px-2.5 py-0.5 rounded-lg border border-stone-300">
                  {selectedBottleForDetails.id}
                </strong>
              </div>

              {/* Distributor Batch ID */}
              <div className="flex items-center justify-between py-1 border-b border-stone-200/70">
                <span className="font-bold text-stone-500 uppercase text-[10px] tracking-wider">
                  {t.distributorBatchLabel}
                </span>
                <strong className="font-mono text-sm text-emerald-900 font-extrabold">
                  {selectedBottleForDetails.distributorBatchId}
                </strong>
              </div>

              {/* Bottle Size */}
              <div className="flex items-center justify-between py-1 border-b border-stone-200/70">
                <span className="font-bold text-stone-500 uppercase text-[10px] tracking-wider">
                  {t.bottleSize}
                </span>
                <strong className="text-stone-800 font-bold">
                  {selectedBottleForDetails.size}
                </strong>
              </div>

              {/* Current Status: AVAILABLE or SOLD */}
              <div className="flex items-center justify-between py-1 border-b border-stone-200/70">
                <span className="font-bold text-stone-500 uppercase text-[10px] tracking-wider">
                  {t.bottleStatus}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1 ${
                    selectedBottleForDetails.status === 'Sold'
                      ? 'bg-rose-100 text-rose-800 border border-rose-300'
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  }`}
                >
                  {selectedBottleForDetails.status === 'Sold'
                    ? `🏷️ ${t.bottleSold}`
                    : `✓ ${t.bottleAvailable}`}
                </span>
              </div>

              {/* QR Status */}
              <div className="flex items-center justify-between py-1">
                <span className="font-bold text-stone-500 uppercase text-[10px] tracking-wider">
                  {t.qrStatus}
                </span>
                <span className="text-xs font-bold">
                  {selectedBottleForDetails.qrGenerated ? (
                    selectedBottleForDetails.status === 'Sold' ? (
                      <span className="text-rose-700 flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5" />
                        {t.qrInactive}
                      </span>
                    ) : (
                      <span className="text-emerald-800 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        {t.qrGenerated}
                      </span>
                    )
                  ) : (
                    <span className="text-stone-500">{t.qrNotGenerated}</span>
                  )}
                </span>
              </div>
            </div>

            {/* Actions: Generate QR button / View QR, Close */}
            <div className="space-y-2 pt-1">
              {!selectedBottleForDetails.qrGenerated ? (
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>QR codes are generated at the Distributor Batch level.</span>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setSelectedBottleForQr(selectedBottleForDetails);
                    setSelectedBottleForDetails(null);
                  }}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <QrCode className="w-4 h-4" />
                  <span>{t.viewQr}</span>
                </button>
              )}

              <button
                onClick={() => setSelectedBottleForDetails(null)}
                className="w-full py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* QR CODE PREVIEW & PRODUCTION EXPORT MODAL (Requirement 2)                 */}
      {/* ========================================================================= */}
      {selectedBottleForQr && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border-2 border-emerald-300 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-xl bg-amber-100 text-amber-900 text-lg">🍾</span>
                <div>
                  <h3 className="text-base font-bold text-amber-950 font-serif">
                    {selectedBottleForQr.id} ({selectedBottleForQr.size})
                  </h3>
                  <p className="text-[11px] text-stone-500">
                    {t.distributorBatchLabel}: <strong className="font-mono text-emerald-900">{selectedBottleForQr.distributorBatchId}</strong>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedBottleForQr(null)}
                className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center text-sm font-bold cursor-pointer"
                title={t.closeQrModal}
              >
                ✕
              </button>
            </div>

            {/* QR Status Alert */}
            {selectedBottleForQr.status === 'Sold' ? (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-2.5 text-xs">
                <Lock className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-bold">{t.qrInactive}</strong>
                  <p className="text-[11px] text-rose-700 mt-0.5">{t.qrInactiveDesc}</p>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-start gap-2.5 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-bold text-emerald-900">{t.qrGenerated}</strong>
                  <p className="text-[11px] text-emerald-700 mt-0.5">{t.scanWithPhonePrompt}</p>
                </div>
              </div>
            )}

            {/* Scannable SVG QR Code Card - Real Public Production Vercel URL */}
            <div className="relative p-4 rounded-2xl bg-gradient-to-b from-stone-50 to-amber-50/50 border border-amber-200 flex flex-col items-center justify-center">
              <div className={`p-3 bg-white rounded-2xl shadow-sm border border-stone-200 ${selectedBottleForQr.status === 'Sold' ? 'opacity-40 grayscale' : ''}`}>
                <QrCodeSvg
                  value={getBottleQrUrl(selectedBottleForQr.id)}
                  size={200}
                />
              </div>

              {selectedBottleForQr.status === 'Sold' && (
                <div className="absolute inset-0 flex items-center justify-center p-4">
                  <span className="px-4 py-2 bg-rose-900/90 text-white rounded-2xl font-black tracking-widest text-xs uppercase shadow-xl border-2 border-rose-300 rotate-[-8deg] flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    {t.bottleSold} / {t.qrInactive}
                  </span>
                </div>
              )}

              <span className="text-[11px] font-mono text-stone-500 font-bold mt-2">
                ID: {selectedBottleForQr.id} • {selectedBottleForQr.size} • ₹{selectedBottleForQr.price}
              </span>
            </div>

            {/* Public Vercel Link Copy Bar */}
            <div className="flex items-center gap-1.5 p-2 rounded-xl bg-stone-100 border border-stone-200 text-xs">
              <input
                type="text"
                readOnly
                value={getBottleQrUrl(selectedBottleForQr.id)}
                className="flex-1 bg-transparent font-mono text-[11px] text-stone-600 outline-none select-all truncate"
              />
              <button
                onClick={() => {
                  const url = getBottleQrUrl(selectedBottleForQr.id);
                  navigator.clipboard?.writeText(url);
                  setCopiedQrLinkId(selectedBottleForQr.id);
                  setTimeout(() => setCopiedQrLinkId(null), 2500);
                }}
                className="px-2.5 py-1 bg-white hover:bg-stone-50 border border-stone-300 rounded-lg text-[11px] font-bold text-stone-700 transition-colors shrink-0 cursor-pointer"
              >
                {copiedQrLinkId === selectedBottleForQr.id ? t.linkCopied : t.copyQrLink}
              </button>
            </div>

            {/* Distributor Close Button (No Customer UI) */}
            <div className="pt-2">
              <button
                onClick={() => setSelectedBottleForQr(null)}
                className="w-full py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-2xl text-xs transition-colors cursor-pointer"
              >
                {t.closeQrModal}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: CONVERT DISTRIBUTOR BATCH TO BOTTLES                               */}
      {/* ========================================================================= */}
      {convertModalOpen && selectedBatchForConvert && (() => {
        const stats = getBatchBottleStats(selectedBatchForConvert);
        const sizeKg = convertBottleSize === '1000ml' ? 1.0 : convertBottleSize === '250ml' ? 0.25 : 0.5;
        const requiredKg = Math.round(convertQuantity * sizeKg * 100) / 100;
        const remainingKg = Math.round((stats.availableKg - requiredKg) * 100) / 100;
        const isOverCapacity = requiredKg > stats.availableKg;
        const maxBottlesPossible = Math.max(0, Math.floor(stats.availableKg / sizeKg));

        return (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border-2 border-amber-400 max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150 space-y-5">
              
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                <div className="flex items-center gap-2.5">
                  <span className="w-10 h-10 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-xl shrink-0">
                    🍾
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-stone-900 font-serif">
                      {t.convertBatchToBottlesTitle}
                    </h3>
                    <p className="text-xs text-stone-500">
                      Batch <span className="font-mono font-bold text-emerald-900">#{selectedBatchForConvert.id}</span> • {selectedBatchForConvert.name}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setConvertModalOpen(false);
                    setConvertedBottlesResult(null);
                  }}
                  className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center text-sm font-bold cursor-pointer transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Batch Honey Capacity & Stats Banner */}
              <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-center">
                <div className="p-2 bg-white rounded-xl border border-stone-200">
                  <span className="text-[10px] uppercase font-bold text-stone-500 block">
                    {t.totalHoneyReceived}
                  </span>
                  <strong className="text-base sm:text-lg font-black text-stone-900 font-serif">
                    {selectedBatchForConvert.totalHoneyKg} <span className="text-xs font-sans">kg</span>
                  </strong>
                </div>

                <div className="p-2 bg-white rounded-xl border border-stone-200">
                  <span className="text-[10px] uppercase font-bold text-stone-500 block">
                    {t.alreadyBottled}
                  </span>
                  <strong className="text-base sm:text-lg font-black text-stone-700 font-serif">
                    {stats.bottledKg} <span className="text-xs font-sans">kg</span>
                  </strong>
                  <span className="text-[10px] text-stone-400 block font-medium">({stats.bottledCount} {t.bottles})</span>
                </div>

                <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-300">
                  <span className="text-[10px] uppercase font-bold text-emerald-800 block">
                    {t.availableHoneyInBatch}
                  </span>
                  <strong className="text-base sm:text-lg font-black text-emerald-950 font-serif">
                    {stats.availableKg} <span className="text-xs font-sans">kg</span>
                  </strong>
                  <span className="text-[10px] text-emerald-700 block font-bold">Available</span>
                </div>
              </div>

              {/* SUCCESS RESULT SCREEN */}
              {convertedBottlesResult ? (
                <div className="space-y-4 py-2 animate-in fade-in zoom-in-95 duration-200">
                  <div className="text-center space-y-2 p-5 rounded-2xl bg-emerald-50 border-2 border-emerald-300">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-800 flex items-center justify-center text-3xl mx-auto shadow-inner">
                      🎉
                    </div>
                    <h4 className="text-xl font-bold text-emerald-950 font-serif">
                      {convertedBottlesResult.length} {t.bottles} Created Successfully!
                    </h4>
                    <p className="text-xs text-stone-600 max-w-md mx-auto">
                      Assigned unique sequential IDs ({convertedBottlesResult[0]?.id} - {convertedBottlesResult[convertedBottlesResult.length - 1]?.id}), linked to Batch <strong className="font-mono text-emerald-900">#{selectedBatchForConvert.id}</strong>, with status <span className="font-bold text-emerald-700">AVAILABLE</span>. QR codes are not yet generated — generate QR codes for this batch anytime in the dedicated <strong>Generate QR</strong> section.
                    </p>
                  </div>

                  {/* Created Bottles List */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block">
                      Generated Bottles ({convertedBottlesResult.length}):
                    </span>
                    <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                      {convertedBottlesResult.map((b) => (
                        <div
                          key={b.id}
                          className="p-3 bg-white rounded-xl border border-stone-200 flex items-center justify-between shadow-2xs"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="text-xl">🍾</span>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <strong className="font-mono text-sm font-extrabold text-amber-950">
                                  {b.id}
                                </strong>
                                <span className="text-xs font-bold text-stone-500">
                                  ({b.size})
                                </span>
                              </div>
                              <span className="text-[11px] text-stone-400">
                                Batch: <strong className="font-mono text-stone-600">{b.distributorBatchId}</strong> • ₹{b.price}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
                              ✓ {b.status}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-stone-100 text-stone-600 border border-stone-300">
                              QR Pending
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Post-Conversion Actions */}
                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setConvertModalOpen(false);
                        setBottleBatchFilter(selectedBatchForConvert.id);
                        setDistributorTab('bottles');
                      }}
                      className="py-3 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>🍾</span>
                      <span>View in Bottle Management</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setConvertedBottlesResult(null);
                        const freshStats = getBatchBottleStats(selectedBatchForConvert);
                        const maxPossible = Math.floor(freshStats.availableKg / sizeKg);
                        setConvertQuantity(maxPossible > 0 ? Math.min(10, maxPossible) : 1);
                      }}
                      className="py-3 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs rounded-xl transition-colors cursor-pointer text-center"
                    >
                      + Convert More Bottles
                    </button>
                  </div>
                </div>
              ) : (
                /* CONVERSION CONFIGURATION FORM */
                <div className="space-y-4">
                  {/* Select Batch Dropdown (if multiple batches exist) */}
                  {distributorBatches.length > 1 && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-stone-700 block">
                        {t.distributorBatchLabel}:
                      </label>
                      <select
                        value={selectedBatchForConvert.id}
                        onChange={(e) => {
                          const found = distributorBatches.find((b) => b.id === e.target.value);
                          if (found) {
                            setSelectedBatchForConvert(found);
                            const foundStats = getBatchBottleStats(found);
                            const maxPossible = Math.floor(foundStats.availableKg / sizeKg);
                            setConvertQuantity(maxPossible > 0 ? Math.min(10, maxPossible) : 1);
                            setConvertError('');
                          }
                        }}
                        className="w-full text-xs py-2 px-3 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 font-medium focus:outline-none focus:ring-2 focus:ring-amber-400"
                      >
                        {distributorBatches.map((b) => {
                          const st = getBatchBottleStats(b);
                          return (
                            <option key={b.id} value={b.id}>
                              {b.id} - {b.name} ({st.availableKg} kg honey available)
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  )}

                  {/* Step 1: Select Bottle Size */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-amber-700" />
                      <span>{t.selectBottleSize}:</span>
                    </label>

                    <div className="grid grid-cols-3 gap-2.5">
                      {[
                        { size: '250ml' as const, label: '250 ml', kg: '0.25 kg', price: '₹200', desc: 'Compact Jar' },
                        { size: '500ml' as const, label: '500 ml', kg: '0.50 kg', price: '₹350', desc: 'Standard Bottle' },
                        { size: '1000ml' as const, label: '1000 ml', kg: '1.00 kg', price: '₹680', desc: 'Family Pack' }
                      ].map((opt) => {
                        const isSelected = convertBottleSize === opt.size;
                        return (
                          <div
                            key={opt.size}
                            onClick={() => {
                              setConvertBottleSize(opt.size);
                              const optKg = opt.size === '1000ml' ? 1.0 : opt.size === '250ml' ? 0.25 : 0.5;
                              const maxPossible = Math.floor(stats.availableKg / optKg);
                              setConvertQuantity(maxPossible > 0 ? maxPossible : 1);
                            }}
                            className={`p-3 rounded-2xl border-2 transition-all cursor-pointer text-center relative ${
                              isSelected
                                ? 'border-amber-500 bg-amber-50/80 shadow-xs'
                                : 'border-stone-200 hover:border-stone-300 bg-white'
                            }`}
                          >
                            {isSelected && (
                              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-600 animate-pulse" />
                            )}
                            <span className="text-xl block mb-1">🍾</span>
                            <strong className="text-sm font-bold text-stone-900 block font-serif">
                              {opt.label}
                            </strong>
                            <span className="text-[11px] font-mono font-bold text-amber-800 block">
                              {opt.kg}
                            </span>
                            <span className="text-[10px] text-stone-500 block mt-0.5">
                              {opt.price} • {opt.desc}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 2: Enter Quantity */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                        <Scale className="w-3.5 h-3.5 text-amber-700" />
                        <span>{t.bottleQuantity}:</span>
                      </label>
                      <span className="text-[11px] text-stone-500">
                        Max capacity for {convertBottleSize}: <strong className="font-mono text-emerald-900">{maxBottlesPossible}</strong> bottles
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConvertQuantity(Math.max(1, convertQuantity - 1))}
                        className="w-10 h-10 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-lg flex items-center justify-center cursor-pointer transition-colors"
                      >
                        -
                      </button>

                      <input
                        type="number"
                        min="1"
                        max={maxBottlesPossible > 0 ? maxBottlesPossible : 1}
                        value={convertQuantity}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          if (isNaN(val)) {
                            setConvertQuantity(0);
                          } else if (maxBottlesPossible > 0 && val > maxBottlesPossible) {
                            setConvertQuantity(maxBottlesPossible);
                          } else {
                            setConvertQuantity(val);
                          }
                        }}
                        className="flex-1 text-center py-2.5 px-3 rounded-xl border-2 border-stone-300 font-serif font-extrabold text-lg text-stone-900 focus:outline-none focus:border-amber-500"
                        placeholder="Quantity"
                      />

                      <button
                        type="button"
                        disabled={maxBottlesPossible > 0 && convertQuantity >= maxBottlesPossible}
                        onClick={() => setConvertQuantity(Math.min(maxBottlesPossible, convertQuantity + 1))}
                        className="w-10 h-10 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-lg flex items-center justify-center cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        +
                      </button>
                    </div>

                    {/* Quick presets */}
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[10px] text-stone-400 font-bold uppercase">Presets:</span>
                      {[1, 5, 10, 20].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setConvertQuantity(preset)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                            convertQuantity === preset
                              ? 'bg-amber-100 border-amber-400 text-amber-900'
                              : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                      {maxBottlesPossible > 0 && (
                        <button
                          type="button"
                          onClick={() => setConvertQuantity(maxBottlesPossible)}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold border bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100 transition-colors cursor-pointer ml-auto"
                        >
                          Max ({maxBottlesPossible})
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Step 3: Honey Quantity Validation Card */}
                  <div
                    className={`p-3.5 rounded-2xl border-2 transition-all text-xs space-y-2 ${
                      isOverCapacity
                        ? 'bg-rose-50 border-rose-300 text-rose-950'
                        : 'bg-amber-50/70 border-amber-200 text-stone-800'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="flex items-center gap-1.5">
                        <Scale className={`w-4 h-4 ${isOverCapacity ? 'text-rose-600' : 'text-amber-700'}`} />
                        <span>Honey Volume Calculation:</span>
                      </span>
                      <span className="font-mono text-xs">
                        {convertQuantity} bottles × {sizeKg} kg = <strong className="text-sm font-extrabold">{requiredKg} kg</strong>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-stone-200/60">
                      <div>
                        <span className="text-stone-500 block">{t.availableHoneyInBatch}:</span>
                        <strong className="font-mono font-bold text-stone-900">{stats.availableKg} kg</strong>
                      </div>
                      <div>
                        <span className="text-stone-500 block">Remaining After Bottling:</span>
                        <strong className={`font-mono font-bold ${isOverCapacity ? 'text-rose-600' : 'text-emerald-800'}`}>
                          {remainingKg} kg
                        </strong>
                      </div>
                    </div>

                    {isOverCapacity && (
                      <div className="flex items-center gap-1.5 text-rose-700 font-bold pt-1">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{t.exceedsAvailableHoney} (Available: {stats.availableKg} kg, Required: {requiredKg} kg)</span>
                      </div>
                    )}
                  </div>

                  {/* Error display */}
                  {convertError && (
                    <div className="p-3 rounded-xl bg-rose-100 border border-rose-300 text-rose-900 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-700" />
                      <span>{convertError}</span>
                    </div>
                  )}

                  {/* Submit Action */}
                  <div className="pt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConvertModalOpen(false)}
                      className="flex-1 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-2xl text-xs transition-colors cursor-pointer"
                    >
                      {t.cancel}
                    </button>

                    <button
                      type="button"
                      disabled={isConverting || isOverCapacity || convertQuantity <= 0 || stats.availableKg <= 0}
                      onClick={handleConvertBatchToBottles}
                      className="flex-[2] py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-amber-950 font-extrabold rounded-2xl text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                    >
                      {isConverting ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin text-amber-950" />
                          <span>Generating Bottles in Supabase...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-amber-950" />
                          <span>{t.createBottlesAction} ({convertQuantity})</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* ========================================================================= */}
      {/* BATCH QR PREVIEW & PRINT MODAL                                            */}
      {/* ========================================================================= */}
      {selectedBatchForQrModal && (() => {
        const batchBottles = bottles.filter(
          (b) =>
            b.distributorBatchId === selectedBatchForQrModal.id ||
            b.distributorBatchId.replace('DB', 'D') === selectedBatchForQrModal.id.replace('DB', 'D')
        );
        const qrGeneratedCount = batchBottles.filter((b) => b.qrGenerated).length;
        const bottleSize = batchBottles[0]?.size || '500 ml';

        return (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
            {/* Embedded Print CSS */}
            <style>{`
              @media print {
                body * {
                  visibility: hidden !important;
                }
                #batch-qr-print-container, #batch-qr-print-container * {
                  visibility: visible !important;
                }
                #batch-qr-print-container {
                  position: absolute !important;
                  left: 0 !important;
                  top: 0 !important;
                  width: 100% !important;
                  margin: 0 !important;
                  padding: 8mm !important;
                  background: white !important;
                  box-shadow: none !important;
                  border: none !important;
                  display: block !important;
                }
                .no-print {
                  display: none !important;
                }
                .qr-card-print {
                  break-inside: avoid !important;
                  page-break-inside: avoid !important;
                  border: 1.5px solid #1c1917 !important;
                  background: white !important;
                  color: black !important;
                }
              }
            `}</style>

            <div
              id="batch-qr-print-container"
              className="bg-white rounded-3xl max-w-5xl w-full p-5 sm:p-7 shadow-2xl border-2 border-emerald-300 max-h-[92vh] overflow-y-auto space-y-5 animate-in fade-in zoom-in-95 duration-150"
            >
              {/* Header (Action buttons hidden on print) */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-2xl shadow-inner shrink-0">
                    🏷️
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                        Batch #{selectedBatchForQrModal.id}
                      </span>
                      <span className="text-xs text-stone-500 font-bold">
                        • {selectedBatchForQrModal.name}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold font-serif text-amber-950 mt-0.5">
                      Batch QR Code Labels ({batchBottles.length} Bottles)
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2 no-print self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                  >
                    <span>🖨️</span>
                    <span>Print QR Codes</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedBatchForQrModal(null)}
                    className="w-9 h-9 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-sm flex items-center justify-center transition-colors cursor-pointer"
                    title="Close"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Batch Metadata Banner */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-center text-xs">
                <div className="p-2 rounded-xl bg-white border border-stone-200">
                  <span className="text-[10px] uppercase font-bold text-stone-500 block">Distributor Batch</span>
                  <strong className="text-sm font-mono font-extrabold text-emerald-950">{selectedBatchForQrModal.id}</strong>
                </div>
                <div className="p-2 rounded-xl bg-white border border-stone-200">
                  <span className="text-[10px] uppercase font-bold text-stone-500 block">Total Bottles</span>
                  <strong className="text-sm font-extrabold text-stone-900">{batchBottles.length} bottles</strong>
                </div>
                <div className="p-2 rounded-xl bg-white border border-stone-200">
                  <span className="text-[10px] uppercase font-bold text-stone-500 block">Bottle Size</span>
                  <strong className="text-sm font-extrabold text-amber-950">{bottleSize}</strong>
                </div>
                <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-300">
                  <span className="text-[10px] uppercase font-bold text-emerald-800 block">QR Status</span>
                  <strong className="text-sm font-extrabold text-emerald-900">
                    Generated ({qrGeneratedCount}/{batchBottles.length})
                  </strong>
                </div>
              </div>

              {/* Printable Grid of All Bottle QR Codes */}
              <div>
                <div className="flex items-center justify-between pb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-600">
                    Printable Bottle QR Labels:
                  </span>
                  <span className="text-[11px] text-stone-500 font-medium no-print">
                    Print formatted for standard label sheets (3-4 columns)
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                  {batchBottles.map((b) => {
                    const qrUrl = getBottleQrUrl(b.id);
                    return (
                      <div
                        key={b.id}
                        className="qr-card-print p-3.5 rounded-2xl bg-white border-2 border-stone-300 flex flex-col items-center justify-between text-center space-y-2.5 shadow-2xs"
                      >
                        {/* Label Brand Header */}
                        <div className="w-full flex items-center justify-between text-[10px] border-b border-stone-200 pb-1 font-bold text-stone-600">
                          <span className="flex items-center gap-1">
                            <span>🍯</span>
                            <span>HONEY MISSION</span>
                          </span>
                          <span className="font-mono text-emerald-800">{b.distributorBatchId}</span>
                        </div>

                        {/* Scannable QR Code SVG */}
                        <div className="p-2 bg-white rounded-xl border border-stone-200 shadow-2xs">
                          <QrCodeSvg value={qrUrl} size={130} />
                        </div>

                        {/* Bottle Details */}
                        <div className="w-full space-y-0.5">
                          <strong className="font-mono text-base font-black text-stone-900 block leading-tight">
                            {b.id}
                          </strong>
                          <div className="flex items-center justify-center gap-1.5 text-[11px] text-stone-600 font-semibold">
                            <span>{b.size}</span>
                            <span>•</span>
                            <span className="font-mono font-bold text-amber-900">₹{b.price}</span>
                          </div>
                          <span className="text-[9px] text-stone-400 block tracking-tight">
                            Scan to verify purity & origin
                          </span>
                        </div>

                        {/* Status Tag */}
                        <span
                          className={`w-full py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider ${
                            b.status === 'Sold'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {b.status === 'Sold' ? 'SOLD' : 'AVAILABLE'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Modal Footer (Hidden on print) */}
              <div className="pt-3 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-2.5 no-print">
                <span className="text-xs text-stone-500">
                  Each label connects to that bottle's individual traceability & purchase ledger.
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedBatchForQrModal(null)}
                    className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition-colors cursor-pointer"
                  >
                    Close Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>🖨️</span>
                    <span>Print All {batchBottles.length} QR Labels</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
