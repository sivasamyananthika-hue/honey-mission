import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { translateLocation } from '../../data/translations';
import { ArrowLeft, CheckCircle2, Layers, MapPin, Calendar, Plus, Radio, Scale } from 'lucide-react';
import { HoneycombBg } from '../common/HoneycombBg';
import confetti from 'canvas-confetti';

export const CreateBatchPage: React.FC = () => {
  const { hives, createBatch, setBeekeeperTab } = useAppState();
  const { t } = useLanguage();

  const [batchName, setBatchName] = useState('Autumn Nectar Batch 03');
  const [selectedHiveIds, setSelectedHiveIds] = useState<string[]>(['H001', 'H002', 'H003', 'H004']);
  const [customLocation, setCustomLocation] = useState<string | null>(null);
  const location = customLocation !== null ? customLocation : t.locationFarmAPollachi;
  const [notes, setNotes] = useState('Flowering mustard and sunflower crop boundary.');

  const toggleHiveSelection = (id: string) => {
    setSelectedHiveIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    setSelectedHiveIds(hives.map((h) => h.id));
  };

  const clearAll = () => {
    setSelectedHiveIds([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedHiveIds.length === 0) {
      alert(t.errSelectAtLeastOneHive);
      return;
    }

    createBatch({
      name: batchName,
      hiveIds: selectedHiveIds,
      location: customLocation !== null ? customLocation : 'Farm A, Pollachi Road, Coimbatore',
      notes,
    });

    try {
      confetti({
        particleCount: 40,
        spread: 50,
        origin: { y: 0.6 },
        colors: ['#F59E0B', '#D97706', '#16A34A']
      });
    } catch (e) {
      // safe
    }

    setBeekeeperTab('batches');
  };

  // Estimated sensor honey calculation
  const estimatedHoneyKg = (selectedHiveIds.length * 7.1).toFixed(1);

  return (
    <div className="relative pb-24 md:pb-12">
      <HoneycombBg />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
        
        {/* Navigation & Header */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setBeekeeperTab('dashboard')}
            className="p-2.5 rounded-2xl bg-white border border-amber-200 text-stone-700 hover:bg-amber-50 transition-colors cursor-pointer"
            title={t.back}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">➕</span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-950 font-serif tracking-tight">
                {t.createBatchTitle}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
              {t.createBatchSubtitle}
            </p>
          </div>
        </div>

        {/* BATCH CREATION FORM (Section 3) */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-amber-300 shadow-md">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* 1. Batch Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-950 mb-2">
                {t.batchName}
              </label>
              <input
                type="text"
                required
                value={batchName}
                onChange={(e) => setBatchName(e.target.value)}
                placeholder={t.batchNamePlaceholder}
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-amber-200 bg-amber-50/40 text-stone-900 font-semibold text-base focus:border-amber-500 focus:outline-none transition-colors"
              />
            </div>

            {/* 2. Hive Selection (Checkboxes) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-950">
                  {t.selectHivesHelp}
                </label>
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={selectAll}
                    className="text-amber-800 font-bold hover:underline cursor-pointer"
                  >
                    {t.selectAll}
                  </button>
                  <span className="text-stone-300">|</span>
                  <button
                    type="button"
                    onClick={clearAll}
                    className="text-stone-500 font-medium hover:underline cursor-pointer"
                  >
                    {t.deselectAll}
                  </button>
                </div>
              </div>

              {/* Counter Pill */}
              <div className="mb-3 p-3 bg-amber-100/60 rounded-2xl border border-amber-300 flex items-center justify-between text-xs font-bold text-amber-950">
                <span className="flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-amber-800" /> {t.selectedHives}:
                </span>
                <span className="text-sm font-extrabold bg-white px-3 py-1 rounded-xl border border-amber-300 text-amber-950 font-mono">
                  {selectedHiveIds.length} {t.hivesNav}
                </span>
              </div>

              {/* Checkbox Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto p-1 border border-amber-100 rounded-2xl">
                {hives.map((hive) => {
                  const isChecked = selectedHiveIds.includes(hive.id);
                  return (
                    <label
                      key={hive.id}
                      className={`flex items-center justify-between p-3 rounded-xl border-2 cursor-pointer transition-all ${
                        isChecked
                          ? 'border-amber-500 bg-amber-50/80 font-bold shadow-xs'
                          : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleHiveSelection(hive.id)}
                          className="w-4 h-4 accent-amber-600 rounded cursor-pointer"
                        />
                        <div>
                          <span className="text-sm font-bold text-stone-900 font-serif block">
                            {hive.hiveNumber}
                          </span>
                          <span className="text-[11px] text-stone-500 block">
                            {translateLocation(hive.location, t)} • {hive.hiveWeightKg} kg
                          </span>
                        </div>
                      </div>

                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          hive.status === 'healthy' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {hive.status === 'healthy' ? '🟢' : '🔴'}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Estimated Sensor Honey Preview */}
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between text-xs sm:text-sm">
              <div>
                <span className="font-bold text-emerald-950 flex items-center gap-1.5">
                  <Radio className="w-4 h-4 text-emerald-700 animate-pulse" /> {t.sensorTelemetry}:
                </span>
                <span className="text-stone-600 text-xs mt-0.5 block">
                  {t.measuredBySensorNotice}
                </span>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-emerald-900 font-serif block">
                  {estimatedHoneyKg} kg
                </span>
                <span className="text-[10px] font-bold text-emerald-700 uppercase">
                  {t.sensorDataBadge}
                </span>
              </div>
            </div>

            {/* 3. Location */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-950 mb-2">
                {t.location}
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setCustomLocation(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border-2 border-amber-200 bg-amber-50/40 text-stone-900 font-medium text-sm focus:border-amber-500 focus:outline-none transition-colors"
              />
            </div>

            {/* 4. Notes (Optional) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-950 mb-2">
                {t.notesOptional}
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.batchNotesPlaceholder}
                className="w-full px-4 py-2.5 rounded-2xl border-2 border-amber-200 bg-amber-50/40 text-stone-900 font-medium text-xs sm:text-sm focus:border-amber-500 focus:outline-none transition-colors"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full py-4 px-6 rounded-2xl bg-amber-500 hover:bg-amber-600 text-amber-950 font-extrabold text-base shadow-lg shadow-amber-500/20 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
            >
              ➕ {t.btnCreateBatch}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
