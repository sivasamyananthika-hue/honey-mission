import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { HoneySupplyRecord } from '../../types';
import { ArrowLeft, CheckCircle2, AlertCircle, Scale, Trash2, Send, Radio, Truck } from 'lucide-react';
import { HoneycombBg } from '../common/HoneycombBg';
import confetti from 'canvas-confetti';

export const SupplyChainPage: React.FC = () => {
  const { harvests, batches, supplies, submitSupplyToSupplyChain, setBeekeeperTab } = useAppState();
  const { t } = useLanguage();

  // Pick first harvest or default
  const [selectedHarvestId, setSelectedHarvestId] = useState<string>(
    harvests[0]?.id || 'HR-2026-001'
  );

  const currentHarvest = harvests.find((h) => h.id === selectedHarvestId) || harvests[0];
  const currentBatch = batches.find((b) => b.id === currentHarvest?.batchId) || batches[0];

  const availableHoney = currentHarvest ? currentHarvest.sensorHoneyKg : 42.5;

  const [honeySent, setHoneySent] = useState<string>('40.0');
  const [wasteProduced, setWasteProduced] = useState<string>('2.5');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [submittedSupply, setSubmittedSupply] = useState<HoneySupplyRecord | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Numeric parsing
  const sentNum = parseFloat(honeySent) || 0;
  const wasteNum = parseFloat(wasteProduced) || 0;

  const handleSentChange = (val: string) => {
    setHoneySent(val);
    setErrorMsg(null);
  };

  const handleWasteChange = (val: string) => {
    setWasteProduced(val);
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (sentNum <= 0) {
      setErrorMsg(t.errPositiveNumbers);
      return;
    }

    if (sentNum > availableHoney) {
      setErrorMsg(t.errAmountExceedsAvailable);
      return;
    }

    if (sentNum + wasteNum > availableHoney + 0.05) {
      setErrorMsg(t.errWasteExceedsAvailable);
      return;
    }

    const supply = submitSupplyToSupplyChain({
      harvestRecordId: currentHarvest.id,
      batchId: currentBatch.id,
      honeySentKg: sentNum,
      wasteProducedKg: wasteNum,
    });

    setSubmittedSupply(supply);
    setShowSuccessModal(true);

    try {
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#16A34A', '#F59E0B', '#10B981']
      });
    } catch (err) {
      // safe
    }
  };

  return (
    <div className="relative pb-24 md:pb-12 min-h-screen bg-[#FFFDF7]">
      <HoneycombBg />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 space-y-6">

        {/* 1. HEADER */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setBeekeeperTab('dashboard')}
            className="p-2.5 rounded-2xl bg-white border border-amber-200 text-stone-700 hover:bg-amber-50 transition-colors cursor-pointer shadow-xs"
            title={t.back}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">🚚</span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-950 font-serif tracking-tight">
                {t.supplyToSupplyChain}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
              {t.dispatchVerifiedLots}
            </p>
          </div>
        </div>

        {/* 2. SUB-NAVIGATION PILLS */}
        <div className="flex border-b border-amber-200/80 gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setBeekeeperTab('dashboard')}
            className="py-2 px-3.5 font-bold text-xs sm:text-sm rounded-2xl text-stone-600 hover:bg-amber-100/60 hover:text-amber-950 transition-all cursor-pointer whitespace-nowrap"
          >
            🏠 {t.home}
          </button>
          <button
            onClick={() => setBeekeeperTab('hives')}
            className="py-2 px-3.5 font-bold text-xs sm:text-sm rounded-2xl text-stone-600 hover:bg-amber-100/60 hover:text-amber-950 transition-all cursor-pointer whitespace-nowrap"
          >
            🐝 {t.myBeeHives}
          </button>
          <button
            onClick={() => setBeekeeperTab('batches')}
            className="py-2 px-3.5 font-bold text-xs sm:text-sm rounded-2xl text-stone-600 hover:bg-amber-100/60 hover:text-amber-950 transition-all cursor-pointer whitespace-nowrap"
          >
            🗂️ {t.myHiveBatches}
          </button>
          <button
            onClick={() => setBeekeeperTab('harvest')}
            className="py-2 px-3.5 font-bold text-xs sm:text-sm rounded-2xl text-stone-600 hover:bg-amber-100/60 hover:text-amber-950 transition-all cursor-pointer whitespace-nowrap"
          >
            🍯 {t.recordHarvest}
          </button>
          <button
            onClick={() => setBeekeeperTab('supply-chain')}
            className="py-2 px-3.5 font-bold text-xs sm:text-sm rounded-2xl bg-amber-500 text-amber-950 shadow-xs transition-all cursor-pointer whitespace-nowrap"
          >
            🚚 {t.supplyToSupplyChain}
          </button>
          <button
            onClick={() => setBeekeeperTab('traceability')}
            className="py-2 px-3.5 font-bold text-xs sm:text-sm rounded-2xl text-stone-600 hover:bg-amber-100/60 hover:text-amber-950 transition-all cursor-pointer whitespace-nowrap"
          >
            🔗 {t.traceability}
          </button>
        </div>

        {/* 3. SIMPLE SUPPLY FORM (As specified: Available Honey, Honey to Send, Waste Produced, Send Button) */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-emerald-300 shadow-md space-y-6">

          {/* Harvest Lot Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">
              {t.selectHarvestBatch}
            </label>
            <select
              value={selectedHarvestId}
              onChange={(e) => setSelectedHarvestId(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border-2 border-stone-200 bg-stone-50 font-semibold text-stone-900 text-sm focus:border-emerald-500 focus:bg-white focus:outline-none transition-colors cursor-pointer"
            >
              {harvests.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.id} — {t.batchId} {h.batchId} ({h.batchName}) • {h.sensorHoneyKg} kg ({t.availableHoneyLabel})
                </option>
              ))}
            </select>
          </div>

          {/* Validation Error Message */}
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2.5 animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span className="font-semibold">{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* 1. AVAILABLE HONEY (Sensor-Derived / Read-Only) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600">
                  {t.availableHoneyLabel}
                </label>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                  {t.sensorReadOnlyBadge}
                </span>
              </div>
              <div className="w-full px-4 py-3.5 rounded-2xl border-2 border-emerald-200 bg-emerald-50/60 flex items-center justify-between">
                <span className="text-xl sm:text-2xl font-black text-emerald-950 font-serif">
                  {availableHoney.toFixed(1)} kg
                </span>
                <span className="text-xs text-emerald-800 font-semibold flex items-center gap-1">
                  <Radio className="w-3 h-3 text-emerald-600 animate-pulse" />
                  {t.sensorScaleVerified}
                </span>
              </div>
            </div>

            {/* 2. HONEY TO SEND (Manual Input) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                {t.honeyToSendLabel}
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                max={availableHoney}
                required
                value={honeySent}
                onChange={(e) => handleSentChange(e.target.value)}
                placeholder="e.g. 40.0"
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-stone-300 bg-stone-50 text-stone-900 font-bold text-lg focus:border-emerald-500 focus:bg-white focus:outline-none transition-colors"
              />
            </div>

            {/* 3. WASTE PRODUCED (Manual Input) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                  {t.combWaxWasteLabel}
                </label>
                <span className="text-[11px] text-stone-400">(kg)</span>
              </div>
              <input
                type="number"
                step="0.1"
                min="0"
                value={wasteProduced}
                onChange={(e) => handleWasteChange(e.target.value)}
                placeholder="e.g. 2.5"
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-stone-300 bg-stone-50 text-stone-900 font-bold text-lg focus:border-emerald-500 focus:bg-white focus:outline-none transition-colors"
              />
            </div>

            {/* 4. SEND TO DISTRIBUTOR BUTTON */}
            <button
              type="submit"
              className="w-full py-4 px-6 rounded-2xl bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white font-extrabold text-base shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>🚚</span>
              <span>{t.sendToDistributorBtn}</span>
            </button>
          </form>

        </div>

        {/* 4. PREVIOUS SUPPLIES LIST (Clean, Simple History) */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-amber-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-amber-100">
            <h2 className="text-xs font-bold uppercase tracking-wider text-amber-950">
              {t.previousHoneyDispatches} ({supplies.length})
            </h2>
            <span className="text-[11px] text-stone-500">{t.supplyToSupplyChain}</span>
          </div>

          <div className="space-y-2">
            {supplies.map((s) => (
              <div
                key={s.id}
                className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-amber-950 bg-amber-100 px-2 py-0.5 rounded">
                      {s.id}
                    </span>
                    <strong className="text-stone-900 font-serif">{s.sourceBatchName}</strong>
                    <span className="text-stone-500 text-[11px]">({s.sourceBatchId})</span>
                  </div>
                  <span className="text-[11px] text-stone-500 block mt-0.5">
                    {t.dispatchedToDistributor}: {s.supplyDate} • {s.honeyType}
                  </span>
                </div>

                <div className="text-right shrink-0">
                  <strong className="text-sm font-black text-emerald-800 block">
                    {s.honeySentKg} kg
                  </strong>
                  <span className="text-[10px] text-stone-500">
                    {t.waste}: {s.wasteProducedKg} kg
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* SUCCESS MODAL */}
      {showSuccessModal && submittedSupply && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border-2 border-emerald-400 animate-in fade-in zoom-in-95 duration-150 text-center space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-800 flex items-center justify-center text-3xl mx-auto shadow-inner">
              🚚
            </div>
            <div>
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-bold text-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                {t.dispatchedToDistributor}
              </span>
              <h3 className="text-xl font-bold text-stone-900 font-serif mt-2">
                {t.traceStepSupplyRecord} #{submittedSupply.id}
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                {t.sourceBatch}: {submittedSupply.sourceBatchId} ({submittedSupply.honeyType})
              </p>
            </div>

            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 grid grid-cols-2 gap-2 text-center">
              <div>
                <span className="text-[10px] uppercase font-bold text-stone-500 block">{t.honeySent}</span>
                <span className="text-2xl font-black text-emerald-950 font-serif block">
                  {submittedSupply.honeySentKg} kg
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-stone-500 block">{t.waste}</span>
                <span className="text-2xl font-black text-stone-700 font-serif block">
                  {submittedSupply.wasteProducedKg} kg
                </span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => {
                  setShowSuccessModal(false);
                  setBeekeeperTab('traceability');
                }}
                className="flex-1 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-2xl text-xs shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>🔗</span>
                <span>{t.traceHoneyJourney}</span>
              </button>

              <button
                onClick={() => {
                  setShowSuccessModal(false);
                  setBeekeeperTab('dashboard');
                }}
                className="px-4 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-2xl text-xs transition-colors cursor-pointer"
              >
                {t.backToDashboard}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
