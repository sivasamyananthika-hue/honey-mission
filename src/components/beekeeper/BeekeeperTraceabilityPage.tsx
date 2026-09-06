import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { translateLocation } from '../../data/translations';
import { HoneycombBg } from '../common/HoneycombBg';
import { ArrowLeft, CheckCircle2, QrCode, ShieldCheck, Radio } from 'lucide-react';

export const BeekeeperTraceabilityPage: React.FC = () => {
  const { batches, hives, harvests, supplies, distributorBatches, setBeekeeperTab } = useAppState();
  const { t } = useLanguage();

  const [selectedBatchId, setSelectedBatchId] = useState<string>(batches[0]?.id || 'B001');

  const currentBatch = batches.find((b) => b.id === selectedBatchId) || batches[0];
  const batchHives = hives.filter((h) => currentBatch?.hiveIds.includes(h.id));
  const batchHarvest = harvests.find((h) => h.batchId === currentBatch?.id) || harvests[0];
  const batchSupply = supplies.find((s) => s.sourceBatchId === currentBatch?.id) || supplies[0];

  const getHoneyTypeLabel = (type?: string) => {
    if (!type || type === 'Wildflower Honey' || type.includes('Wildflower')) return t.varietyWildflower;
    if (type === 'Mustard Flower Honey' || type.includes('Mustard')) return t.varietyMustard;
    if (type === 'Sunflower Honey' || type.includes('Sunflower')) return t.varietySunflower;
    if (type === 'Eucalyptus Honey' || type.includes('Eucalyptus')) return t.varietyEucalyptus;
    return type;
  };

  return (
    <div className="relative pb-24 md:pb-12 min-h-screen bg-[#FFFDF7]">
      <HoneycombBg />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
        {/* Navigation & Header */}
        <div className="flex items-center justify-between gap-3">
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
                <span className="text-2xl">🔗</span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-950 font-serif tracking-tight">
                  {t.sourceTraceability}
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
                {t.traceHoneyJourney}
              </p>
            </div>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            {t.sensorScaleVerified}
          </span>
        </div>

        {/* Batch Selector Pills */}
        <div className="bg-white rounded-2xl p-2 border border-amber-200 shadow-xs flex gap-2 overflow-x-auto">
          {batches.map((b) => (
            <button
              key={b.id}
              onClick={() => setSelectedBatchId(b.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
                selectedBatchId === b.id
                  ? 'bg-amber-500 text-amber-950 shadow-xs'
                  : 'text-stone-600 hover:bg-amber-50 hover:text-amber-900'
              }`}
            >
              <span>📦</span>
              <span>{b.name}</span>
              <span className="font-mono text-[10px] opacity-80">({b.id})</span>
            </button>
          ))}
        </div>

        {/* Honey Journey Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-amber-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-amber-100">
            <div>
              <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300">
                {t.batchId} #{currentBatch?.id}
              </span>
              <h2 className="text-xl font-bold text-stone-900 font-serif mt-1">
                {currentBatch?.name}
              </h2>
              <p className="text-xs text-stone-500">{currentBatch?.location ? translateLocation(currentBatch.location, t) : ''}</p>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-900">
                <QrCode className="w-5 h-5" />
              </div>
              <div className="text-right">
                <span className="text-[10px] text-stone-500 block uppercase font-bold">{t.traceability}</span>
                <span className="font-mono font-bold text-xs text-amber-900">HM-2026-{currentBatch?.id}</span>
              </div>
            </div>
          </div>

          {/* Vertical Steps */}
          <div className="space-y-4 relative before:absolute before:left-5 before:top-4 before:bottom-4 before:w-0.5 before:bg-amber-200 pl-2">
            
            {/* Step 1: Hive IoT Sensors */}
            <div className="relative flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-amber-500 text-amber-950 flex items-center justify-center text-lg font-bold ring-4 ring-white shadow-xs shrink-0 z-10">
                🐝
              </div>
              <div className="flex-1 p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900">
                    {t.step1Telemetry}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                    <Radio className="w-3 h-3 animate-pulse" /> {t.sensorTelemetry}
                  </span>
                </div>
                <p className="text-xs font-semibold text-stone-800">
                  {batchHives.length} {t.monitoredWithScales}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {batchHives.map((h) => (
                    <span
                      key={h.id}
                      className="px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-stone-800 text-xs font-mono font-bold"
                    >
                      {h.hiveNumber}: {h.hiveWeightKg} kg
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Step 2: Batch Aggregation */}
            <div className="relative flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-amber-500 text-amber-950 flex items-center justify-center text-lg font-bold ring-4 ring-white shadow-xs shrink-0 z-10">
                📦
              </div>
              <div className="flex-1 p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900">
                    {t.step2BatchAggregated}
                  </span>
                  <span className="text-xs font-bold text-stone-600">
                    {currentBatch?.creationDate}
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <strong className="text-stone-900 text-sm">{currentBatch?.name}</strong>
                  <span className="text-base font-extrabold text-amber-950 font-serif">
                    {currentBatch?.sensorTotalHoneyKg} kg
                  </span>
                </div>
                <p className="text-xs text-stone-600">
                  {t.details}: {currentBatch?.notes}
                </p>
              </div>
            </div>

            {/* Step 3: Harvest Recorded */}
            <div className="relative flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-amber-500 text-amber-950 flex items-center justify-center text-lg font-bold ring-4 ring-white shadow-xs shrink-0 z-10">
                🍯
              </div>
              <div className="flex-1 p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900">
                    {t.step3HarvestLogged}
                  </span>
                  <span className="text-xs font-bold text-stone-600">
                    {batchHarvest?.harvestDate || '05 Sep 2026'}
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <strong className="text-stone-900 text-sm">
                    {getHoneyTypeLabel(batchHarvest?.honeyType)}
                  </strong>
                  <span className="text-base font-extrabold text-emerald-800 font-serif">
                    {batchHarvest?.sensorHoneyKg || currentBatch?.sensorTotalHoneyKg} kg
                  </span>
                </div>
                <span className="text-[11px] text-emerald-700 font-semibold block">
                  ✓ {t.measuredViaIotNotice}
                </span>
              </div>
            </div>

            {/* Step 4: Supply to Distributors */}
            <div className="relative flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center text-lg font-bold ring-4 ring-white shadow-xs shrink-0 z-10">
                🚚
              </div>
              <div className="flex-1 p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-900">
                    {t.step4Dispatched}
                  </span>
                  <span className="text-xs font-bold text-stone-600">
                    {batchSupply?.supplyDate || '05 Sep 2026'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 bg-white rounded-xl border border-emerald-200">
                    <span className="text-[10px] text-stone-500 block uppercase font-bold">{t.honeySent}</span>
                    <strong className="text-emerald-950 text-sm">{batchSupply?.honeySentKg || 40.0} kg</strong>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-emerald-200">
                    <span className="text-[10px] text-stone-500 block uppercase font-bold">{t.combWaxWasteLabel}</span>
                    <strong className="text-stone-700 text-sm">{batchSupply?.wasteProducedKg || 2.5} kg</strong>
                  </div>
                </div>
                <p className="text-xs text-stone-600">
                  {t.distributorBatches}: <strong className="font-mono text-emerald-900">#{batchSupply?.distributorBatchId || 'D001'}</strong>
                </p>
              </div>
            </div>

            {/* Step 5: Quality & Certification */}
            <div className="relative flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-emerald-700 text-white flex items-center justify-center text-lg font-bold ring-4 ring-white shadow-xs shrink-0 z-10">
                🔬
              </div>
              <div className="flex-1 p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-300 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-900">
                    {t.step5QualityTesting}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-200 text-emerald-950 font-bold text-[10px]">
                    {t.agmarkGradeA}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-xs font-bold text-stone-900">
                    {t.purityReport}
                  </span>
                </div>
                <p className="text-[11px] text-stone-600">
                  {t.testingLabDesc}
                </p>
              </div>
            </div>

          </div>

          {/* Bottom Action */}
          <div className="pt-4 border-t border-amber-100 flex justify-end">
            <button
              onClick={() => setBeekeeperTab('dashboard')}
              className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold text-xs sm:text-sm shadow-sm transition-all cursor-pointer"
            >
              {t.backToDashboard}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
