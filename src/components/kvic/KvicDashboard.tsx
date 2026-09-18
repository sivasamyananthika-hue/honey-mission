import React, { useState, useMemo } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { KvicTab } from '../../types';
import { BeekeeperTable } from './BeekeeperTable';
import { BeeBoxRequests } from './BeeBoxRequests';
import { BatchMonitoring } from './BatchMonitoring';
import { AlertsPage } from './AlertsPage';
import { TraceabilityExplorer } from './TraceabilityExplorer';
import {
  LayoutDashboard,
  Users,
  Layers,
  Package,
  Inbox,
  Award,
  Link,
  FileWarning,
  Bell,
  Settings,
  ChevronRight,
  TrendingUp,
  ShieldCheck,
  CheckCircle,
  Clock,
  AlertTriangle,
  Menu,
  X
} from 'lucide-react';
import { HoneycombBg } from '../common/HoneycombBg';

export const KvicDashboard: React.FC = () => {
  const { kvicTab, setKvicTab, boxRequests, batches, hives, beekeepers, distributorBatches, bottles, supplies } = useAppState();
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Strictly filter all datasets to Erode Honey Cluster / Erode District
  const erodeBeekeepers = useMemo(() => {
    return beekeepers.filter(
      b => b.district === 'Erode' || b.cluster === 'Erode Honey Cluster' || b.location.includes('Erode')
    );
  }, [beekeepers]);

  const erodeBeekeeperIds = useMemo(() => new Set(erodeBeekeepers.map(b => b.id)), [erodeBeekeepers]);

  const erodeHives = useMemo(() => {
    return hives.filter(
      h => h.location.includes('Erode') || h.batchId === 'B003' || h.batchId === 'B004'
    );
  }, [hives]);

  const erodeBatches = useMemo(() => {
    return batches.filter(
      b => b.cluster === 'Erode Honey Cluster' || b.location.includes('Erode') || b.id === 'B003' || b.id === 'B004'
    );
  }, [batches]);

  const erodeBoxRequests = useMemo(() => {
    return boxRequests.filter(
      r => r.district === 'Erode' || r.cluster === 'Erode Honey Cluster' || r.farmLocation.includes('Erode') || erodeBeekeeperIds.has(r.beekeeperId)
    );
  }, [boxRequests, erodeBeekeeperIds]);

  const erodeDistributorBatches = useMemo(() => {
    return distributorBatches.filter(
      db => db.cluster === 'Erode Honey Cluster' || db.id === 'D003'
    );
  }, [distributorBatches]);

  const erodeBottles = useMemo(() => {
    return bottles.filter(
      b => b.distributorBatchId === 'D003' || (b.beekeeperId && erodeBeekeeperIds.has(b.beekeeperId))
    );
  }, [bottles, erodeBeekeeperIds]);

  const pendingRequestsCount = useMemo(() => {
    return erodeBoxRequests.filter(r => r.status === 'under_review' || r.status === 'submitted').length;
  }, [erodeBoxRequests]);

  const totalHarvestedKg = useMemo(() => {
    return erodeBatches.reduce((acc, b) => acc + (b.sensorTotalHoneyKg || 0), 0);
  }, [erodeBatches]);

  const totalSuppliedKg = useMemo(() => {
    return supplies
      .filter(s => s.district === 'Erode' || s.cluster === 'Erode Honey Cluster' || s.distributorBatchId === 'D003')
      .reduce((acc, s) => acc + s.honeySentKg, 0);
  }, [supplies]);

  const navItems: { tab: KvicTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { tab: 'dashboard', label: t.overview, icon: <LayoutDashboard className="w-4 h-4" /> },
    { tab: 'beekeepers', label: `${t.beekeepersDirectory} (Erode)`, icon: <Users className="w-4 h-4" />, badge: erodeBeekeepers.length },
    { tab: 'hives', label: `${t.totalBeeHives} (Erode)`, icon: <Layers className="w-4 h-4" />, badge: erodeHives.length },
    { tab: 'batches', label: `${t.distributorBatches} (Erode)`, icon: <Package className="w-4 h-4" />, badge: erodeBatches.length },
    { tab: 'requests', label: `${t.pendingBoxRequests} (Erode)`, icon: <Inbox className="w-4 h-4" />, badge: pendingRequestsCount },
    { tab: 'quality', label: t.batchQualityMonitoring, icon: <Award className="w-4 h-4" /> },
    { tab: 'traceability', label: t.traceabilityLedger, icon: <Link className="w-4 h-4" /> },
    { tab: 'reports', label: t.consumerFeedbackReports, icon: <FileWarning className="w-4 h-4" /> },
    { tab: 'alerts', label: t.alerts, icon: <Bell className="w-4 h-4" />, badge: 1 },
  ];

  return (
    <div className="relative min-h-screen bg-[#FDFCF7]">
      <HoneycombBg />

      {/* KVIC OFFICER TOP BAR - Strictly Assigned to Erode Cluster */}
      <div className="bg-amber-950 text-white px-4 sm:px-6 py-3.5 border-b border-amber-900 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400 flex items-center justify-center text-lg shadow-inner">
            🏢
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-extrabold tracking-widest text-amber-400">
                KVIC Officer • Erode Honey Cluster • Erode, Tamil Nadu
              </span>
              <span className="text-[10px] bg-emerald-800 text-emerald-100 border border-emerald-600 px-2.5 py-0.5 rounded-full font-bold">
                District: Erode
              </span>
            </div>
            <p className="text-sm font-bold text-stone-100">
              Cluster Nodal Officer • Erode District Honey Mission Unit
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-amber-200">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            Erode Cluster Online
          </span>
          <span className="text-stone-500">|</span>
          <span className="font-mono text-amber-300">Cluster ID: KVIC-TN-ERD-01</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row gap-6">
        
        {/* MOBILE NAVIGATION BAR & COLLAPSIBLE DRAWER (md:hidden) */}
        <div className="md:hidden w-full space-y-2">
          <div className="bg-white rounded-2xl p-3 border-2 border-amber-200 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-amber-100 text-amber-900">
                {navItems.find((i) => i.tab === kvicTab)?.icon}
              </span>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                  {t.currentView}
                </span>
                <span className="text-xs sm:text-sm font-bold text-amber-950">
                  {navItems.find((i) => i.tab === kvicTab)?.label}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <>
                  <X className="w-4 h-4" />
                  <span>{t.close}</span>
                </>
              ) : (
                <>
                  <Menu className="w-4 h-4" />
                  <span>{t.more}</span>
                  {pendingRequestsCount > 0 && (
                    <span className="w-2 h-2 rounded-full bg-red-600 animate-ping ml-0.5"></span>
                  )}
                </>
              )}
            </button>
          </div>

          {/* Collapsible drawer when mobileMenuOpen is true */}
          {mobileMenuOpen && (
            <div className="bg-white rounded-2xl p-2.5 border-2 border-amber-300 shadow-xl space-y-1 animate-in slide-in-from-top-2 duration-150">
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400 border-b border-amber-100 mb-1 flex items-center justify-between">
                <span>{t.selectKvicPortalSection}</span>
                <span className="text-amber-800 font-bold">{navItems.length} {t.sectionsCount}</span>
              </div>

              {navItems.map((item) => {
                const isActive = kvicTab === item.tab;
                return (
                  <button
                    key={item.tab}
                    onClick={() => {
                      setKvicTab(item.tab);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[44px] ${
                      isActive
                        ? 'bg-amber-500 text-amber-950 font-bold shadow-xs'
                        : 'text-stone-700 hover:bg-amber-50 hover:text-amber-950'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {item.icon}
                      <span>{item.label}</span>
                    </div>

                    {item.badge !== undefined && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-amber-950 text-amber-200'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* DESKTOP SIDEBAR NAVIGATION (hidden on mobile, Section 17 & 23) */}
        <aside className="hidden md:block md:w-64 shrink-0">
          <div className="bg-white rounded-3xl p-3 border-2 border-amber-200 shadow-sm sticky top-20">
            <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-stone-400">
              {t.menuNavigation}
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const isActive = kvicTab === item.tab;
                return (
                  <button
                    key={item.tab}
                    onClick={() => setKvicTab(item.tab)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-amber-500 text-amber-950 font-bold shadow-xs'
                        : 'text-stone-600 hover:bg-amber-50 hover:text-amber-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {item.icon}
                      <span>{item.label}</span>
                    </div>

                    {item.badge !== undefined && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-amber-950 text-amber-200'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 space-y-6 min-w-0">
          
          {/* TAB 1: DASHBOARD OVERVIEW (Section 18) */}
          {kvicTab === 'dashboard' && (
            <div className="space-y-6">
              
              {/* TOP 4 STATISTICS - Strictly Erode Honey Cluster */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                
                {/* 1. Registered Beekeepers */}
                <div 
                  onClick={() => setKvicTab('beekeepers')}
                  className="bg-white rounded-3xl p-5 border-2 border-amber-200 hover:border-amber-400 transition-all cursor-pointer shadow-xs"
                >
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-xl mb-3">
                    👥
                  </div>
                  <span className="text-xs text-stone-500 font-bold uppercase tracking-wider block">
                    {t.registeredBeekeepers}
                  </span>
                  <span className="text-3xl font-extrabold text-amber-950 font-serif mt-1 block">
                    {erodeBeekeepers.length}
                  </span>
                  <span className="text-[11px] text-green-700 font-bold mt-1 block">
                    Erode Cluster • 100% Active
                  </span>
                </div>

                {/* 2. Total Bee Hives */}
                <div 
                  onClick={() => setKvicTab('hives')}
                  className="bg-white rounded-3xl p-5 border-2 border-amber-200 hover:border-amber-400 transition-all cursor-pointer shadow-xs"
                >
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-xl mb-3">
                    🐝
                  </div>
                  <span className="text-xs text-stone-500 font-bold uppercase tracking-wider block">
                    {t.totalBeeHives}
                  </span>
                  <span className="text-3xl font-extrabold text-amber-950 font-serif mt-1 block">
                    {erodeHives.length}
                  </span>
                  <span className="text-[11px] text-emerald-800 font-semibold mt-1 block">
                    100% Healthy Colonies • Telemetry Live
                  </span>
                </div>

                {/* 3. Honey Harvested & Supplied */}
                <div 
                  onClick={() => setKvicTab('batches')}
                  className="bg-white rounded-3xl p-5 border-2 border-amber-200 hover:border-amber-400 transition-all cursor-pointer shadow-xs"
                >
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-xl mb-3">
                    🍯
                  </div>
                  <span className="text-xs text-stone-500 font-bold uppercase tracking-wider block">
                    Honey Harvested
                  </span>
                  <span className="text-3xl font-extrabold text-amber-950 font-serif mt-1 block">
                    {totalHarvestedKg.toFixed(1)} <span className="text-sm font-sans font-bold text-amber-700">kg</span>
                  </span>
                  <span className="text-[11px] text-green-700 font-bold mt-1 block">
                    {totalSuppliedKg.toFixed(1)} kg Supplied to Hub
                  </span>
                </div>

                {/* 4. Pending Bee Box Requests */}
                <div 
                  onClick={() => setKvicTab('requests')}
                  className="bg-white rounded-3xl p-5 border-2 border-amber-200 hover:border-amber-400 transition-all cursor-pointer shadow-xs"
                >
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-xl mb-3">
                    📦
                  </div>
                  <span className="text-xs text-stone-500 font-bold uppercase tracking-wider block">
                    {t.pendingBoxRequests}
                  </span>
                  <span className="text-3xl font-extrabold text-amber-600 font-serif mt-1 block">
                    {pendingRequestsCount}
                  </span>
                  <span className="text-[11px] text-amber-800 font-semibold mt-1 block">
                    Erode Cluster Review &rarr;
                  </span>
                </div>

              </div>

              {/* SIMPLE VISUAL CHARTS (Section 18) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                
                {/* Chart 1: Honey Production Over Time in Erode */}
                <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-amber-100">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">📈</span>
                      <h2 className="text-base font-bold text-amber-950 font-serif">
                        Erode Cluster Monthly Harvest Yield
                      </h2>
                    </div>
                    <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full">
                      Season 2026
                    </span>
                  </div>

                  {/* Simple Clean Bar Visual */}
                  <div className="pt-2 space-y-2.5">
                    {[
                      { month: 'Jun', value: 18.0, pct: 45 },
                      { month: 'Jul', value: 24.5, pct: 60 },
                      { month: 'Aug', value: 36.5, pct: 90 },
                      { month: 'Sep (Live)', value: 40.0, pct: 100 },
                    ].map((item) => (
                      <div key={item.month} className="flex items-center gap-3 text-xs">
                        <span className="w-20 font-semibold text-stone-600 shrink-0">{item.month}</span>
                        <div className="flex-1 bg-amber-100/70 rounded-full h-4 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-amber-400 to-amber-600 h-full rounded-full transition-all duration-500"
                            style={{ width: `${item.pct}%` }}
                          />
                        </div>
                        <span className="w-16 text-right font-bold text-stone-900">{item.value} kg</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Chart 2: Erode Cluster Health & Taluk Distribution */}
                <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-amber-100">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">🩺</span>
                      <h2 className="text-base font-bold text-amber-950 font-serif">
                        Erode Apiary Colonies & Ranges
                      </h2>
                    </div>
                    <span className="text-xs font-bold text-green-800 bg-green-100 px-2.5 py-1 rounded-full">
                      100% Healthy
                    </span>
                  </div>

                  {/* Health Bar Proportion */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-green-800">🟢 {t.healthyHives} (6 Colonies - 100%)</span>
                      <span className="text-stone-400">🔴 {t.needsAttention} (0 - 0%)</span>
                    </div>
                    <div className="w-full bg-stone-100 rounded-full h-4 overflow-hidden flex">
                      <div className="bg-green-600 h-full rounded-full" style={{ width: '100%' }} />
                    </div>
                  </div>

                  {/* Erode Cluster Taluk Beekeeper Counts */}
                  <div className="pt-3 border-t border-amber-100">
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block mb-2">
                      Erode Cluster Taluk Apiaries
                    </span>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200">
                        <span className="text-stone-500 block text-[10px]">Bhavani</span>
                        <strong className="text-amber-950 text-xs block">Selvaraj M.</strong>
                        <span className="text-[10px] text-amber-700">18 Hives • Turmeric</span>
                      </div>
                      <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200">
                        <span className="text-stone-500 block text-[10px]">Perundurai</span>
                        <strong className="text-amber-950 text-xs block">Thangavelu K.</strong>
                        <span className="text-[10px] text-amber-700">14 Hives • Apiary Unit</span>
                      </div>
                      <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200">
                        <span className="text-stone-500 block text-[10px]">Sathyamangalam</span>
                        <strong className="text-amber-950 text-xs block">Lakshmi Devi</strong>
                        <span className="text-[10px] text-amber-700">20 Hives • Forest Flora</span>
                      </div>
                    </div>
                  </div>

                </div>

              </div>

              {/* RECENT PENDING APPROVALS TEASER */}
              <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-sm">
                <div className="flex items-center justify-between pb-3 border-b border-amber-100 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">📦</span>
                    <h2 className="text-base font-bold text-amber-950 font-serif">
                      {t.urgentActionRequired}
                    </h2>
                  </div>
                  <button
                    onClick={() => setKvicTab('requests')}
                    className="text-xs font-bold text-amber-900 hover:underline cursor-pointer"
                  >
                    {t.viewAllPending} ({pendingRequestsCount}) &rarr;
                  </button>
                </div>

                <div className="space-y-3">
                  {erodeBoxRequests
                    .filter((r) => r.status === 'under_review' || r.status === 'submitted')
                    .slice(0, 2)
                    .map((req) => (
                      <div
                        key={req.id}
                        className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono font-bold text-amber-950 bg-white px-2 py-0.5 rounded-lg border border-amber-300">
                              {req.id}
                            </span>
                            <strong className="text-stone-900">{req.beekeeperName}</strong>
                            <span className="text-stone-500">• {req.farmLocation}</span>
                          </div>
                          <p className="text-stone-600">
                            {t.numBoxesRequired}: <strong>{req.boxesCount} {t.beeBoxesDistributedLabel}</strong> ({req.boxType}) • {t.reasonForReq}: {req.reason}
                          </p>
                        </div>

                        <button
                          onClick={() => setKvicTab('requests')}
                          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold rounded-xl shrink-0 cursor-pointer text-xs"
                        >
                          {t.reviewAndAction}
                        </button>
                      </div>
                    ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: BEEKEEPERS TABLE (Section 19) */}
          {kvicTab === 'beekeepers' && <BeekeeperTable beekeepers={erodeBeekeepers} />}

          {/* TAB 3: BEE HIVES REGISTRY */}
          {kvicTab === 'hives' && (
            <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-amber-100">
                <div>
                  <h2 className="text-xl font-bold text-amber-950 font-serif">
                    Erode District Bee Hives Registry
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Live Telemetry from Bhavani & Sathyamangalam Apiary Clusters
                  </p>
                </div>
                <span className="text-xs font-bold text-green-800 bg-green-100 px-3 py-1 rounded-full">
                  6 / 6 Colonies Healthy
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                {erodeHives.map((h) => (
                  <div
                    key={h.id}
                    className="p-4 rounded-2xl border border-amber-200 bg-stone-50/50 space-y-2 text-xs"
                  >
                    <div className="flex justify-between items-center">
                      <strong className="text-amber-950 font-bold font-serif text-sm">{h.hiveNumber}</strong>
                      <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-green-100 text-green-800">
                        🟢 Healthy Colony
                      </span>
                    </div>
                    <div className="text-stone-600 space-y-1">
                      <p>{t.location}: <strong>{h.location}</strong></p>
                      <p>{t.colonyType}: <strong>{h.colonyType}</strong></p>
                      <p>{t.beehiveWeight}: <strong>{h.hiveWeightKg} kg</strong> ({t.sensorStatus}: {h.sensorStatus})</p>
                      <p>{t.temperature} / {t.humidity}: <strong>{h.temperatureC}°C / {h.humidityPercent}%</strong></p>
                      {h.note && <p className="text-amber-800 font-medium italic">"{h.note}"</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: HONEY BATCHES MONITORING (Section 21) */}
          {kvicTab === 'batches' && <BatchMonitoring batches={erodeBatches} />}

          {/* TAB 5: BEE BOX REQUESTS APPROVAL QUEUE (Section 20) */}
          {kvicTab === 'requests' && <BeeBoxRequests boxRequests={erodeBoxRequests} />}

          {/* TAB 6: QUALITY MONITORING LAB */}
          {kvicTab === 'quality' && (
            <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-amber-100">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🧪</span>
                  <div>
                    <h2 className="text-xl font-bold text-amber-950 font-serif">
                      KVIC District Quality Lab, Bhavani Road, Erode
                    </h2>
                    <p className="text-xs text-stone-500">Agmark & FSSAI Batch Testing Facility</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                  Status: 100% PASS
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
                  <span className="text-xs text-stone-500 font-bold block">{t.avgMoistureContent}</span>
                  <strong className="text-2xl font-serif text-amber-950 block mt-1">17.8%</strong>
                  <span className="text-[10px] text-green-700 font-semibold">Below 20% limit (Agmark Special Grade)</span>
                </div>
                <div className="p-4 rounded-2xl bg-green-50 border border-green-200">
                  <span className="text-xs text-stone-500 font-bold block">{t.c4SugarAdulteration}</span>
                  <strong className="text-2xl font-serif text-green-900 block mt-1">0% (Nil)</strong>
                  <span className="text-[10px] text-green-700 font-semibold">{t.zeroArtificialSyrup}</span>
                </div>
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
                  <span className="text-xs text-stone-500 font-bold block">Certified Lot Volume</span>
                  <strong className="text-2xl font-serif text-amber-950 block mt-1">63.5 kg</strong>
                  <span className="text-[10px] text-amber-800 font-semibold">Batch D003 • Turmeric Honey</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs space-y-1.5 mt-2">
                <div className="flex justify-between items-center font-bold">
                  <span className="font-mono text-stone-800">Sample #HM-2026-00127 (Batch D003)</span>
                  <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-800 text-[10px]">TEST: PASS</span>
                </div>
                <p className="text-stone-600">
                  Certified 100% pure organic honey from Bhavani river basin turmeric blooms. HMF: 13.2 mg/kg, Sucrose: 3.0%, Adulteration: Not Detected.
                </p>
              </div>
            </div>
          )}

          {/* TAB 7: TRACEABILITY LEDGER */}
          {kvicTab === 'traceability' && <TraceabilityExplorer />}

          {/* TAB 8: CONSUMER REPORTS & FEEDBACK */}
          {kvicTab === 'reports' && (
            <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-amber-100">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">📋</span>
                  <h2 className="text-xl font-bold text-amber-950 font-serif">
                    {t.consumerFeedbackReports}
                  </h2>
                </div>
                <span className="text-xs font-bold text-stone-700 bg-stone-100 px-3 py-1 rounded-full">
                  1 Logged Ticket
                </span>
              </div>

              <div className="space-y-3 pt-2">
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs sm:text-sm space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-amber-950 font-mono">Ticket #REP-8893</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-green-100 text-green-800 font-bold text-xs">
                      {t.status}: {t.statusApproved}
                    </span>
                  </div>
                  <p className="text-stone-700">
                    <strong>{t.batchId}:</strong> D003 (Selvaraj Muthusamy, Bhavani, Erode) • <strong>Details:</strong> Standard Purity & Traceability Inspection
                  </p>
                  <p className="text-stone-600 text-xs">
                    Lot verified compliant with Agmark Grade A standard. All bottle QRs confirmed tamper-proof on blockchain.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: ALERTS (Section 22) */}
          {kvicTab === 'alerts' && <AlertsPage />}

        </main>

      </div>
    </div>
  );
};
