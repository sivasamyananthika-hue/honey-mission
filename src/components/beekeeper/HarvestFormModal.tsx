import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { translateLocation } from '../../data/translations';
import { HarvestRecord } from '../../types';
import { ArrowLeft, CheckCircle2, Radio, Scale, Calendar, ArrowRight, Layers, MapPin } from 'lucide-react';
import { HoneycombBg } from '../common/HoneycombBg';
import confetti from 'canvas-confetti';

export const HarvestFormModal: React.FC = () => {
  const { batches, recordBatchHarvest, setBeekeeperTab } = useAppState();
  const { t } = useLanguage();

  const [selectedBatchId, setSelectedBatchId] = useState<string>(batches[0]?.id || 'B001');
  const [harvestDate, setHarvestDate] = useState('06 September 2026');
  const [honeyType, setHoneyType] = useState('Wildflower Honey');

  const [createdRecord, setCreatedRecord] = useState<HarvestRecord | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Active selected batch
  const currentBatch = batches.find((b) => b.id === selectedBatchId) || batches[0];
  const sensorHoney = currentBatch ? currentBatch.sensorTotalHoneyKg : 42.5;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const record = recordBatchHarvest({
      batchId: selectedBatchId,
      harvestDate,
      honeyType,
    });

    setCreatedRecord(record);
    setShowSuccessModal(true);

    try {
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#F59E0B', '#D97706', '#16A34A', '#FCD34D']
      });
    } catch (err) {
      // safe
    }
  };

  return (
    <div className="relative pb-24 md:pb-12 min-h-screen bg-[#FFFDF7]">
      <HoneycombBg />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 space-y-6">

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
              <span className="text-2xl">🍯</span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-950 font-serif tracking-tight">
                {t.recordHarvest}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
              {t.measuredBySensorNotice}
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
            className="py-2 px-3.5 font-bold text-xs sm:text-sm rounded-2xl bg-amber-500 text-amber-950 shadow-xs transition-all cursor-pointer whitespace-nowrap"
          >
            🍯 {t.recordHarvest}
          </button>
          <button
            onClick={() => setBeekeeperTab('supply-chain')}
            className="py-2 px-3.5 font-bold text-xs sm:text-sm rounded-2xl text-stone-600 hover:bg-amber-100/60 hover:text-amber-950 transition-all cursor-pointer whitespace-nowrap"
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

        {/* 3. RECORD HARVEST FORM */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-amber-300 shadow-md space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Step 1: Select Batch (NOT individual hive) */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-950">
                1. {t.selectBatch}
              </label>
              <select
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-amber-200 bg-amber-50/50 text-stone-900 font-bold text-sm focus:border-amber-500 focus:bg-white focus:outline-none transition-colors cursor-pointer"
              >
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.id} — {b.name} ({b.hiveIds.length} {t.hivesNav} • {b.sensorTotalHoneyKg} kg)
                  </option>
                ))}
              </select>

              {/* Batch Metadata Card */}
              {currentBatch && (
                <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 text-xs space-y-1.5">
                  <div className="flex justify-between items-center text-stone-600">
                    <span>{t.contributingHives}:</span>
                    <strong className="font-mono text-amber-950">
                      {currentBatch.hiveIds.join(', ')} ({currentBatch.hiveIds.length} {t.hivesNav})
                    </strong>
                  </div>
                  <div className="flex justify-between items-center text-stone-600">
                    <span>{t.farmLocationLabel}:</span>
                    <span className="font-semibold text-stone-800">{translateLocation(currentBatch.location, t)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Step 2: Sensor-Derived Honey Harvested (READ-ONLY) */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-950">
                2. {t.honeyHarvestedSensorStep}
              </label>
              <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-stone-500 uppercase block">
                    {t.automatedScaleReading}
                  </span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="text-3xl font-black text-amber-950 font-serif">
                      {sensorHoney.toFixed(1)}
                    </span>
                    <span className="text-sm font-bold text-amber-800">kg</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full border border-emerald-300">
                    <Radio className="w-3 h-3 text-emerald-600 animate-pulse" />
                    {t.sensorReadOnlyBadge}
                  </span>
                  <span className="text-[10px] text-stone-400 block mt-1">
                    {t.manualEntryDisabled}
                  </span>
                </div>
              </div>
            </div>

            {/* Step 3: Honey Type & Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  {t.honeyVarietyLabel}
                </label>
                <select
                  value={honeyType}
                  onChange={(e) => setHoneyType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 font-semibold text-stone-900"
                >
                  <option value="Wildflower Honey">{t.varietyWildflower}</option>
                  <option value="Mustard Flower Honey">{t.varietyMustard}</option>
                  <option value="Sunflower Honey">{t.varietySunflower}</option>
                  <option value="Eucalyptus Honey">{t.varietyEucalyptus}</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  {t.harvestDate}
                </label>
                <input
                  type="text"
                  value={harvestDate}
                  onChange={(e) => setHarvestDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 font-semibold text-stone-900"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-4 px-6 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-98 text-amber-950 font-extrabold text-base shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>🍯</span>
              <span>{t.saveHarvest} ({sensorHoney.toFixed(1)} kg)</span>
            </button>
          </form>
        </div>

      </div>

      {/* SUCCESS CONFIRMATION MODAL */}
      {showSuccessModal && createdRecord && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border-2 border-emerald-400 animate-in fade-in zoom-in-95 duration-150 text-center space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-800 flex items-center justify-center text-3xl mx-auto shadow-inner">
              🎉
            </div>
            <div>
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-bold text-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                {t.harvestLoggedSuccessTitle}
              </span>
              <h3 className="text-xl font-bold text-stone-900 font-serif mt-2">
                Batch #{createdRecord.batchId}
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                {createdRecord.honeyType} • {translateLocation(createdRecord.location, t)}
              </p>
            </div>

            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200">
              <span className="text-[10px] uppercase font-bold text-emerald-800 block">
                {t.totalHoneyYieldProduced}
              </span>
              <span className="text-3xl font-black text-emerald-950 font-serif block mt-0.5">
                {createdRecord.sensorHoneyKg.toFixed(1)} kg
              </span>
              <span className="text-[11px] text-stone-500 block mt-1">
                {t.measuredViaIotNotice}
              </span>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => {
                  setShowSuccessModal(false);
                  setBeekeeperTab('supply-chain');
                }}
                className="flex-1 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-2xl text-xs shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>🚚</span>
                <span>{t.supplyToSupplyChain}</span>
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
