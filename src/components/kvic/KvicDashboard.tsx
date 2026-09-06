import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { KvicTab } from '../../types';
import { KVIC_STATS } from '../../data/mockData';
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
  const { kvicTab, setKvicTab, boxRequests, batches, hives, beekeepers } = useAppState();
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pendingRequestsCount = boxRequests.filter(r => r.status === 'under_review' || r.status === 'submitted').length;

  const navItems: { tab: KvicTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { tab: 'dashboard', label: t.overview, icon: <LayoutDashboard className="w-4 h-4" /> },
    { tab: 'beekeepers', label: t.beekeepersDirectory, icon: <Users className="w-4 h-4" />, badge: beekeepers.length },
    { tab: 'hives', label: t.totalBeeHives, icon: <Layers className="w-4 h-4" /> },
    { tab: 'batches', label: t.distributorBatches, icon: <Package className="w-4 h-4" />, badge: batches.length },
    { tab: 'requests', label: t.pendingBoxRequests, icon: <Inbox className="w-4 h-4" />, badge: pendingRequestsCount },
    { tab: 'quality', label: t.batchQualityMonitoring, icon: <Award className="w-4 h-4" /> },
    { tab: 'traceability', label: t.traceabilityLedger, icon: <Link className="w-4 h-4" /> },
    { tab: 'reports', label: t.consumerFeedbackReports, icon: <FileWarning className="w-4 h-4" /> },
    { tab: 'alerts', label: t.alerts, icon: <Bell className="w-4 h-4" />, badge: 4 },
  ];

  return (
    <div className="relative min-h-screen bg-[#FDFCF7]">
      <HoneycombBg />

      {/* KVIC OFFICER TOP BAR (Section 17) */}
      <div className="bg-amber-950 text-white px-4 sm:px-6 py-3 border-b border-amber-900 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400 flex items-center justify-center text-lg">
            🏢
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-extrabold tracking-widest text-amber-400">
                {t.kvicAdministration}
              </span>
              <span className="text-[10px] bg-amber-800 text-amber-200 px-2 py-0.5 rounded-full font-bold">
                {t.state}
              </span>
            </div>
            <p className="text-sm font-bold text-stone-100">
              {t.districtNodalOfficer}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-amber-200">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-ping"></span>
            {t.kvicCentralNetworkOnline}
          </span>
          <span className="text-stone-500">|</span>
          <span>{t.regionalHubCoimbatore}</span>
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
              
              {/* TOP 4 STATISTICS (Section 18) */}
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
                    {KVIC_STATS.registeredBeekeepers.toLocaleString()}
                  </span>
                  <span className="text-[11px] text-green-700 font-bold mt-1 block">
                    {t.quarterIncrease}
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
                    {KVIC_STATS.totalBeeHives.toLocaleString()}
                  </span>
                  <span className="text-[11px] text-amber-800 font-semibold mt-1 block">
                    {t.healthyColoniesPct}
                  </span>
                </div>

                {/* 3. Honey Produced */}
                <div 
                  onClick={() => setKvicTab('batches')}
                  className="bg-white rounded-3xl p-5 border-2 border-amber-200 hover:border-amber-400 transition-all cursor-pointer shadow-xs"
                >
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-xl mb-3">
                    🍯
                  </div>
                  <span className="text-xs text-stone-500 font-bold uppercase tracking-wider block">
                    {t.honeyProductionTonnes}
                  </span>
                  <span className="text-3xl font-extrabold text-amber-950 font-serif mt-1 block">
                    {KVIC_STATS.honeyProducedTonnes} <span className="text-sm font-sans font-bold text-amber-700">T</span>
                  </span>
                  <span className="text-[11px] text-green-700 font-bold mt-1 block">
                    {t.agmarkCertifiedGradeA}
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
                    {pendingRequestsCount + 44}
                  </span>
                  <span className="text-[11px] text-amber-800 font-semibold mt-1 block">
                    {t.needsOfficerReview} &rarr;
                  </span>
                </div>

              </div>

              {/* SIMPLE VISUAL CHARTS (Section 18) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                
                {/* Chart 1: Honey Production Over Time */}
                <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-amber-100">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">📈</span>
                      <h2 className="text-base font-bold text-amber-950 font-serif">
                        {t.honeyProductionOverTime}
                      </h2>
                    </div>
                    <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full">
                      {t.yieldYear}
                    </span>
                  </div>

                  {/* Simple Clean Bar Visual */}
                  <div className="pt-2 space-y-2.5">
                    {[
                      { month: 'Apr', value: 1.4, pct: 40 },
                      { month: 'May', value: 2.1, pct: 60 },
                      { month: 'Jun', value: 2.8, pct: 75 },
                      { month: 'Jul', value: 2.2, pct: 62 },
                      { month: 'Aug', value: 3.4, pct: 90 },
                      { month: 'Sep (Est)', value: 4.2, pct: 100 },
                    ].map((item) => (
                      <div key={item.month} className="flex items-center gap-3 text-xs">
                        <span className="w-16 font-semibold text-stone-600 shrink-0">{item.month}</span>
                        <div className="flex-1 bg-amber-100/70 rounded-full h-4 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-amber-400 to-amber-600 h-full rounded-full transition-all duration-500"
                            style={{ width: `${item.pct}%` }}
                          />
                        </div>
                        <span className="w-12 text-right font-bold text-stone-900">{item.value} T</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Chart 2: Healthy vs Unhealthy Hives + Beekeeper Distribution */}
                <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-amber-100">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">🩺</span>
                      <h2 className="text-base font-bold text-amber-950 font-serif">
                        {t.hiveHealthDistrictSpread}
                      </h2>
                    </div>
                    <span className="text-xs font-bold text-green-800 bg-green-100 px-2.5 py-1 rounded-full">
                      {t.healthyColoniesPct}
                    </span>
                  </div>

                  {/* Health Bar Proportion */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-green-800">🟢 {t.healthyHives} (3,302 - 86%)</span>
                      <span className="text-red-700">🔴 {t.needsAttention} (538 - 14%)</span>
                    </div>
                    <div className="w-full bg-red-200 rounded-full h-4 overflow-hidden flex">
                      <div className="bg-green-600 h-full rounded-l-full" style={{ width: '86%' }} />
                      <div className="bg-red-500 h-full rounded-r-full" style={{ width: '14%' }} />
                    </div>
                  </div>

                  {/* District Beekeeper Counts */}
                  <div className="pt-3 border-t border-amber-100">
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block mb-2">
                      {t.beekeepersDirectory}
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200">
                        <span className="text-stone-500 block">Coimbatore</span>
                        <strong className="text-amber-950 text-sm">412 Apiarists</strong>
                      </div>
                      <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200">
                        <span className="text-stone-500 block">Madurai</span>
                        <strong className="text-amber-950 text-sm">320 Apiarists</strong>
                      </div>
                      <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200">
                        <span className="text-stone-500 block">Salem</span>
                        <strong className="text-amber-950 text-sm">285 Apiarists</strong>
                      </div>
                      <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200">
                        <span className="text-stone-500 block">Nilgiris (Hill Tribe)</span>
                        <strong className="text-amber-950 text-sm">228 Apiarists</strong>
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
                  {boxRequests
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
          {kvicTab === 'beekeepers' && <BeekeeperTable />}

          {/* TAB 3: BEE HIVES REGISTRY */}
          {kvicTab === 'hives' && (
            <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-amber-100">
                <div>
                  <h2 className="text-xl font-bold text-amber-950 font-serif">
                    {t.districtBeeHivesRegistry}
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {t.liveTelemetryHives}
                  </p>
                </div>
                <span className="text-xs font-bold text-green-800 bg-green-100 px-3 py-1 rounded-full">
                  {t.healthyHivesSummary}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                {hives.map((h) => (
                  <div
                    key={h.id}
                    className="p-4 rounded-2xl border border-amber-200 bg-stone-50/50 space-y-2 text-xs"
                  >
                    <div className="flex justify-between items-center">
                      <strong className="text-amber-950 font-bold font-serif text-sm">{h.hiveNumber}</strong>
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        h.status === 'healthy' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {h.status === 'healthy' ? `🟢 ${t.healthyColony}` : `🔴 ${t.needsAttention}`}
                      </span>
                    </div>
                    <div className="text-stone-600 space-y-1">
                      <p>{t.location}: <strong>Ramesh Apiary ({h.location})</strong></p>
                      <p>{t.colonyType}: <strong>{h.colonyType}</strong></p>
                      <p>{t.beehiveWeight}: <strong>{h.hiveWeightKg} kg</strong> ({t.sensorStatus}: {h.sensorStatus})</p>
                      <p>{t.temperature} / {t.humidity}: <strong>{h.temperatureC}°C / {h.humidityPercent}%</strong></p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: HONEY BATCHES MONITORING (Section 21) */}
          {kvicTab === 'batches' && <BatchMonitoring />}

          {/* TAB 5: BEE BOX REQUESTS APPROVAL QUEUE (Section 20) */}
          {kvicTab === 'requests' && <BeeBoxRequests />}

          {/* TAB 6: QUALITY MONITORING LAB */}
          {kvicTab === 'quality' && (
            <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-amber-100">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🧪</span>
                  <h2 className="text-xl font-bold text-amber-950 font-serif">
                    {t.kvicQualityLab}
                  </h2>
                </div>
                <span className="text-xs font-bold text-green-800 bg-green-100 px-3 py-1 rounded-full">
                  {t.adulterationFreeCompliance}
                </span>
              </div>

              <p className="text-xs text-stone-600">
                {t.qualityLabDesc}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
                  <span className="text-xs text-stone-500 font-bold block">{t.avgMoistureContent}</span>
                  <strong className="text-2xl font-serif text-amber-950 block mt-1">18.1%</strong>
                  <span className="text-[10px] text-green-700 font-semibold">{t.belowMoistureLimit}</span>
                </div>
                <div className="p-4 rounded-2xl bg-green-50 border border-green-200">
                  <span className="text-xs text-stone-500 font-bold block">{t.c4SugarAdulteration}</span>
                  <strong className="text-2xl font-serif text-green-900 block mt-1">0% (Nil)</strong>
                  <span className="text-[10px] text-green-700 font-semibold">{t.zeroArtificialSyrup}</span>
                </div>
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
                  <span className="text-xs text-stone-500 font-bold block">{t.certifiedHoneyMonth}</span>
                  <strong className="text-2xl font-serif text-amber-950 block mt-1">12,400 kg</strong>
                  <span className="text-[10px] text-amber-800 font-semibold">{t.agmarkCertifiedGradeA}</span>
                </div>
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
                  {t.loggedTickets}
                </span>
              </div>

              <div className="space-y-3 pt-2">
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs sm:text-sm space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-amber-950 font-mono">Ticket #REP-8891</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-green-100 text-green-800 font-bold text-xs">
                      {t.status}: {t.statusApproved}
                    </span>
                  </div>
                  <p className="text-stone-700">
                    <strong>{t.batchId}:</strong> HN-2026-0045 (Ramesh, Coimbatore) • <strong>{t.details}:</strong> {t.complianceNoteTitle}
                  </p>
                  <p className="text-stone-600 text-xs">
                    {t.complianceNoteDesc}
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
