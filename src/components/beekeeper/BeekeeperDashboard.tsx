import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { HoneycombBg } from '../common/HoneycombBg';
import { Radio, Globe, ChevronDown, Check, ArrowRight, ShieldCheck, Sparkles, Plus, Scale } from 'lucide-react';

export const BeekeeperDashboard: React.FC = () => {
  const {
    hives,
    batches,
    harvests,
    supplies,
    notifications,
    beekeeperTab,
    setBeekeeperTab
  } = useAppState();

  const { currentLang, setLang, languages, t } = useLanguage();
  const [langOpen, setLangOpen] = useState(false);

  // Time-of-day contextual greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t.goodMorning;
    if (hour < 17) return t.goodAfternoon;
    return t.goodEvening;
  };

  const totalHives = hives.length;
  const healthyCount = hives.filter((h) => h.status === 'healthy').length;

  // Available honey (sensor-derived read-only baseline from latest harvest or active batches)
  const latestHarvest = harvests[0];
  const availableHoneyKg = latestHarvest ? latestHarvest.sensorHoneyKg : 42.5;

  // Recently harvested honey quantity
  const totalHarvestedKg = harvests.reduce((acc, h) => acc + h.sensorHoneyKg, 0);

  // Total honey supplied to distributors
  const totalSuppliedKg = supplies.reduce((acc, s) => acc + s.honeySentKg, 0);

  return (
    <div className="relative pb-24 md:pb-12 min-h-screen bg-[#FFFDF7]">
      <HoneycombBg />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 space-y-6">

        {/* 1. TOP BAR: GREETING, BEEKEEPER INFO & LANGUAGE SELECTOR */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-amber-200/90 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                BK-001 • Coimbatore
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                <Radio className="w-3 h-3 text-emerald-600 animate-pulse" />
                {t.iotScalesActive}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-950 font-serif tracking-tight">
              {getGreeting()}, Ramesh Kumar
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
              {t.nationalHoneyMission}
            </p>
          </div>

          {/* Simple Language Selector */}
          <div className="relative self-end sm:self-center">
            <button
              type="button"
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-amber-50 hover:bg-amber-100/80 border border-amber-300 text-amber-950 font-bold text-xs shadow-xs transition-colors cursor-pointer"
              title={t.selectLanguage}
            >
              <Globe className="w-4 h-4 text-amber-700" />
              <span>{languages.find((l) => l.code === currentLang)?.nativeName || 'English'}</span>
              <ChevronDown className="w-3.5 h-3.5 text-amber-700" />
            </button>

            {langOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-amber-200 py-1.5 z-50 max-h-64 overflow-y-auto">
                {languages.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => {
                      setLang(l.code);
                      setLangOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between hover:bg-amber-50 transition-colors cursor-pointer ${
                      currentLang === l.code ? 'bg-amber-100/70 font-bold text-amber-950' : 'text-stone-700'
                    }`}
                  >
                    <span>{l.nativeName}</span>
                    {currentLang === l.code && <Check className="w-3.5 h-3.5 text-amber-800" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 2. SIMPLIFIED SUB-NAVIGATION (6 Clean Sections) */}
        <div className="flex border-b border-amber-200/80 gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setBeekeeperTab('dashboard')}
            className={`py-2 px-3.5 font-bold text-xs sm:text-sm rounded-2xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              beekeeperTab === 'dashboard'
                ? 'bg-amber-500 text-amber-950 shadow-xs'
                : 'text-stone-600 hover:bg-amber-100/60 hover:text-amber-950'
            }`}
          >
            <span>🏠</span>
            <span>{t.home}</span>
          </button>

          <button
            onClick={() => setBeekeeperTab('hives')}
            className={`py-2 px-3.5 font-bold text-xs sm:text-sm rounded-2xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              beekeeperTab === 'hives'
                ? 'bg-amber-500 text-amber-950 shadow-xs'
                : 'text-stone-600 hover:bg-amber-100/60 hover:text-amber-950'
            }`}
          >
            <span>🐝</span>
            <span>{t.myBeeHives}</span>
            <span className="text-[10px] bg-amber-100 text-amber-900 px-1.5 py-0.2 rounded-full font-bold">
              {totalHives}
            </span>
          </button>

          <button
            onClick={() => setBeekeeperTab('batches')}
            className={`py-2 px-3.5 font-bold text-xs sm:text-sm rounded-2xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              beekeeperTab === 'batches'
                ? 'bg-amber-500 text-amber-950 shadow-xs'
                : 'text-stone-600 hover:bg-amber-100/60 hover:text-amber-950'
            }`}
          >
            <span>🗂️</span>
            <span>{t.myHiveBatches}</span>
            <span className="text-[10px] bg-amber-100 text-amber-900 px-1.5 py-0.2 rounded-full font-bold">
              {batches.length}
            </span>
          </button>

          <button
            onClick={() => setBeekeeperTab('harvest')}
            className={`py-2 px-3.5 font-bold text-xs sm:text-sm rounded-2xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              beekeeperTab === 'harvest'
                ? 'bg-amber-500 text-amber-950 shadow-xs'
                : 'text-stone-600 hover:bg-amber-100/60 hover:text-amber-950'
            }`}
          >
            <span>🍯</span>
            <span>{t.recordHarvest}</span>
          </button>

          <button
            onClick={() => setBeekeeperTab('supply-chain')}
            className={`py-2 px-3.5 font-bold text-xs sm:text-sm rounded-2xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              beekeeperTab === 'supply-chain'
                ? 'bg-amber-500 text-amber-950 shadow-xs'
                : 'text-stone-600 hover:bg-amber-100/60 hover:text-amber-950'
            }`}
          >
            <span>🚚</span>
            <span>{t.supplyToSupplyChain}</span>
          </button>

          <button
            onClick={() => setBeekeeperTab('traceability')}
            className={`py-2 px-3.5 font-bold text-xs sm:text-sm rounded-2xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              beekeeperTab === 'traceability'
                ? 'bg-amber-500 text-amber-950 shadow-xs'
                : 'text-stone-600 hover:bg-amber-100/60 hover:text-amber-950'
            }`}
          >
            <span>🔗</span>
            <span>{t.traceability}</span>
          </button>
        </div>

        {/* 3. FOUR SUMMARY CARDS ONLY (Google Pay Style: Clean, Big Numbers, Soft Shadows) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

          {/* Card 1: MY HIVES */}
          <div
            onClick={() => setBeekeeperTab('hives')}
            className="bg-white rounded-3xl p-5 border-2 border-amber-200 shadow-xs hover:shadow-md hover:border-amber-400 transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                {t.myBeeHives}
              </span>
              <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                🐝
              </div>
            </div>
            <div>
              <span className="text-3xl sm:text-4xl font-extrabold text-amber-950 font-serif block">
                {totalHives}
              </span>
              <span className="text-xs text-emerald-700 font-semibold mt-1 flex items-center gap-1">
                ✓ {healthyCount} {t.healthyColoniesCount}
              </span>
            </div>
          </div>

          {/* Card 2: AVAILABLE HONEY (Sensor-Derived & READ-ONLY) */}
          <div
            onClick={() => setBeekeeperTab('harvest')}
            className="bg-white rounded-3xl p-5 border-2 border-amber-300 shadow-xs hover:shadow-md hover:border-amber-500 transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                {t.availableHoneyLabel}
              </span>
              <div className="w-10 h-10 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                🍯
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl sm:text-4xl font-extrabold text-amber-950 font-serif">
                  {availableHoneyKg.toFixed(1)}
                </span>
                <span className="text-sm font-bold text-amber-800">kg</span>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full mt-1 border border-emerald-300">
                <Radio className="w-2.5 h-2.5 text-emerald-600 animate-pulse" />
                {t.sensorReadOnlyBadge}
              </span>
            </div>
          </div>

          {/* Card 3: HONEY HARVESTED */}
          <div
            onClick={() => setBeekeeperTab('harvest')}
            className="bg-white rounded-3xl p-5 border-2 border-amber-200 shadow-xs hover:shadow-md hover:border-amber-400 transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                {t.totalHoneyYieldProduced}
              </span>
              <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                🌾
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl sm:text-4xl font-extrabold text-stone-900 font-serif">
                  {totalHarvestedKg.toFixed(1)}
                </span>
                <span className="text-sm font-bold text-stone-600">kg</span>
              </div>
              <span className="text-xs text-stone-500 font-medium mt-1 block">
                {harvests.length} {t.batchHarvestsLoggedCount}
              </span>
            </div>
          </div>

          {/* Card 4: HONEY SUPPLIED */}
          <div
            onClick={() => setBeekeeperTab('supply-chain')}
            className="bg-white rounded-3xl p-5 border-2 border-emerald-200 shadow-xs hover:shadow-md hover:border-emerald-400 transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                {t.honeySupplied}
              </span>
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                🚚
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl sm:text-4xl font-extrabold text-emerald-950 font-serif">
                  {totalSuppliedKg.toFixed(1)}
                </span>
                <span className="text-sm font-bold text-emerald-700">kg</span>
              </div>
              <span className="text-xs text-emerald-700 font-semibold mt-1 block">
                {t.sentToDistributors}
              </span>
            </div>
          </div>

        </div>

        {/* 4. QUICK ACTIONS SECTION (Large, simple buttons easy to tap on mobile) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-bold uppercase tracking-wider text-stone-500">
              {t.quickActions}
            </h2>
            <span className="text-xs text-stone-400">{t.tapActionToBegin}</span>
          </div>

          {/* 4 Large Google Pay-style Action Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">

            {/* Button 1: + Create Hive Batch */}
            <button
              onClick={() => setBeekeeperTab('create-batch')}
              className="p-5 rounded-3xl bg-white border-2 border-amber-300 hover:border-amber-500 shadow-xs hover:shadow-md transition-all text-left flex flex-col justify-between group cursor-pointer active:scale-98 min-h-[120px]"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-950 flex items-center justify-center text-2xl mb-3 group-hover:scale-110 transition-transform">
                ➕
              </div>
              <div>
                <strong className="text-sm sm:text-base font-bold text-amber-950 font-serif block">
                  {t.createBatch}
                </strong>
                <span className="text-[11px] text-stone-500 block mt-0.5">
                  {t.groupHivesForHarvest}
                </span>
              </div>
            </button>

            {/* Button 2: 🍯 Record Harvest */}
            <button
              onClick={() => setBeekeeperTab('harvest')}
              className="p-5 rounded-3xl bg-white border-2 border-amber-300 hover:border-amber-500 shadow-xs hover:shadow-md transition-all text-left flex flex-col justify-between group cursor-pointer active:scale-98 min-h-[120px]"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-950 flex items-center justify-center text-2xl mb-3 group-hover:scale-110 transition-transform">
                🍯
              </div>
              <div>
                <strong className="text-sm sm:text-base font-bold text-amber-950 font-serif block">
                  {t.recordHarvest}
                </strong>
                <span className="text-[11px] text-stone-500 block mt-0.5">
                  {t.automatedSensorHarvest}
                </span>
              </div>
            </button>

            {/* Button 3: 🚚 Supply to Distributors */}
            <button
              onClick={() => setBeekeeperTab('supply-chain')}
              className="p-5 rounded-3xl bg-gradient-to-br from-emerald-50 to-emerald-100/80 border-2 border-emerald-400 hover:border-emerald-600 shadow-xs hover:shadow-md transition-all text-left flex flex-col justify-between group cursor-pointer active:scale-98 min-h-[120px]"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-200 text-emerald-950 flex items-center justify-center text-2xl mb-3 group-hover:scale-110 transition-transform">
                🚚
              </div>
              <div>
                <strong className="text-sm sm:text-base font-bold text-emerald-950 font-serif block">
                  {t.supplyToSupplyChain}
                </strong>
                <span className="text-[11px] text-emerald-800 font-medium block mt-0.5">
                  {t.dispatchAndWasteLogging}
                </span>
              </div>
            </button>

            {/* Button 4: 🐝 My Beehives */}
            <button
              onClick={() => setBeekeeperTab('hives')}
              className="p-5 rounded-3xl bg-white border-2 border-amber-300 hover:border-amber-500 shadow-xs hover:shadow-md transition-all text-left flex flex-col justify-between group cursor-pointer active:scale-98 min-h-[120px]"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-950 flex items-center justify-center text-2xl mb-3 group-hover:scale-110 transition-transform">
                🐝
              </div>
              <div>
                <strong className="text-sm sm:text-base font-bold text-amber-950 font-serif block">
                  {t.myBeeHives}
                </strong>
                <span className="text-[11px] text-stone-500 block mt-0.5">
                  {t.viewIoTHiveScales}
                </span>
              </div>
            </button>

          </div>
        </div>

        {/* 5. SECONDARY SHORTCUTS (Quick Links to Other Essential Features) */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border-2 border-amber-200/80 shadow-xs flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setBeekeeperTab('batches')}
              className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>🗂️</span>
              <span>{t.myHiveBatches} ({batches.length})</span>
            </button>

            <button
              onClick={() => setBeekeeperTab('traceability')}
              className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>🔗</span>
              <span>{t.traceHoneyJourney}</span>
            </button>

            <button
              onClick={() => setBeekeeperTab('request-box')}
              className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>📦</span>
              <span>{t.requestNewBeeBox}</span>
            </button>

            <button
              onClick={() => setBeekeeperTab('profile')}
              className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>👤</span>
              <span>{t.profile}</span>
            </button>
          </div>

          <span className="text-[11px] text-stone-400 hidden md:block">
            {t.registrationNo}: #BK-001
          </span>
        </div>

        {/* 6. RECENT ALERTS (Simplified, Non-Crowded Feed) */}
        {notifications.length > 0 && (
          <div className="bg-white rounded-3xl p-5 border-2 border-amber-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-amber-100">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-950 flex items-center gap-1.5">
                <span>🔔</span> {t.latestUpdatesLiveFeed}
              </span>
              <span className="text-[11px] text-stone-500">{t.liveFeed}</span>
            </div>

            <div className="space-y-2">
              {notifications.slice(0, 2).map((n) => (
                <div
                  key={n.id}
                  className="p-3 rounded-2xl bg-amber-50/60 border border-amber-200 text-xs flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">{n.type === 'success' ? '🟢' : '🟡'}</span>
                    <span className="text-stone-800 font-medium">
                      {n.id === 'notif-1'
                        ? t.notifHarvestTransferred
                        : n.id === 'notif-2'
                        ? t.notifBoxRequestReview
                        : n.id === 'notif-3'
                        ? t.notifHiveNeedsAttention
                        : n.message}
                    </span>
                  </div>
                  <span className="text-[10px] text-stone-400 shrink-0 font-medium">
                    {n.timestamp.startsWith('Today')
                      ? n.timestamp.replace('Today', t.today)
                      : n.timestamp === 'Yesterday'
                      ? t.yesterday
                      : n.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
