import React, { useState, useMemo } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { AdminTab, Bottle, HoneyPurityTest, BeekeeperProfile, BeeBoxRequest, DistributorBatch } from '../../types';
import { HoneycombBg } from '../common/HoneycombBg';
import {
  LayoutDashboard,
  Users,
  Layers,
  Package,
  Truck,
  Award,
  CheckCircle,
  XCircle,
  Search,
  Filter,
  RefreshCw,
  Shield,
  MapPin,
  Calendar,
  FileText,
  ChevronRight,
  Download,
  Box,
  Sparkles,
  Building2,
  Scale,
  Link as LinkIcon,
  HelpCircle,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const {
    adminTab,
    setAdminTab,
    beekeepers,
    hives,
    batches,
    supplies,
    distributorBatches,
    distributorProfile,
    bottles,
    boxRequests,
    labTests,
    refreshBottles
  } = useAppState();

  const { t } = useLanguage();

  // Filter and Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [selectedCluster, setSelectedCluster] = useState<string>('all');
  const [selectedLabStatus, setSelectedLabStatus] = useState<string>('all');
  const [selectedBottleStatus, setSelectedBottleStatus] = useState<string>('all');

  // Available unique filter values
  const uniqueDistricts = useMemo(() => {
    const set = new Set<string>();
    beekeepers.forEach((b) => b.district && set.add(b.district));
    return Array.from(set);
  }, [beekeepers]);

  const uniqueClusters = useMemo(() => {
    const set = new Set<string>();
    beekeepers.forEach((b) => b.cluster && set.add(b.cluster));
    batches.forEach((b) => b.cluster && set.add(b.cluster));
    distributorBatches.forEach((d) => d.cluster && set.add(d.cluster));
    return Array.from(set).filter(Boolean);
  }, [beekeepers, batches, distributorBatches]);

  // Total Metrics Calculations across all districts
  const totalBeekeepersCount = beekeepers.length;
  const totalHivesCount = hives.length;
  const totalBeeBoxesCount = boxRequests.reduce((sum, r) => sum + r.boxesCount, 0) + hives.length;
  const totalHarvestedKg = batches.reduce((sum, b) => sum + (b.sensorTotalHoneyKg || 0), 0);
  const totalSuppliedKg = supplies.reduce((sum, s) => sum + s.honeySentKg, 0);
  const totalDistributorBatchesCount = distributorBatches.length;
  const totalBottlesCount = bottles.length;
  const availableBottlesCount = bottles.filter((b) => b.status === 'Available').length;
  const soldBottlesCount = bottles.filter((b) => b.status === 'Sold').length;

  const totalLabTestsCount = labTests.length;
  const passLabTestsCount = labTests.filter((lt: HoneyPurityTest) => lt.overallStatus === 'PASS').length;
  const failLabTestsCount = labTests.filter((lt: HoneyPurityTest) => lt.overallStatus === 'FAIL').length;
  const totalSubsidiesCount = boxRequests.length;

  // Filtered Datasets based on live filters & search query
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredBeekeepers = useMemo(() => {
    return beekeepers.filter((b) => {
      const matchDistrict = selectedDistrict === 'all' || b.district === selectedDistrict;
      const matchCluster = selectedCluster === 'all' || b.cluster === selectedCluster;
      const matchSearch =
        !normalizedQuery ||
        b.id.toLowerCase().includes(normalizedQuery) ||
        b.name.toLowerCase().includes(normalizedQuery) ||
        b.location.toLowerCase().includes(normalizedQuery);
      return matchDistrict && matchCluster && matchSearch;
    });
  }, [beekeepers, selectedDistrict, selectedCluster, normalizedQuery]);

  const filteredHives = useMemo(() => {
    return hives.filter((h) => {
      const matchSearch =
        !normalizedQuery ||
        h.id.toLowerCase().includes(normalizedQuery) ||
        h.hiveNumber.toLowerCase().includes(normalizedQuery) ||
        h.location.toLowerCase().includes(normalizedQuery) ||
        (h.batchId && h.batchId.toLowerCase().includes(normalizedQuery));
      return matchSearch;
    });
  }, [hives, normalizedQuery]);

  const filteredBatches = useMemo(() => {
    return batches.filter((b) => {
      const matchCluster = selectedCluster === 'all' || b.cluster === selectedCluster;
      const matchSearch =
        !normalizedQuery ||
        b.id.toLowerCase().includes(normalizedQuery) ||
        b.name.toLowerCase().includes(normalizedQuery) ||
        b.location.toLowerCase().includes(normalizedQuery);
      return matchCluster && matchSearch;
    });
  }, [batches, selectedCluster, normalizedQuery]);

  const filteredSupplies = useMemo(() => {
    return supplies.filter((s) => {
      const matchDistrict = selectedDistrict === 'all' || s.district === selectedDistrict;
      const matchCluster = selectedCluster === 'all' || s.cluster === selectedCluster;
      const matchSearch =
        !normalizedQuery ||
        s.id.toLowerCase().includes(normalizedQuery) ||
        s.beekeeperName.toLowerCase().includes(normalizedQuery) ||
        s.beekeeperId.toLowerCase().includes(normalizedQuery) ||
        s.sourceBatchId.toLowerCase().includes(normalizedQuery) ||
        (s.distributorBatchId && s.distributorBatchId.toLowerCase().includes(normalizedQuery));
      return matchDistrict && matchCluster && matchSearch;
    });
  }, [supplies, selectedDistrict, selectedCluster, normalizedQuery]);

  const filteredDistributorBatches = useMemo(() => {
    return distributorBatches.filter((d) => {
      const matchCluster = selectedCluster === 'all' || d.cluster === selectedCluster;
      const matchSearch =
        !normalizedQuery ||
        d.id.toLowerCase().includes(normalizedQuery) ||
        d.name.toLowerCase().includes(normalizedQuery) ||
        d.distributorName.toLowerCase().includes(normalizedQuery);
      return matchCluster && matchSearch;
    });
  }, [distributorBatches, selectedCluster, normalizedQuery]);

  const filteredBottles = useMemo(() => {
    return bottles.filter((b) => {
      const matchStatus = selectedBottleStatus === 'all' || b.status === selectedBottleStatus;
      const matchSearch =
        !normalizedQuery ||
        b.id.toLowerCase().includes(normalizedQuery) ||
        b.distributorBatchId.toLowerCase().includes(normalizedQuery) ||
        (b.beekeeperId && b.beekeeperId.toLowerCase().includes(normalizedQuery));
      return matchStatus && matchSearch;
    });
  }, [bottles, selectedBottleStatus, normalizedQuery]);

  const filteredLabTests = useMemo(() => {
    return labTests.filter((t: HoneyPurityTest) => {
      const matchStatus = selectedLabStatus === 'all' || t.overallStatus === selectedLabStatus;
      const matchSearch =
        !normalizedQuery ||
        t.id.toLowerCase().includes(normalizedQuery) ||
        t.sampleId.toLowerCase().includes(normalizedQuery) ||
        t.batchId.toLowerCase().includes(normalizedQuery) ||
        t.testedBy.toLowerCase().includes(normalizedQuery);
      return matchStatus && matchSearch;
    });
  }, [labTests, selectedLabStatus, normalizedQuery]);

  const filteredSubsidies = useMemo(() => {
    return boxRequests.filter((r) => {
      const matchDistrict = selectedDistrict === 'all' || r.district === selectedDistrict;
      const matchCluster = selectedCluster === 'all' || r.cluster === selectedCluster;
      const matchSearch =
        !normalizedQuery ||
        r.id.toLowerCase().includes(normalizedQuery) ||
        r.beekeeperName.toLowerCase().includes(normalizedQuery) ||
        r.beekeeperId.toLowerCase().includes(normalizedQuery) ||
        r.farmLocation.toLowerCase().includes(normalizedQuery);
      return matchDistrict && matchCluster && matchSearch;
    });
  }, [boxRequests, selectedDistrict, selectedCluster, normalizedQuery]);

  // Tab definitions
  const tabs: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'National Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'beekeepers', label: 'Beekeepers', icon: <Users className="w-4 h-4" />, badge: beekeepers.length },
    { id: 'hives', label: 'Hives', icon: <Layers className="w-4 h-4" />, badge: hives.length },
    { id: 'batches', label: 'Harvest Batches', icon: <Package className="w-4 h-4" />, badge: batches.length },
    { id: 'supplies', label: 'Supplies', icon: <Truck className="w-4 h-4" />, badge: supplies.length },
    { id: 'distributors', label: 'Distributors', icon: <Building2 className="w-4 h-4" />, badge: distributorBatches.length },
    { id: 'bottles', label: 'Bottles', icon: <Box className="w-4 h-4" />, badge: bottles.length },
    { id: 'quality', label: 'Lab Tests', icon: <Award className="w-4 h-4" />, badge: labTests.length },
    { id: 'subsidies', label: 'Subsidies', icon: <FileText className="w-4 h-4" />, badge: boxRequests.length },
    { id: 'traceability', label: 'Traceability', icon: <LinkIcon className="w-4 h-4" /> },
  ];

  return (
    <div className="relative min-h-screen bg-[#FDFCF7] pb-24">
      <HoneycombBg />

      {/* ADMIN TOP BANNER */}
      <div className="bg-slate-900 text-white px-4 sm:px-6 py-4 border-b border-slate-800 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-400 flex items-center justify-center text-2xl shadow-inner shrink-0">
              🛡️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-extrabold tracking-widest text-amber-400">
                  National Administrator • Central Directorate
                </span>
                <span className="text-[10px] bg-blue-600/30 text-blue-300 border border-blue-500/40 px-2.5 py-0.5 rounded-full font-bold">
                  All Districts & Clusters
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold font-serif text-white tracking-tight">
                Honey Mission Platform Administration
              </h1>
              <p className="text-xs text-slate-300">
                Connected account: <span className="font-mono font-bold text-amber-300">admin@honeymission.demo</span> • Full System Audit & Traceability Scope
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => refreshBottles()}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
              <span>Sync All Nodes</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">

        {/* ADMIN TAB NAVIGATION BAR */}
        <div className="flex border-b border-stone-200 gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none">
          {tabs.map((tItem) => {
            const isActive = adminTab === tItem.id;
            return (
              <button
                key={tItem.id}
                onClick={() => setAdminTab(tItem.id)}
                className={`py-2.5 px-3.5 font-bold text-xs sm:text-sm rounded-2xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                }`}
              >
                {tItem.icon}
                <span>{tItem.label}</span>
                {tItem.badge !== undefined && (
                  <span
                    className={`ml-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isActive ? 'bg-amber-400 text-slate-950' : 'bg-stone-200 text-stone-700'
                    }`}
                  >
                    {tItem.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* SEARCH & LIVE FILTERS BAR */}
        <div className="bg-white rounded-3xl p-4 border-2 border-stone-200 shadow-xs space-y-3">
          <div className="flex flex-col md:flex-row items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Beekeeper ID (e.g. BK-001), Batch ID (e.g. B001, D001), Bottle ID (e.g. B007), or Sample ID..."
                className="w-full pl-10 pr-4 py-2.5 bg-stone-50 border border-stone-300 rounded-2xl text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-amber-500 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Quick Filters Group */}
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {/* District Filter */}
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="all">All Districts ({uniqueDistricts.length})</option>
                {uniqueDistricts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              {/* Cluster Filter */}
              <select
                value={selectedCluster}
                onChange={(e) => setSelectedCluster(e.target.value)}
                className="px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="all">All Clusters ({uniqueClusters.length})</option>
                {uniqueClusters.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              {/* Lab Status Filter */}
              <select
                value={selectedLabStatus}
                onChange={(e) => setSelectedLabStatus(e.target.value)}
                className="px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="all">All Lab Status</option>
                <option value="PASS">PASS Tests</option>
                <option value="FAIL">FAIL Tests</option>
              </select>

              {/* Bottle Status Filter */}
              <select
                value={selectedBottleStatus}
                onChange={(e) => setSelectedBottleStatus(e.target.value)}
                className="px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="all">All Bottle Status</option>
                <option value="Available">Available</option>
                <option value="Sold">Sold</option>
              </select>

              {(searchQuery ||
                selectedDistrict !== 'all' ||
                selectedCluster !== 'all' ||
                selectedLabStatus !== 'all' ||
                selectedBottleStatus !== 'all') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedDistrict('all');
                    setSelectedCluster('all');
                    setSelectedLabStatus('all');
                    setSelectedBottleStatus('all');
                  }}
                  className="px-3 py-2 rounded-xl text-xs font-bold text-rose-700 hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        </div>

        {/* TAB 1: OVERVIEW WITH ALL 13 KEY METRICS */}
        {adminTab === 'overview' && (
          <div className="space-y-6">
            {/* 13 NATIONAL OVERVIEW KPI CARDS */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base sm:text-lg font-bold text-slate-950 font-serif">
                  National Key Performance Indicators (All India)
                </h2>
                <span className="text-xs text-stone-500">13 Audited Metric Points</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                {/* 1. Total Beekeepers */}
                <div
                  onClick={() => setAdminTab('beekeepers')}
                  className="p-4 rounded-2xl bg-white border-2 border-stone-200 hover:border-amber-400 transition-all cursor-pointer shadow-xs"
                >
                  <span className="text-xl block mb-1">👨‍🌾</span>
                  <span className="text-[11px] uppercase font-bold text-stone-500 block">Total Beekeepers</span>
                  <strong className="text-2xl font-black text-slate-900 font-serif block mt-0.5">
                    {totalBeekeepersCount}
                  </strong>
                  <span className="text-[10px] text-emerald-700 font-semibold mt-1 block">
                    Across 5 Districts
                  </span>
                </div>

                {/* 2. Total Hives */}
                <div
                  onClick={() => setAdminTab('hives')}
                  className="p-4 rounded-2xl bg-white border-2 border-stone-200 hover:border-amber-400 transition-all cursor-pointer shadow-xs"
                >
                  <span className="text-xl block mb-1">🐝</span>
                  <span className="text-[11px] uppercase font-bold text-stone-500 block">Total Hives</span>
                  <strong className="text-2xl font-black text-slate-900 font-serif block mt-0.5">
                    {totalHivesCount}
                  </strong>
                  <span className="text-[10px] text-emerald-700 font-semibold mt-1 block">
                    Telemetry Connected
                  </span>
                </div>

                {/* 3. Total Bee Boxes */}
                <div
                  onClick={() => setAdminTab('subsidies')}
                  className="p-4 rounded-2xl bg-white border-2 border-stone-200 hover:border-amber-400 transition-all cursor-pointer shadow-xs"
                >
                  <span className="text-xl block mb-1">📦</span>
                  <span className="text-[11px] uppercase font-bold text-stone-500 block">Total Bee Boxes</span>
                  <strong className="text-2xl font-black text-slate-900 font-serif block mt-0.5">
                    {totalBeeBoxesCount}
                  </strong>
                  <span className="text-[10px] text-amber-700 font-semibold mt-1 block">
                    Active + Subsidized
                  </span>
                </div>

                {/* 4. Honey Harvested */}
                <div
                  onClick={() => setAdminTab('batches')}
                  className="p-4 rounded-2xl bg-white border-2 border-stone-200 hover:border-amber-400 transition-all cursor-pointer shadow-xs"
                >
                  <span className="text-xl block mb-1">🍯</span>
                  <span className="text-[11px] uppercase font-bold text-stone-500 block">Honey Harvested</span>
                  <strong className="text-2xl font-black text-amber-950 font-serif block mt-0.5">
                    {totalHarvestedKg.toFixed(1)} <span className="text-xs font-sans font-bold">kg</span>
                  </strong>
                  <span className="text-[10px] text-emerald-700 font-semibold mt-1 block">
                    Sensor Validated
                  </span>
                </div>

                {/* 5. Honey Supplied */}
                <div
                  onClick={() => setAdminTab('supplies')}
                  className="p-4 rounded-2xl bg-white border-2 border-stone-200 hover:border-amber-400 transition-all cursor-pointer shadow-xs"
                >
                  <span className="text-xl block mb-1">🚚</span>
                  <span className="text-[11px] uppercase font-bold text-stone-500 block">Honey Supplied</span>
                  <strong className="text-2xl font-black text-slate-900 font-serif block mt-0.5">
                    {totalSuppliedKg.toFixed(1)} <span className="text-xs font-sans font-bold">kg</span>
                  </strong>
                  <span className="text-[10px] text-blue-700 font-semibold mt-1 block">
                    Delivered to Hubs
                  </span>
                </div>

                {/* 6. Distributor Batches */}
                <div
                  onClick={() => setAdminTab('distributors')}
                  className="p-4 rounded-2xl bg-white border-2 border-stone-200 hover:border-amber-400 transition-all cursor-pointer shadow-xs"
                >
                  <span className="text-xl block mb-1">🏭</span>
                  <span className="text-[11px] uppercase font-bold text-stone-500 block">Distributor Batches</span>
                  <strong className="text-2xl font-black text-slate-900 font-serif block mt-0.5">
                    {totalDistributorBatchesCount}
                  </strong>
                  <span className="text-[10px] text-stone-500 font-semibold mt-1 block">
                    Aggregated Lots
                  </span>
                </div>

                {/* 7. Total Bottles */}
                <div
                  onClick={() => setAdminTab('bottles')}
                  className="p-4 rounded-2xl bg-white border-2 border-stone-200 hover:border-amber-400 transition-all cursor-pointer shadow-xs"
                >
                  <span className="text-xl block mb-1">🍾</span>
                  <span className="text-[11px] uppercase font-bold text-stone-500 block">Total Bottles</span>
                  <strong className="text-2xl font-black text-slate-900 font-serif block mt-0.5">
                    {totalBottlesCount}
                  </strong>
                  <span className="text-[10px] text-stone-500 font-semibold mt-1 block">
                    Packaged Units
                  </span>
                </div>

                {/* 8. Available Bottles */}
                <div
                  onClick={() => {
                    setSelectedBottleStatus('Available');
                    setAdminTab('bottles');
                  }}
                  className="p-4 rounded-2xl bg-emerald-50/60 border-2 border-emerald-200 hover:border-emerald-400 transition-all cursor-pointer shadow-xs"
                >
                  <span className="text-xl block mb-1">🟢</span>
                  <span className="text-[11px] uppercase font-bold text-emerald-800 block">Available Bottles</span>
                  <strong className="text-2xl font-black text-emerald-950 font-serif block mt-0.5">
                    {availableBottlesCount}
                  </strong>
                  <span className="text-[10px] text-emerald-700 font-semibold mt-1 block">
                    Ready for Retail
                  </span>
                </div>

                {/* 9. Sold Bottles */}
                <div
                  onClick={() => {
                    setSelectedBottleStatus('Sold');
                    setAdminTab('bottles');
                  }}
                  className="p-4 rounded-2xl bg-blue-50/60 border-2 border-blue-200 hover:border-blue-400 transition-all cursor-pointer shadow-xs"
                >
                  <span className="text-xl block mb-1">🛍️</span>
                  <span className="text-[11px] uppercase font-bold text-blue-800 block">Sold Bottles</span>
                  <strong className="text-2xl font-black text-blue-950 font-serif block mt-0.5">
                    {soldBottlesCount}
                  </strong>
                  <span className="text-[10px] text-blue-700 font-semibold mt-1 block">
                    Consumer Purchased
                  </span>
                </div>

                {/* 10. Total Lab Tests */}
                <div
                  onClick={() => setAdminTab('quality')}
                  className="p-4 rounded-2xl bg-white border-2 border-stone-200 hover:border-amber-400 transition-all cursor-pointer shadow-xs"
                >
                  <span className="text-xl block mb-1">🧪</span>
                  <span className="text-[11px] uppercase font-bold text-stone-500 block">Total Lab Tests</span>
                  <strong className="text-2xl font-black text-slate-900 font-serif block mt-0.5">
                    {totalLabTestsCount}
                  </strong>
                  <span className="text-[10px] text-stone-500 font-semibold mt-1 block">
                    Agmark & FSSAI
                  </span>
                </div>

                {/* 11. PASS Tests */}
                <div
                  onClick={() => {
                    setSelectedLabStatus('PASS');
                    setAdminTab('quality');
                  }}
                  className="p-4 rounded-2xl bg-green-50/70 border-2 border-green-200 hover:border-green-400 transition-all cursor-pointer shadow-xs"
                >
                  <span className="text-xl block mb-1">✅</span>
                  <span className="text-[11px] uppercase font-bold text-green-800 block">PASS Tests</span>
                  <strong className="text-2xl font-black text-green-950 font-serif block mt-0.5">
                    {passLabTestsCount}
                  </strong>
                  <span className="text-[10px] text-green-700 font-semibold mt-1 block">
                    100% Purity Verified
                  </span>
                </div>

                {/* 12. FAIL Tests */}
                <div
                  onClick={() => {
                    setSelectedLabStatus('FAIL');
                    setAdminTab('quality');
                  }}
                  className="p-4 rounded-2xl bg-rose-50/70 border-2 border-rose-200 hover:border-rose-400 transition-all cursor-pointer shadow-xs"
                >
                  <span className="text-xl block mb-1">❌</span>
                  <span className="text-[11px] uppercase font-bold text-rose-800 block">FAIL Tests</span>
                  <strong className="text-2xl font-black text-rose-950 font-serif block mt-0.5">
                    {failLabTestsCount}
                  </strong>
                  <span className="text-[10px] text-rose-700 font-semibold mt-1 block">
                    Adulteration Quarantined
                  </span>
                </div>

                {/* 13. Subsidy Applications */}
                <div
                  onClick={() => setAdminTab('subsidies')}
                  className="p-4 rounded-2xl bg-white border-2 border-stone-200 hover:border-amber-400 transition-all cursor-pointer shadow-xs"
                >
                  <span className="text-xl block mb-1">📋</span>
                  <span className="text-[11px] uppercase font-bold text-stone-500 block">Subsidy Applications</span>
                  <strong className="text-2xl font-black text-slate-900 font-serif block mt-0.5">
                    {totalSubsidiesCount}
                  </strong>
                  <span className="text-[10px] text-amber-800 font-semibold mt-1 block">
                    Bee Box Program
                  </span>
                </div>
              </div>
            </div>

            {/* DISTRICTS AGGREGATION & ACTIVITY BREAKDOWN */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Regional Districts Overview */}
              <div className="bg-white rounded-3xl p-6 border-2 border-stone-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🗺️</span>
                    <h3 className="font-bold text-slate-900 font-serif">
                      District-Level Production Breakdown
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-slate-600 bg-stone-100 px-2.5 py-1 rounded-full">
                    Tamil Nadu Region
                  </span>
                </div>

                <div className="space-y-3">
                  {[
                    { district: 'Erode', beekeepers: 3, hives: 6, harvested: 76.5, cluster: 'Erode Honey Cluster' },
                    { district: 'Coimbatore', beekeepers: 1, hives: 6, harvested: 80.5, cluster: 'Kongu Flora Cluster' },
                    { district: 'Madurai', beekeepers: 1, hives: 4, harvested: 120.0, cluster: 'Madurai Apiary Cluster' },
                    { district: 'Salem', beekeepers: 1, hives: 2, harvested: 54.0, cluster: 'Shevaroy Hills Cluster' },
                    { district: 'Nilgiris', beekeepers: 1, hives: 4, harvested: 180.0, cluster: 'Nilgiri Biosphere Cluster' },
                  ].map((d) => (
                    <div
                      key={d.district}
                      className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between text-xs"
                    >
                      <div>
                        <strong className="text-sm font-bold text-slate-900 block">{d.district}</strong>
                        <span className="text-[11px] text-stone-500 font-medium">
                          {d.cluster} • {d.beekeepers} Apiarist(s)
                        </span>
                      </div>
                      <div className="text-right">
                        <strong className="text-sm font-black font-serif text-amber-950 block">
                          {d.harvested} kg
                        </strong>
                        <span className="text-[10px] text-emerald-700 font-semibold">{d.hives} Hives Active</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Lab Quality & Compliance Overview */}
              <div className="bg-white rounded-3xl p-6 border-2 border-stone-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🔬</span>
                    <h3 className="font-bold text-slate-900 font-serif">
                      Central Purity Audit & Adulteration Screening
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
                    {passLabTestsCount} PASS / {failLabTestsCount} FAIL
                  </span>
                </div>

                <div className="space-y-3">
                  {labTests.map((lt: HoneyPurityTest) => {
                    const isPass = lt.overallStatus === 'PASS';
                    return (
                      <div
                        key={lt.id}
                        className={`p-3.5 rounded-2xl border ${
                          isPass ? 'bg-green-50/50 border-green-200' : 'bg-rose-50/50 border-rose-200'
                        } flex items-center justify-between text-xs`}
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="font-mono font-bold text-slate-900">{lt.sampleId}</span>
                            <span className="text-stone-400">•</span>
                            <span className="font-semibold text-stone-600">Batch {lt.batchId}</span>
                          </div>
                          <p className="text-[11px] text-stone-500">
                            Moisture: <strong>{lt.moisture}</strong> | HMF: <strong>{lt.hmf}</strong> | {lt.notes}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <span
                            className={`px-2.5 py-1 rounded-full font-extrabold text-[10px] uppercase ${
                              isPass ? 'bg-green-100 text-green-800 border border-green-300' : 'bg-rose-100 text-rose-800 border border-rose-300'
                            }`}
                          >
                            {lt.overallStatus}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BEEKEEPERS */}
        {adminTab === 'beekeepers' && (
          <div className="bg-white rounded-3xl p-6 border-2 border-stone-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-bold text-slate-950 font-serif">All Registered Beekeepers</h3>
                <p className="text-xs text-stone-500">Showing {filteredBeekeepers.length} apiarists</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-stone-700">
                <thead className="bg-stone-50 text-[11px] uppercase font-bold text-stone-500 border-b border-stone-200">
                  <tr>
                    <th className="py-3 px-3">Beekeeper ID</th>
                    <th className="py-3 px-3">Name</th>
                    <th className="py-3 px-3">District / State</th>
                    <th className="py-3 px-3">Cluster</th>
                    <th className="py-3 px-3">Hives</th>
                    <th className="py-3 px-3">Harvested (kg)</th>
                    <th className="py-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredBeekeepers.map((bk) => (
                    <tr key={bk.id} className="hover:bg-stone-50 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-amber-950">{bk.id}</td>
                      <td className="py-3 px-3 font-bold text-slate-900">{bk.name}</td>
                      <td className="py-3 px-3">{bk.district}, {bk.state}</td>
                      <td className="py-3 px-3 font-medium text-stone-600">{bk.cluster || '—'}</td>
                      <td className="py-3 px-3 font-bold text-emerald-900">{bk.totalHives}</td>
                      <td className="py-3 px-3 font-black font-serif text-slate-900">{bk.totalHoneyHarvestedKg} kg</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-800">
                          {bk.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: HIVES */}
        {adminTab === 'hives' && (
          <div className="bg-white rounded-3xl p-6 border-2 border-stone-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-bold text-slate-950 font-serif">All Telemetry Bee Hives</h3>
                <p className="text-xs text-stone-500">Showing {filteredHives.length} monitored colonies</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredHives.map((h) => (
                <div key={h.id} className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs space-y-2">
                  <div className="flex justify-between items-center">
                    <strong className="font-bold text-slate-950 text-sm font-serif">{h.hiveNumber}</strong>
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                      h.status === 'healthy' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {h.status === 'healthy' ? '🟢 Healthy' : '⚠️ Attention'}
                    </span>
                  </div>
                  <p className="text-stone-600">Location: <strong>{h.location}</strong></p>
                  <p className="text-stone-600">Weight: <strong>{h.hiveWeightKg} kg</strong> | Temp: <strong>{h.temperatureC}°C</strong></p>
                  <p className="text-stone-500 text-[11px]">Batch: <strong className="font-mono">{h.batchId}</strong> • {h.colonyType}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: BATCHES */}
        {adminTab === 'batches' && (
          <div className="bg-white rounded-3xl p-6 border-2 border-stone-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-bold text-slate-950 font-serif">All Beekeeper Harvest Batches</h3>
                <p className="text-xs text-stone-500">Showing {filteredBatches.length} batches</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredBatches.map((b) => (
                <div key={b.id} className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-mono font-bold text-amber-950 bg-amber-100/70 px-2 py-0.5 rounded-md">
                      {b.id}
                    </span>
                    <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-emerald-100 text-emerald-800">
                      {b.harvestStatus}
                    </span>
                  </div>
                  <strong className="text-sm font-bold text-slate-900 block font-serif">{b.name}</strong>
                  <p className="text-stone-600">Location: <strong>{b.location}</strong></p>
                  <p className="text-stone-600">Cluster: <strong>{b.cluster || '—'}</strong></p>
                  <p className="text-stone-600">Harvest Volume: <strong className="text-amber-950 font-black">{b.sensorTotalHoneyKg} kg</strong></p>
                  <p className="text-[11px] text-stone-500">{b.notes}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: SUPPLIES */}
        {adminTab === 'supplies' && (
          <div className="bg-white rounded-3xl p-6 border-2 border-stone-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-bold text-slate-950 font-serif">All Honey Supply Dispatches</h3>
                <p className="text-xs text-stone-500">Showing {filteredSupplies.length} supply dispatches</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-stone-700">
                <thead className="bg-stone-50 text-[11px] uppercase font-bold text-stone-500 border-b border-stone-200">
                  <tr>
                    <th className="py-3 px-3">Supply ID</th>
                    <th className="py-3 px-3">Beekeeper</th>
                    <th className="py-3 px-3">Source Batch</th>
                    <th className="py-3 px-3">Supplied (kg)</th>
                    <th className="py-3 px-3">Waste (kg)</th>
                    <th className="py-3 px-3">Location / District</th>
                    <th className="py-3 px-3">Distributor Batch</th>
                    <th className="py-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredSupplies.map((s) => (
                    <tr key={s.id} className="hover:bg-stone-50 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-amber-950">{s.id}</td>
                      <td className="py-3 px-3 font-bold text-slate-900">{s.beekeeperName}</td>
                      <td className="py-3 px-3 font-mono">{s.sourceBatchId}</td>
                      <td className="py-3 px-3 font-black text-slate-900">{s.honeySentKg} kg</td>
                      <td className="py-3 px-3 text-stone-500">{s.wasteProducedKg} kg</td>
                      <td className="py-3 px-3">{s.location}</td>
                      <td className="py-3 px-3 font-mono font-bold text-emerald-800">{s.distributorBatchId || '—'}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 6: DISTRIBUTORS */}
        {adminTab === 'distributors' && (
          <div className="bg-white rounded-3xl p-6 border-2 border-stone-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-bold text-slate-950 font-serif">All Distributor Batches</h3>
                <p className="text-xs text-stone-500">Showing {filteredDistributorBatches.length} distributor lots</p>
              </div>
            </div>

            <div className="space-y-4">
              {filteredDistributorBatches.map((db) => (
                <div key={db.id} className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-sm text-slate-950 bg-white border border-stone-300 px-2 py-0.5 rounded-lg">
                        {db.id}
                      </span>
                      <strong className="text-sm font-bold text-slate-900 font-serif">{db.name}</strong>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-emerald-100 text-emerald-800">
                      {db.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    <div>
                      <span className="text-stone-400 block text-[10px]">Total Honey:</span>
                      <strong className="font-mono text-amber-950 text-sm">{db.totalHoneyKg} kg</strong>
                    </div>
                    <div>
                      <span className="text-stone-400 block text-[10px]">Beekeepers Count:</span>
                      <strong className="text-slate-900">{db.beekeepersCount} Apiarists</strong>
                    </div>
                    <div>
                      <span className="text-stone-400 block text-[10px]">Cluster:</span>
                      <strong className="text-slate-900">{db.cluster || 'Western Ghats'}</strong>
                    </div>
                    <div>
                      <span className="text-stone-400 block text-[10px]">Destination Lab:</span>
                      <strong className="text-slate-700 truncate block">{db.destination}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: BOTTLES */}
        {adminTab === 'bottles' && (
          <div className="bg-white rounded-3xl p-6 border-2 border-stone-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-bold text-slate-950 font-serif">All Packaged Honey Bottles</h3>
                <p className="text-xs text-stone-500">
                  Showing {filteredBottles.length} bottles ({availableBottlesCount} Available, {soldBottlesCount} Sold)
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-stone-700">
                <thead className="bg-stone-50 text-[11px] uppercase font-bold text-stone-500 border-b border-stone-200">
                  <tr>
                    <th className="py-3 px-3">Bottle ID</th>
                    <th className="py-3 px-3">Batch ID</th>
                    <th className="py-3 px-3">Size</th>
                    <th className="py-3 px-3">Price</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">QR Generated</th>
                    <th className="py-3 px-3">Beekeeper ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredBottles.map((b) => (
                    <tr key={b.id} className="hover:bg-stone-50 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-amber-950">{b.id}</td>
                      <td className="py-3 px-3 font-mono">{b.distributorBatchId}</td>
                      <td className="py-3 px-3 font-bold">{b.size}</td>
                      <td className="py-3 px-3 font-mono text-slate-900">₹{b.price}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            b.status === 'Available'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            b.qrGenerated
                              ? 'bg-green-100 text-green-800'
                              : 'bg-stone-100 text-stone-500'
                          }`}
                        >
                          {b.qrGenerated ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-stone-600">{b.beekeeperId || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 8: QUALITY / LAB TESTS */}
        {adminTab === 'quality' && (
          <div className="bg-white rounded-3xl p-6 border-2 border-stone-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-bold text-slate-950 font-serif">Central Lab Purity Tests</h3>
                <p className="text-xs text-stone-500">
                  Showing {filteredLabTests.length} tests ({passLabTestsCount} PASS, {failLabTestsCount} FAIL)
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {filteredLabTests.map((t: HoneyPurityTest) => {
                const isPass = t.overallStatus === 'PASS';
                return (
                  <div
                    key={t.id}
                    className={`p-4 rounded-2xl border-2 ${
                      isPass ? 'bg-green-50/40 border-green-300' : 'bg-rose-50/40 border-rose-300'
                    } text-xs space-y-2`}
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-slate-950">{t.sampleId}</span>
                        <span className="font-semibold text-stone-600">(Batch {t.batchId})</span>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full font-black text-xs uppercase ${
                          isPass
                            ? 'bg-green-600 text-white'
                            : 'bg-rose-600 text-white'
                        }`}
                      >
                        {t.overallStatus}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-stone-200/60">
                      <div>
                        <span className="text-stone-500 block text-[10px]">Moisture:</span>
                        <strong className="font-bold text-slate-900">{t.moisture}</strong>
                      </div>
                      <div>
                        <span className="text-stone-500 block text-[10px]">HMF:</span>
                        <strong className="font-bold text-slate-900">{t.hmf}</strong>
                      </div>
                      <div>
                        <span className="text-stone-500 block text-[10px]">Adulteration:</span>
                        <strong className={isPass ? 'text-green-800 font-bold' : 'text-rose-700 font-bold'}>
                          {t.adulteration}
                        </strong>
                      </div>
                      <div>
                        <span className="text-stone-500 block text-[10px]">Testing Facility:</span>
                        <span className="text-stone-700 truncate block">{t.testedBy}</span>
                      </div>
                    </div>
                    <p className="text-stone-600 text-[11px] italic">{t.notes}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 9: SUBSIDIES */}
        {adminTab === 'subsidies' && (
          <div className="bg-white rounded-3xl p-6 border-2 border-stone-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-bold text-slate-950 font-serif">Bee Box Subsidy Applications</h3>
                <p className="text-xs text-stone-500">Showing {filteredSubsidies.length} subsidy applications</p>
              </div>
            </div>

            <div className="space-y-3">
              {filteredSubsidies.map((sub) => (
                <div key={sub.id} className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-amber-950 bg-white border border-stone-300 px-2 py-0.5 rounded-lg">
                        {sub.id}
                      </span>
                      <strong className="text-slate-900 font-bold">{sub.beekeeperName}</strong>
                      <span className="text-stone-400">• {sub.farmLocation}</span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                        sub.status === 'delivered'
                          ? 'bg-green-100 text-green-800'
                          : sub.status === 'under_review'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {sub.status.toUpperCase()}
                    </span>
                  </div>

                  <p className="text-stone-600">
                    Requested: <strong>{sub.boxesCount} boxes</strong> ({sub.boxType}) • Reason: {sub.reason}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 10: TRACEABILITY */}
        {adminTab === 'traceability' && (
          <div className="bg-white rounded-3xl p-6 border-2 border-stone-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-bold text-slate-950 font-serif">Global Blockchain Traceability Ledger</h3>
                <p className="text-xs text-stone-500">All cryptographically verified transactions across nodes</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {[
                { block: '#482010', time: '18 Sep 2026, 07:00 UTC', batch: 'D003', action: 'Lab Test Passed (Agmark Special Grade A - Erode Lab)', hash: '0x8f2a9e8b11c47932d0ea884812a3d3c8' },
                { block: '#482005', time: '18 Sep 2026, 06:15 UTC', batch: 'D003', action: 'Distributor Batch D003 Formed (63.5 kg from 2 Beekeepers)', hash: '0x3c7e411b988f01ea2b9042e88a1c97a2' },
                { block: '#481992', time: '17 Sep 2026, 11:20 UTC', batch: 'D001', action: 'Purity Screening Alert: C4 Sugar Detected (Quarantined)', hash: '0x12a9e5b88c42a0091ef778a230dc3990' },
                { block: '#481920', time: '05 Sep 2026, 09:00 UTC', batch: 'D001', action: 'Distributor Batch D001 Formed (80.0 kg)', hash: '0x5d9b1392cf884a20b01c37d04f16928e' },
                { block: '#481890', time: '04 Sep 2026, 14:40 UTC', batch: 'B001', action: 'Sensor Harvest Recorded: 42.5 kg raw wildflower honey', hash: '0x992cf884a20b01c37d04f16928ee8f3a' }
              ].map((tx) => (
                <div key={tx.block} className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-mono font-bold text-amber-950 bg-amber-100/70 px-2 py-0.5 rounded-md">
                        {tx.block}
                      </span>
                      <strong className="text-slate-900">{tx.action}</strong>
                    </div>
                    <span className="font-mono text-[11px] text-stone-400 block">{tx.hash}</span>
                  </div>
                  <span className="text-[11px] text-stone-500 shrink-0">{tx.time}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
