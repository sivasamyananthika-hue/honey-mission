import React, { useState, useMemo, useEffect } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { HoneySupplyRecord, DistributorBatch, DistributorTab } from '../../types';
import { HoneycombBg } from '../common/HoneycombBg';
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
  ExternalLink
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
    submitSupplyToSupplyChain
  } = useAppState();
  const { t } = useLanguage();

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
            {/* 4 Key Metric Cards (Section 8: ZERO Bottling) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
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
            </div>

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
              {distributorBatches.map((batch) => (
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

                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-300">
                        ✓ {batch.status}
                      </span>
                      <button
                        onClick={() => handleOpenBatchTrace(batch)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{t.traceability}</span>
                      </button>
                    </div>
                  </div>

                  {/* 3 High-Level Metric Pills */}
                  <div className="grid grid-cols-3 gap-3 text-center text-xs">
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
                  </div>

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
              ))}
            </div>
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

            {/* Modal Actions */}
            <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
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
    </div>
  );
};
