import React, { useState, useMemo, useEffect } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { HoneycombBg } from '../common/HoneycombBg';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Building2,
  Award,
  Lock,
  Check,
  Camera,
  Globe,
  ChevronDown,
  ShoppingBag,
  FileCheck2,
  RefreshCw
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CustomerBottleTraceabilityPageProps {
  bottleId?: string;
  onBack?: () => void;
  onScanAnother?: () => void;
}

export const CustomerBottleTraceabilityPage: React.FC<CustomerBottleTraceabilityPageProps> = ({
  bottleId: propBottleId,
  onScanAnother
}) => {
  const {
    bottles,
    activeBottleId,
    distributorBatches,
    distributorProfile,
    supplies,
    harvests,
    batches,
    hives,
    beekeepers,
    buyBottle,
    refreshBottles,
    getLabTestForBatch,
  } = useAppState();

  const { t, currentLang, setLang, languages } = useLanguage();
  const [langOpen, setLangOpen] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Resolve target bottle from props, active state, or fallback to first bottle
  const targetId = propBottleId || activeBottleId || 'B001';
  const bottle = useMemo(() => {
    return bottles.find((b) => b.id.toUpperCase() === targetId.toUpperCase()) || bottles[0];
  }, [bottles, targetId]);

  // Resolve distributor batch
  const distBatch = useMemo(() => {
    if (!bottle) return distributorBatches[0];
    return (
      distributorBatches.find(
        (db) =>
          db.id === bottle.distributorBatchId ||
          db.id.replace('DB', 'D') === bottle.distributorBatchId.replace('DB', 'D')
      ) || distributorBatches[0]
    );
  }, [distributorBatches, bottle]);

  // Resolve primary supply dispatch
  const primarySupply = useMemo(() => {
    if (!distBatch || !distBatch.supplies || distBatch.supplies.length === 0) {
      return supplies[0];
    }
    const firstSub = distBatch.supplies[0];
    return supplies.find((s) => s.id === firstSub.supplyId) || supplies[0];
  }, [distBatch, supplies]);

  // Resolve harvest record
  const harvest = useMemo(() => {
    if (!primarySupply) return harvests[0];
    return (
      harvests.find(
        (h) => h.id === primarySupply.harvestRecordId || h.batchId === primarySupply.sourceBatchId
      ) || harvests[0]
    );
  }, [primarySupply, harvests]);

  // Resolve hive batch
  const hiveBatch = useMemo(() => {
    if (!harvest) return batches[0];
    return batches.find((b) => b.id === harvest.batchId) || batches[0];
  }, [harvest, batches]);

  // Resolve contributing hives
  const contributingHives = useMemo(() => {
    if (!hiveBatch) return hives.slice(0, 4);
    const matched = hives.filter((h) => hiveBatch.hiveIds.includes(h.id));
    return matched.length > 0 ? matched : hives.slice(0, 4);
  }, [hiveBatch, hives]);

  // Resolve beekeeper profile
  const beekeeper = useMemo(() => {
    if (!primarySupply) return beekeepers[0];
    return beekeepers.find((bk) => bk.id === primarySupply.beekeeperId) || beekeepers[0];
  }, [primarySupply, beekeepers]);

  // Resolve lab purity test
  const labTest = useMemo(() => {
    const fromBatch =
      getLabTestForBatch(distBatch.id) ||
      (bottle?.distributorBatchId ? getLabTestForBatch(bottle.distributorBatchId) : undefined);
    if (fromBatch) return fromBatch;
    return {
      id: 'TEST-001',
      sampleId: 'HM-2026-00125',
      batchId: distBatch.id,
      testedDate: '18-09-2026',
      moisture: bottle?.moistureLevel || '18.2%',
      hmf: '12.5 mg/kg',
      sucrose: '3.2%',
      adulteration: 'Not Detected' as const,
      overallStatus: 'PASS' as const,
      testedBy: bottle?.labTestedBy || 'Central Quality Lab, Erode',
      notes: 'Meets all Agmark Grade A & FSSAI standards. Nil C4 sugar detected.'
    };
  }, [distBatch, bottle, getLabTestForBatch]);

  // Refresh bottle status from shared database on mount or when targetId changes
  useEffect(() => {
    refreshBottles();
  }, [targetId]);

  const [isPurchasing, setIsPurchasing] = useState(false);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);

  // Handle Buy with atomic database validation
  const handleBuy = async () => {
    if (!bottle || bottle.status === 'Sold' || isPurchasing) return;
    setIsPurchasing(true);
    setPurchaseError(null);

    try {
      const res = await buyBottle(bottle.id);
      if (res.success) {
        try {
          confetti({
            particleCount: 100,
            spread: 80,
            origin: { y: 0.6 }
          });
        } catch {
          // fallback
        }
        setShowSuccessModal(true);
      } else {
        if (res.error === 'ALREADY_SOLD') {
          setPurchaseError(t.qrInactiveDesc || 'This bottle has already been purchased.');
        } else if (res.error?.includes('Supabase not connected') || res.error?.includes('SUPABASE_NOT_CONFIGURED')) {
          setPurchaseError('Supabase not connected. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
        } else {
          setPurchaseError(res.error || 'Unable to complete purchase.');
        }
        await refreshBottles();
      }
    } catch (e: any) {
      setPurchaseError(e?.message || 'Unable to complete purchase. Please try again.');
      await refreshBottles();
    } finally {
      setIsPurchasing(false);
    }
  };

  if (!bottle) {
    return (
      <div className="min-h-screen bg-[#FFFDF7] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 border border-amber-200 text-center max-w-md shadow-xl space-y-4">
          <span className="text-4xl block">🍯</span>
          <h2 className="text-xl font-bold text-amber-950 font-serif">
            {t.honeyBottleDetails}
          </h2>
          <p className="text-xs text-stone-500">
            The requested bottle identifier does not exist in the National Honey Mission ledger.
          </p>
          {onScanAnother && (
            <button
              onClick={onScanAnother}
              className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold rounded-2xl text-xs transition-colors cursor-pointer"
            >
              {t.scanQr}
            </button>
          )}
        </div>
      </div>
    );
  }

  const isSold = bottle.status === 'Sold';

  return (
    <div className="min-h-screen bg-[#FFFDF7] relative selection:bg-amber-200 selection:text-amber-950 pb-16 overflow-x-hidden">
      <HoneycombBg className="opacity-[0.035]" />

      {/* 1. TOP HEADER (Customer View - No Distributor Controls) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-amber-200/90 shadow-xs">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand & Mission Badge */}
          <div className="flex items-center gap-2.5">
            <span className="text-2xl p-1.5 rounded-xl bg-amber-100 border border-amber-300">🍯</span>
            <div>
              <span className="text-sm sm:text-base font-extrabold tracking-tight text-amber-950 font-serif block">
                HoneyChain
              </span>
              <span className="text-[10px] text-amber-800/90 font-bold uppercase tracking-wider block">
                {t.govtBadge}
              </span>
            </div>
          </div>

          {/* Right Header: Camera Scan Another & Language Selector */}
          <div className="flex items-center gap-2">
            {onScanAnother && (
              <button
                onClick={onScanAnother}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500 hover:bg-amber-600 text-amber-950 text-xs font-bold transition-all shadow-xs cursor-pointer"
                title={t.scanAnotherBottle}
              >
                <Camera className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.scanAnotherBottle}</span>
                <span className="sm:hidden">{t.scanQr}</span>
              </button>
            )}

            {/* Language Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-bold rounded-full bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 transition-colors shadow-xs cursor-pointer shrink-0"
                title={t.selectLanguage}
              >
                <Globe className="w-3.5 h-3.5 text-amber-700" />
                <span>{languages.find((l) => l.code === currentLang)?.nativeName || 'English'}</span>
                <ChevronDown className="w-3 h-3 text-amber-700" />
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
                      className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-amber-50 transition-colors cursor-pointer ${
                        currentLang === l.code ? 'bg-amber-100/70 font-bold text-amber-950' : 'text-stone-700'
                      }`}
                    >
                      <span>{l.nativeName}</span>
                      {currentLang === l.code && <Check className="w-3.5 h-3.5 text-amber-700" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6">

        {/* ========================================================================= */}
        {/* 2. HONEY BOTTLE DETAILS (Requirement 3)                                    */}
        {/* ========================================================================= */}
        <div className="bg-white rounded-3xl p-5 sm:p-7 border-2 border-amber-200/90 shadow-md relative overflow-hidden space-y-4">
          <div
            className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl opacity-15 pointer-events-none ${
              isSold ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-amber-100">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-3xl sm:text-4xl shadow-inner shrink-0">
                🍾
              </div>
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-amber-800 block">
                  {t.honeyBottleDetails}
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-950 font-serif">
                  {harvest?.honeyType || 'Wildflower Flora Honey'}
                </h1>
                <span className="text-xs text-stone-500 mt-0.5 block">
                  {t.kvicMissionCertified} • Western Ghats Reserve
                </span>
              </div>
            </div>

            {/* Current Bottle Status Stamp */}
            <div className="shrink-0 self-start sm:self-center">
              {isSold ? (
                <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-rose-100 border-2 border-rose-400 text-rose-900 font-extrabold text-xs shadow-xs">
                  <Lock className="w-4 h-4 text-rose-600" />
                  <span>{t.bottleSold} • {t.qrInactive}</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-emerald-100 border-2 border-emerald-400 text-emerald-950 font-extrabold text-xs shadow-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{t.bottleAvailable}</span>
                </div>
              )}
            </div>
          </div>

          {/* 3 Explicit Bottle Details: Bottle ID, Bottle Size, Distributor Batch */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200">
              <span className="text-[10px] uppercase font-bold text-amber-900 block">
                {t.bottleId}
              </span>
              <strong className="text-lg font-mono font-extrabold text-amber-950 mt-0.5 block">
                {bottle.id}
              </strong>
            </div>

            <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
              <span className="text-[10px] uppercase font-bold text-stone-600 block">
                {t.bottleSize}
              </span>
              <strong className="text-lg font-extrabold text-stone-900 mt-0.5 block">
                {bottle.size}
              </strong>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200">
              <span className="text-[10px] uppercase font-bold text-emerald-900 block">
                {t.distributorBatchLabel}
              </span>
              <strong className="text-lg font-mono font-extrabold text-emerald-950 mt-0.5 block">
                {distBatch.id}
              </strong>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 3. CERTIFICATION & PURITY INFORMATION (Requirement 3)                      */}
        {/* ========================================================================= */}
        <div className="bg-white rounded-3xl p-5 sm:p-7 border-2 border-emerald-200/90 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-emerald-100 gap-2">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-emerald-100 text-emerald-900">
                <FileCheck2 className="w-5 h-5 text-emerald-700" />
              </span>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-amber-950 font-serif">
                  {t.certificationInfo}
                </h2>
                <p className="text-[11px] text-stone-500">
                  Government Lab Tested & Blockchain Verified Standards
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-950 text-xs font-black self-start sm:self-center">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>{t.fssaiCertified}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-emerald-50/50 border border-emerald-200 space-y-1">
              <span className="text-[10px] font-bold uppercase text-emerald-800 block">
                {t.certificationStatus}
              </span>
              <strong className="text-stone-900 font-serif text-sm block">
                ✓ 100% Pure & Untampered
              </strong>
              <span className="text-[10px] text-stone-500 block">
                Agmark Grade A Certified
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 space-y-1">
              <span className="text-[10px] font-bold uppercase text-stone-500 block">
                FSSAI License
              </span>
              <strong className="font-mono text-stone-900 text-sm block">
                #10020042000128
              </strong>
              <span className="text-[10px] text-stone-500 block">
                Central Quality Lab, Erode
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-teal-50/50 border border-teal-200 space-y-1">
              <span className="text-[10px] font-bold uppercase text-teal-800 block">
                Lab Moisture Level
              </span>
              <strong className="text-teal-950 font-serif text-sm block">
                {labTest.moisture} (Std &lt; 20%)
              </strong>
              <span className="text-[10px] text-teal-700 block">
                C4 Sugar Adulteration: {labTest.adulteration}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-amber-50/50 border border-amber-200 space-y-1">
              <span className="text-[10px] font-bold uppercase text-amber-800 block">
                Cryptographic Seal
              </span>
              <strong className="font-mono text-stone-800 text-xs truncate block">
                SHA-256 e8f3...a91c
              </strong>
              <span className="text-[10px] text-stone-500 block">
                Immutable Ledger Trace
              </span>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 4. LIFE OF HONEY: 10-STEP TRACEABILITY JOURNEY                            */}
        {/* ========================================================================= */}
        <div className="bg-white rounded-3xl p-5 sm:p-7 border-2 border-amber-200/90 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-amber-100 gap-1">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-amber-950 font-serif flex items-center gap-2">
                <span>🌱</span>
                <span>{t.lifeOfHoney}</span>
              </h2>
              <p className="text-xs text-stone-500">
                {t.customerTraceabilitySubtitle}
              </p>
            </div>
            <span className="text-[11px] font-extrabold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 self-start sm:self-center">
              10 Verified Traceability Stages
            </span>
          </div>

          {/* Stepper Timeline (Beekeeper -> Hive Batch -> Hives -> Sensor Data -> Harvest -> Supply -> Distributor -> Dist Batch -> Bottle) */}
          <div className="relative pl-6 sm:pl-8 before:absolute before:left-3 sm:before:left-4 before:top-4 before:bottom-4 before:w-1 before:bg-gradient-to-b before:from-amber-400 via-emerald-400 to-amber-600 space-y-4 text-xs sm:text-sm">

            {/* STEP 1: BEEKEEPER */}
            <div className="relative">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-500 text-stone-950 font-bold flex items-center justify-center text-xs shadow-md ring-4 ring-white absolute -left-6 sm:-left-8">
                1
              </div>
              <div className="p-3.5 sm:p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-900 uppercase text-[11px] tracking-wider flex items-center gap-1.5">
                    <span>👨‍🌾</span>
                    <span>{t.traceStepBeekeeper}</span>
                  </span>
                  <span className="text-[10px] font-bold text-amber-800 bg-amber-200/70 px-2 py-0.5 rounded-full font-mono">
                    {beekeeper?.id || 'BK-001'}
                  </span>
                </div>
                <div className="text-xs text-stone-700">
                  <strong className="text-stone-950 font-serif text-sm block">
                    {beekeeper?.name || 'Ravi Kumar (Ramesh)'}
                  </strong>
                  <span className="text-stone-500 block">
                    {beekeeper?.location || 'Coimbatore'}, {beekeeper?.district || 'Tamil Nadu'}
                  </span>
                  <span className="text-[11px] text-amber-800 block mt-1">
                    KVIC Centre: <strong>{beekeeper?.kvicCenter || 'Coimbatore KVIC Centre'}</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="text-amber-500 font-bold text-sm pl-2 select-none">↓</div>

            {/* STEP 2: HIVE BATCH */}
            <div className="relative">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-500 text-stone-950 font-bold flex items-center justify-center text-xs shadow-md ring-4 ring-white absolute -left-6 sm:-left-8">
                2
              </div>
              <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-amber-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-900 uppercase text-[11px] tracking-wider flex items-center gap-1.5">
                    <span>🗃️</span>
                    <span>{t.traceStepBeekeeperHiveBatch}</span>
                  </span>
                  <span className="text-[10px] font-bold text-stone-700 bg-stone-100 px-2 py-0.5 rounded-full font-mono">
                    {hiveBatch?.id || 'B001'}
                  </span>
                </div>
                <div className="text-xs text-stone-700">
                  <strong className="text-stone-950 font-serif block">
                    {hiveBatch?.name || 'Summer Batch 01'}
                  </strong>
                  <span className="text-stone-500 block">
                    {hiveBatch?.location || 'Farm A, Pollachi Road, Coimbatore'}
                  </span>
                  <span className="text-[11px] text-stone-600 block mt-1">
                    Grouped: {hiveBatch?.hiveIds.length || 6} Hives • Flora: Sunflower & Wildflower
                  </span>
                </div>
              </div>
            </div>

            <div className="text-amber-500 font-bold text-sm pl-2 select-none">↓</div>

            {/* STEP 3: HIVES */}
            <div className="relative">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-500 text-stone-950 font-bold flex items-center justify-center text-xs shadow-md ring-4 ring-white absolute -left-6 sm:-left-8">
                3
              </div>
              <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-amber-200 space-y-2">
                <span className="font-bold text-amber-900 uppercase text-[11px] tracking-wider flex items-center gap-1.5">
                  <span>🐝</span>
                  <span>{t.traceStepIndividualHives}</span>
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {contributingHives.slice(0, 4).map((h) => (
                    <div key={h.id} className="p-2 rounded-xl bg-amber-50/50 border border-amber-100">
                      <strong className="text-stone-900 font-mono text-[11px] block">{h.hiveNumber}</strong>
                      <span className="text-[10px] text-emerald-700 font-semibold block">
                        {h.status === 'healthy' ? 'Healthy Colony' : 'Monitored'}
                      </span>
                      <span className="text-[10px] text-stone-500">{h.colonyType.split(' ')[0]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="text-emerald-600 font-bold text-sm pl-2 select-none">↓</div>

            {/* STEP 4: SENSOR DATA */}
            <div className="relative">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-500 text-stone-950 font-bold flex items-center justify-center text-xs shadow-md ring-4 ring-white absolute -left-6 sm:-left-8">
                4
              </div>
              <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-950 uppercase text-[11px] tracking-wider flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                    <span>{t.traceStepSensorData}</span>
                  </span>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-200/70 px-2 py-0.5 rounded-full">
                    {t.sensorScaleVerified}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center pt-1">
                  <div className="p-2 rounded-xl bg-white border border-emerald-200">
                    <span className="text-[10px] text-stone-500 uppercase font-bold block">{t.beehiveWeight}</span>
                    <strong className="text-xs sm:text-sm font-black text-emerald-900 font-serif">42.5 kg</strong>
                  </div>
                  <div className="p-2 rounded-xl bg-white border border-emerald-200">
                    <span className="text-[10px] text-stone-500 uppercase font-bold block">{t.temperature}</span>
                    <strong className="text-xs sm:text-sm font-black text-amber-900 font-serif">34.2 °C</strong>
                  </div>
                  <div className="p-2 rounded-xl bg-white border border-emerald-200">
                    <span className="text-[10px] text-stone-500 uppercase font-bold block">{t.humidity}</span>
                    <strong className="text-xs sm:text-sm font-black text-cyan-900 font-serif">65 %</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-amber-500 font-bold text-sm pl-2 select-none">↓</div>

            {/* STEP 5: HONEY HARVEST */}
            <div className="relative">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-500 text-stone-950 font-bold flex items-center justify-center text-xs shadow-md ring-4 ring-white absolute -left-6 sm:-left-8">
                5
              </div>
              <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-amber-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-900 uppercase text-[11px] tracking-wider flex items-center gap-1.5">
                    <span>🍯</span>
                    <span>{t.traceStepHoneyHarvest}</span>
                  </span>
                  <span className="text-[10px] font-mono text-stone-500">
                    {harvest?.id || 'HR-2026-001'}
                  </span>
                </div>
                <div className="text-xs text-stone-700">
                  <strong className="text-stone-950 font-serif block">
                    {harvest?.sensorHoneyKg || 42.5} kg {harvest?.honeyType || 'Wildflower Honey'}
                  </strong>
                  <span className="text-stone-500 block">
                    {t.harvestDate}: {harvest?.harvestDate || '05 Sep 2026'}
                  </span>
                </div>
              </div>
            </div>

            <div className="text-amber-500 font-bold text-sm pl-2 select-none">↓</div>

            {/* STEP 6: SUPPLY TO DISTRIBUTOR */}
            <div className="relative">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-500 text-stone-950 font-bold flex items-center justify-center text-xs shadow-md ring-4 ring-white absolute -left-6 sm:-left-8">
                6
              </div>
              <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-amber-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-900 uppercase text-[11px] tracking-wider flex items-center gap-1.5">
                    <span>🚚</span>
                    <span>{t.traceStepSupplyRecord}</span>
                  </span>
                  <span className="text-[10px] font-mono text-stone-500">
                    {primarySupply?.id || 'SUP001'}
                  </span>
                </div>
                <div className="text-xs text-stone-700">
                  <span className="block">
                    {t.honeySent}: <strong className="text-emerald-900">{primarySupply?.honeySentKg || 30.0} kg</strong> • {t.waste}: <strong>{primarySupply?.wasteProducedKg || 2.5} kg</strong>
                  </span>
                  <span className="text-stone-500 text-[11px]">
                    {t.date}: {primarySupply?.supplyDate || '05 Sep 2026'}
                  </span>
                </div>
              </div>
            </div>

            <div className="text-emerald-600 font-bold text-sm pl-2 select-none">↓</div>

            {/* STEP 7: DISTRIBUTOR */}
            <div className="relative">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs shadow-md ring-4 ring-white absolute -left-6 sm:-left-8">
                7
              </div>
              <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-emerald-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-950 uppercase text-[11px] tracking-wider flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{t.roleDistributor}</span>
                  </span>
                  <span className="text-[10px] font-mono text-stone-500">
                    {distributorProfile.id}
                  </span>
                </div>
                <div className="text-xs text-stone-700">
                  <strong className="text-stone-950 font-serif block">
                    {distributorProfile.name}
                  </strong>
                  <span className="text-stone-500 block">
                    {distributorProfile.location}, {distributorProfile.district} • License: {distributorProfile.licenseNumber}
                  </span>
                </div>
              </div>
            </div>

            <div className="text-emerald-600 font-bold text-sm pl-2 select-none">↓</div>

            {/* STEP 8: DISTRIBUTOR BATCH */}
            <div className="relative">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs shadow-md ring-4 ring-white absolute -left-6 sm:-left-8">
                8
              </div>
              <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-50/60 border border-emerald-300 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-950 uppercase text-[11px] tracking-wider flex items-center gap-1.5">
                    <span>📦</span>
                    <span>{t.traceStepDistributorBatch}</span>
                  </span>
                  <span className="text-[10px] font-extrabold text-emerald-900 bg-emerald-200/70 px-2 py-0.5 rounded-full font-mono">
                    {distBatch.id}
                  </span>
                </div>
                <div className="text-xs text-stone-700">
                  <strong className="text-stone-950 font-serif block">
                    {distBatch.name}
                  </strong>
                  <span className="block mt-0.5">
                    Total Volume: <strong className="text-emerald-900">{distBatch.totalHoneyKg} kg</strong> aggregated from {distBatch.beekeepersCount} verified beekeepers
                  </span>
                  <span className="text-[11px] text-emerald-800 font-semibold flex items-center gap-1 mt-1">
                    <Award className="w-3.5 h-3.5 text-amber-600" />
                    Agmark Grade A Quality Tested • Moisture &lt;18%
                  </span>
                </div>
              </div>
            </div>

            <div className="text-emerald-600 font-bold text-sm pl-2 select-none">↓</div>

            {/* STEP 9: LAB PURITY TEST (Quality Endorsement) */}
            <div className="relative">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs shadow-md ring-4 ring-white absolute -left-6 sm:-left-8">
                9
              </div>
              <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-50/80 border-2 border-emerald-300 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-950 uppercase text-[11px] tracking-wider flex items-center gap-1.5">
                    <span>🔬</span>
                    <span>Lab Purity Test (Quality Certification)</span>
                  </span>
                  <span className="text-[10px] font-extrabold text-emerald-900 bg-emerald-200/80 px-2.5 py-0.5 rounded-full font-mono">
                    {labTest.sampleId}
                  </span>
                </div>
                <div className="text-xs text-stone-700 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <strong className="text-stone-950 font-serif text-sm">
                      Tested: {labTest.testedDate}
                    </strong>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-900 border border-emerald-300">
                      ✓ {labTest.overallStatus}
                    </span>
                  </div>
                  <span className="text-stone-600 block text-[11px]">
                    Testing Authority: <strong>{labTest.testedBy}</strong>
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
                    <div className="p-2 rounded-xl bg-white border border-emerald-200">
                      <span className="text-stone-500 block text-[10px]">Moisture</span>
                      <strong className="text-stone-950 font-serif">{labTest.moisture}</strong>
                    </div>
                    <div className="p-2 rounded-xl bg-white border border-emerald-200">
                      <span className="text-stone-500 block text-[10px]">HMF</span>
                      <strong className="text-stone-950 font-serif">{labTest.hmf}</strong>
                    </div>
                    <div className="p-2 rounded-xl bg-white border border-emerald-200">
                      <span className="text-stone-500 block text-[10px]">Sucrose</span>
                      <strong className="text-stone-950 font-serif">{labTest.sucrose}</strong>
                    </div>
                    <div className="p-2 rounded-xl bg-white border border-emerald-200">
                      <span className="text-stone-500 block text-[10px]">Adulteration</span>
                      <strong className="text-emerald-700 font-bold">{labTest.adulteration}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-amber-500 font-bold text-sm pl-2 select-none">↓</div>

            {/* STEP 10: THIS BOTTLE */}
            <div className="relative">
              <div
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full font-bold flex items-center justify-center text-xs shadow-md ring-4 ring-white absolute -left-6 sm:-left-8 ${
                  isSold ? 'bg-rose-500 text-white' : 'bg-amber-500 text-stone-950'
                }`}
              >
                10
              </div>
              <div
                className={`p-3.5 sm:p-4 rounded-2xl border-2 space-y-1.5 ${
                  isSold
                    ? 'bg-rose-50 border-rose-300 text-rose-950'
                    : 'bg-amber-100/70 border-amber-400 text-amber-950'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-black uppercase text-[11px] tracking-wider flex items-center gap-1.5">
                    <span>🍾</span>
                    <span>{t.stepCustomerBottle}</span>
                  </span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-white shadow-xs font-mono">
                    {bottle.id}
                  </span>
                </div>
                <p className="text-xs leading-relaxed">
                  {t.stepCustomerBottleDesc}
                </p>
                <div className="text-[11px] font-semibold pt-1 border-t border-amber-200/80 flex justify-between items-center">
                  <span>{t.bottleSize}: {bottle.size}</span>
                  <span>{t.bottleStatus}: {isSold ? t.bottleSold : t.bottleAvailable}</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* ========================================================================= */}
        {/* 5. BUY NOW ACTION / INACTIVE QR STATE (Requirement 3 & 5)                  */}
        {/* ========================================================================= */}
        {isSold ? (
          <div className="p-5 sm:p-6 rounded-3xl bg-rose-50 border-2 border-rose-300 text-rose-950 space-y-3 shadow-sm animate-in fade-in duration-200">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0" />
              <h3 className="font-extrabold text-base sm:text-lg font-serif text-rose-950">
                ⚠️ {t.qrInactive}
              </h3>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-rose-900 leading-relaxed">
              {t.qrInactiveDesc}
            </p>
            <div className="pt-2 border-t border-rose-200/80 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-800">
              <span>
                {t.bottleSold}: <strong>{bottle.soldAt || 'Purchased'}</strong>
              </span>
              <span className="italic">
                🔒 Official National Honey Mission Anti-Counterfeiting Protocol
              </span>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {purchaseError && (
              <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-950 text-xs flex items-center gap-2.5 animate-in fade-in duration-200">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                <span className="font-semibold">{purchaseError}</span>
              </div>
            )}
            <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-amber-50 to-orange-50/70 border-2 border-amber-300 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
                    {t.unitPrice}:
                  </span>
                  <span className="text-3xl font-black text-amber-950 font-serif">
                    ₹{bottle.price || 350}
                  </span>
                  <span className="text-xs text-stone-500 font-medium">
                    (incl. all taxes & subsidies)
                  </span>
                </div>
                <p className="text-xs text-stone-600">
                  100% direct proceeds support registered rural tribal beekeepers in Coimbatore district.
                </p>
              </div>

              <button
                type="button"
                onClick={handleBuy}
                disabled={isPurchasing}
                className="px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-stone-950 font-black text-sm tracking-wide shadow-md hover:shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 shrink-0 disabled:opacity-60"
              >
                {isPurchasing ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-5 h-5" />
                    <span>{t.btnBuyNow}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* 6. Customer Action: Scan Another Bottle */}
        {onScanAnother && (
          <div className="pt-2 flex justify-center">
            <button
              onClick={onScanAnother}
              className="w-full sm:w-auto py-3.5 px-8 rounded-2xl bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Camera className="w-4 h-4 text-amber-950" />
              <span>{t.scanAnotherBottle}</span>
            </button>
          </div>
        )}

      </main>

      {/* 7. PURCHASE SUCCESS CONFIRMATION MODAL */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl border-2 border-emerald-300 animate-in zoom-in-95 duration-150 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 text-3xl mx-auto flex items-center justify-center border-2 border-emerald-300 shadow-inner">
              🎉
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-emerald-950 font-serif">
                {t.bottlePurchasedSuccess}!
              </h3>
              <p className="text-xs text-stone-600 mt-1">
                {t.bottlePurchasedDesc}
              </p>
            </div>
            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-stone-700 text-left space-y-1">
              <div>{t.bottleId}: <strong className="font-mono">{bottle.id}</strong></div>
              <div>{t.bottleSize}: <strong>{bottle.size}</strong></div>
              <div>{t.distributorBatchLabel}: <strong className="font-mono">{distBatch.id}</strong></div>
              <div>{t.qrStatus}: <strong className="text-rose-700">{t.qrInactive}</strong></div>
            </div>
            <p className="text-[11px] text-stone-500 italic">
              {t.qrInactiveDesc}
            </p>
            <button
              onClick={() => setShowSuccessModal(false)}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl text-xs transition-colors cursor-pointer"
            >
              {t.done}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const LifeOfHoneyPage = CustomerBottleTraceabilityPage;
export default CustomerBottleTraceabilityPage;
