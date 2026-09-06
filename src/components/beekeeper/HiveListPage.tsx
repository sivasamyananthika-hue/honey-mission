import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { Plus, ArrowLeft, Radio, Scale, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { HoneycombBg } from '../common/HoneycombBg';

export const HiveListPage: React.FC = () => {
  const { hives, addHive, selectedHive, setSelectedHive, setBeekeeperTab } = useAppState();
  const { t } = useLanguage();
  const [filter, setFilter] = useState<'all' | 'healthy' | 'attention'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Add Hive Form State
  const [newNumber, setNewNumber] = useState(`Hive H${String(hives.length + 1).padStart(3, '0')}`);
  const [newLocation, setNewLocation] = useState('Farm A, Pollachi Road');
  const [newColonyType, setNewColonyType] = useState('Apis cerana indica');
  const [newWeight, setNewWeight] = useState(38.0);

  const filteredHives = hives.filter((h) => {
    if (filter === 'healthy') return h.status === 'healthy';
    if (filter === 'attention') return h.status === 'attention';
    return true;
  });

  const handleCreateHive = (e: React.FormEvent) => {
    e.preventDefault();
    addHive({
      hiveNumber: newNumber,
      status: 'healthy',
      location: newLocation,
      lastInspection: '06 Sep 2026',
      colonyType: newColonyType,
      hiveWeightKg: Number(newWeight) || 38.0,
      sensorStatus: 'Connected',
      temperatureC: 34.0,
      humidityPercent: 63,
      lastSensorUpdate: 'Just now',
      note: 'Newly added box with calibrated scale sensor.',
    });
    setIsAddModalOpen(false);
  };

  return (
    <div className="relative pb-24 md:pb-12 min-h-screen bg-[#FFFDF7]">
      <HoneycombBg />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 space-y-6">

        {/* 1. HEADER & SUB-NAVIGATION */}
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
                <span className="text-2xl">🐝</span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-950 font-serif tracking-tight">
                  {t.myBeeHives}
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
                {hives.length} {t.totalBeeHives} • {t.monitoredWithScales}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold rounded-2xl shadow-sm transition-all cursor-pointer text-xs sm:text-sm active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addHive}</span>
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
            className="py-2 px-3.5 font-bold text-xs sm:text-sm rounded-2xl bg-amber-500 text-amber-950 shadow-xs transition-all cursor-pointer whitespace-nowrap"
          >
            🐝 {t.myBeeHives} ({hives.length})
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

        {/* 3. FILTER TABS */}
        <div className="flex gap-2 p-1 bg-amber-100/60 rounded-2xl max-w-sm border border-amber-200/80">
          <button
            onClick={() => setFilter('all')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              filter === 'all'
                ? 'bg-white text-amber-950 shadow-xs'
                : 'text-stone-600 hover:text-amber-900'
            }`}
          >
            {t.filterAll} ({hives.length})
          </button>
          <button
            onClick={() => setFilter('healthy')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              filter === 'healthy'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-stone-600 hover:text-emerald-800'
            }`}
          >
            {t.healthyHives} ({hives.filter((h) => h.status === 'healthy').length})
          </button>
          <button
            onClick={() => setFilter('attention')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              filter === 'attention'
                ? 'bg-white text-red-700 shadow-xs'
                : 'text-stone-600 hover:text-red-700'
            }`}
          >
            {t.needsAttention} ({hives.filter((h) => h.status === 'attention').length})
          </button>
        </div>

        {/* 4. SIMPLE LIST OF HIVES (Clean, Readable, Touch-Friendly) */}
        <div className="space-y-3">
          {filteredHives.map((hive) => {
            const isHealthy = hive.status === 'healthy';
            return (
              <div
                key={hive.id}
                onClick={() => setSelectedHive(hive)}
                className="bg-white rounded-3xl p-4 sm:p-5 border-2 border-amber-200 hover:border-amber-400 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 group active:scale-[0.99]"
              >
                {/* Left: Hive ID & Status */}
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-2xl shrink-0 group-hover:scale-105 transition-transform">
                    🐝
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base sm:text-lg font-bold text-amber-950 font-serif">
                        {hive.hiveNumber}
                      </h2>
                      {hive.batchId && (
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300">
                          {hive.batchId}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-stone-500 mt-0.5">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-stone-400" />
                        {t.lastSensorUpdate}: {hive.lastSensorUpdate}
                      </span>
                      <span>•</span>
                      <span>{hive.location}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Beehive Weight & Sensor Status */}
                <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-amber-100">
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      {t.beehiveWeight}
                    </span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black text-amber-950 font-serif">
                        {hive.hiveWeightKg.toFixed(1)}
                      </span>
                      <span className="text-xs font-bold text-amber-800">kg</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                        isHealthy
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-red-100 text-red-800 border border-red-300'
                      }`}
                    >
                      <Radio className="w-3 h-3 animate-pulse" />
                      {isHealthy ? t.sensorConnected : t.needsAttention}
                    </span>
                    <span className="text-[10px] text-stone-400 font-semibold">
                      {t.sensorReadOnlyBadge}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* VIEW DETAILS MODAL */}
      {selectedHive && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-amber-200 animate-in fade-in zoom-in-95 duration-150 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-amber-100">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🐝</span>
                <h3 className="text-xl font-bold text-amber-950 font-serif">
                  {selectedHive.hiveNumber}
                </h3>
              </div>
              <button
                onClick={() => setSelectedHive(null)}
                className="text-stone-400 hover:text-stone-600 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm">
              <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 flex justify-between items-center">
                <span className="text-stone-600 font-medium">{t.beehiveWeight}:</span>
                <strong className="text-xl font-black text-amber-950 font-serif">
                  {selectedHive.hiveWeightKg.toFixed(1)} kg
                </strong>
              </div>

              <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-stone-500">{t.sensorTelemetry}:</span>
                  <span className="font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full text-[11px]">
                    🟢 {selectedHive.sensorStatus === 'Connected' ? t.sensorConnected : selectedHive.sensorStatus === 'Calibrating' ? t.sensorCalibrating : t.sensorOffline}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">{t.colonyHealth}:</span>
                  <strong className={selectedHive.status === 'healthy' ? 'text-emerald-700' : 'text-red-600'}>
                    {selectedHive.status === 'healthy' ? t.healthyColony : t.needsInspection}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">{t.batchAssignment}:</span>
                  <strong className="font-mono text-amber-900">{selectedHive.batchId || t.noBatch}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">{t.location}:</span>
                  <span className="font-semibold text-stone-800">{selectedHive.location}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">{t.lastSensorUpdate}:</span>
                  <span className="font-semibold text-stone-800">{selectedHive.lastSensorUpdate}</span>
                </div>
              </div>

              {selectedHive.note && (
                <div className="p-3 bg-red-50 rounded-2xl border border-red-200 text-xs text-red-900">
                  <strong className="block mb-0.5">{t.details}:</strong>
                  {selectedHive.note}
                </div>
              )}
            </div>

            <div className="pt-2 flex gap-2">
              <button
                onClick={() => {
                  setSelectedHive(null);
                  setBeekeeperTab('create-batch');
                }}
                className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold rounded-2xl text-xs transition-colors cursor-pointer"
              >
                {t.assignToBatch} 📦
              </button>
              <button
                onClick={() => setSelectedHive(null)}
                className="px-5 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-2xl text-xs transition-colors cursor-pointer"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD HIVE MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-amber-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-amber-100 mb-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🐝</span>
                <h3 className="text-xl font-bold text-amber-950 font-serif">{t.addNewBeehive}</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-stone-400 hover:text-stone-600 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateHive} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block font-bold text-amber-950 mb-1">{t.hiveIdentifier}</label>
                <input
                  type="text"
                  required
                  value={newNumber}
                  onChange={(e) => setNewNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div>
                <label className="block font-bold text-amber-950 mb-1">{t.farmLocationLabel}</label>
                <input
                  type="text"
                  required
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div>
                <label className="block font-bold text-amber-950 mb-1">{t.colonySpeciesLabel}</label>
                <input
                  type="text"
                  value={newColonyType}
                  onChange={(e) => setNewColonyType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div>
                <label className="block font-bold text-amber-950 mb-1">{t.calibratedBaselineWeight}</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={newWeight}
                  onChange={(e) => setNewWeight(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div className="pt-3 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold rounded-2xl text-xs transition-colors cursor-pointer"
                >
                  {t.saveBeehiveBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-5 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-2xl text-xs transition-colors cursor-pointer"
                >
                  {t.cancel}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
