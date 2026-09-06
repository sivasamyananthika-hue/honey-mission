import React from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { translateLocation } from '../../data/translations';
import { ArrowLeft, Plus, Radio, Layers, CheckCircle2, ArrowRight } from 'lucide-react';
import { HoneycombBg } from '../common/HoneycombBg';

export const BatchListPage: React.FC = () => {
  const { batches, setBeekeeperTab } = useAppState();
  const { t } = useLanguage();

  return (
    <div className="relative pb-24 md:pb-12 min-h-screen bg-[#FFFDF7]">
      <HoneycombBg />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 space-y-6">

        {/* 1. HEADER & ACTIONS */}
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
                <span className="text-2xl">🗂️</span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-950 font-serif tracking-tight">
                  {t.myHiveBatches}
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
                {batches.length} {t.myHiveBatches} • {t.automatedScaleReading}
              </p>
            </div>
          </div>

          <button
            onClick={() => setBeekeeperTab('create-batch')}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold rounded-2xl shadow-sm transition-all cursor-pointer text-xs sm:text-sm active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>{t.createBatch}</span>
          </button>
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
            className="py-2 px-3.5 font-bold text-xs sm:text-sm rounded-2xl bg-amber-500 text-amber-950 shadow-xs transition-all cursor-pointer whitespace-nowrap"
          >
            🗂️ {t.myHiveBatches} ({batches.length})
          </button>
          <button
            onClick={() => setBeekeeperTab('harvest')}
            className="py-2 px-3.5 font-bold text-xs sm:text-sm rounded-2xl text-stone-600 hover:bg-amber-100/60 hover:text-amber-950 transition-all cursor-pointer whitespace-nowrap"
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

        {/* 3. SIMPLE LIST OF HIVE BATCHES */}
        <div className="space-y-4">
          {batches.map((batch) => {
            const isHarvested = batch.harvestStatus === 'Harvested';
            return (
              <div
                key={batch.id}
                className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-amber-200 hover:border-amber-400 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-5 group"
              >
                {/* Left: Batch ID, Name, Hives */}
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-xs px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-950 border border-amber-300">
                      #{batch.id}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        isHarvested
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-amber-100 text-amber-900 border border-amber-300'
                      }`}
                    >
                      {isHarvested ? `✓ ${t.harvestRecordedSuccess}` : `🟡 ${t.statusReadyForSupply}`}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-stone-900 font-serif">
                      {batch.name}
                    </h2>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {translateLocation(batch.location, t)} • {t.date}: {batch.creationDate}
                    </p>
                  </div>

                  {/* Included Hives Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="text-[11px] font-bold text-stone-500 mr-1 flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-amber-700" />
                      {batch.hiveIds.length} {t.hivesNav}:
                    </span>
                    {batch.hiveIds.map((hId) => (
                      <span
                        key={hId}
                        className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-800 font-mono font-bold text-xs"
                      >
                        {hId}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right: Sensor Honey Weight & Action */}
                <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-amber-100">
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      {t.totalHoneyWeight}
                    </span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl sm:text-3xl font-black text-amber-950 font-serif">
                        {batch.sensorTotalHoneyKg}
                      </span>
                      <span className="text-xs font-bold text-amber-800">kg</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                      <Radio className="w-2.5 h-2.5 text-emerald-600 animate-pulse" />
                      {t.sensorScaleVerified}
                    </span>
                  </div>

                  <div>
                    {!isHarvested ? (
                      <button
                        onClick={() => setBeekeeperTab('harvest')}
                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                      >
                        <span>🍯</span>
                        <span>{t.recordHarvest}</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => setBeekeeperTab('supply-chain')}
                        className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                      >
                        <span>🚚</span>
                        <span>{t.supplyToSupplyChain}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};
