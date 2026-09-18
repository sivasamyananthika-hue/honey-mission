import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { BeekeeperBatch, HoneyCollection } from '../../types';
import { Eye, CheckCircle2, Award, Radio } from 'lucide-react';

interface BatchMonitoringProps {
  batches?: BeekeeperBatch[];
}

export const BatchMonitoring: React.FC<BatchMonitoringProps> = ({ batches: propBatches }) => {
  const { batches: appBatches, collections, hives } = useAppState();
  const batches = propBatches || appBatches;
  const { t } = useLanguage();

  const [selectedBatch, setSelectedBatch] = useState<BeekeeperBatch | null>(null);

  return (
    <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-amber-100">
        <div>
          <h2 className="text-xl font-bold text-amber-950 font-serif">
            {t.batchQualityMonitoring}
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            {t.realtimeTelemetry}
          </p>
        </div>
        <span className="text-xs font-bold text-amber-900 bg-amber-100 px-3 py-1 rounded-full">
          {batches.length} {t.distributorBatches}
        </span>
      </div>

      {/* MOBILE CARD LIST (md:hidden) */}
      <div className="md:hidden space-y-3">
        {batches.map((batch) => (
          <div
            key={batch.id}
            className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-950 border border-amber-300">
                  {batch.id}
                </span>
                <h3 className="text-sm font-bold text-stone-900 font-serif mt-1">
                  {batch.name}
                </h3>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  batch.harvestStatus === 'Harvested'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {batch.harvestStatus === 'Harvested' ? `✓ ${t.harvestRecordedSuccess}` : `🟡 ${t.underReview}`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 bg-white rounded-xl border border-amber-100">
                <span className="text-[10px] text-stone-500 uppercase font-semibold block">
                  {t.totalHoneyDetectedLabel}
                </span>
                <span className="font-extrabold text-amber-950 font-serif text-sm block">
                  {batch.sensorTotalHoneyKg} kg
                </span>
                <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-800 mt-0.5">
                  <Radio className="w-2.5 h-2.5 animate-pulse" /> {batch.sensorStatus}
                </span>
              </div>

              <div className="p-2.5 bg-white rounded-xl border border-amber-100">
                <span className="text-[10px] text-stone-500 uppercase font-semibold block">
                  {t.hivesInBatch}
                </span>
                <span className="font-bold text-stone-900 block">
                  {batch.hiveIds.length} {t.myBeeHives}
                </span>
                <span className="text-[10px] text-stone-500 block truncate">
                  {batch.hiveIds.join(', ')}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end pt-1">
              <button
                onClick={() => setSelectedBatch(batch)}
                className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold text-xs transition-colors cursor-pointer inline-flex items-center justify-center gap-1 shadow-xs"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{t.details}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* DESKTOP TABLE (hidden md:block) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-amber-200 text-stone-500 font-bold uppercase tracking-wider text-[11px]">
              <th className="pb-3 px-3">{t.batchId}</th>
              <th className="pb-3 px-3">{t.batchName}</th>
              <th className="pb-3 px-3">{t.hivesInBatch}</th>
              <th className="pb-3 px-3">{t.totalHoneyDetectedLabel}</th>
              <th className="pb-3 px-3">{t.sensorStatus}</th>
              <th className="pb-3 px-3">{t.batchHarvestStatus}</th>
              <th className="pb-3 px-3 text-right">{t.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-100 text-stone-800">
            {batches.map((batch) => {
              return (
                <tr key={batch.id} className="hover:bg-amber-50/50 transition-colors">
                  <td className="py-3.5 px-3 font-mono font-bold text-amber-950">
                    {batch.id}
                  </td>
                  <td className="py-3.5 px-3 font-bold text-stone-900">
                    {batch.name}
                  </td>
                  <td className="py-3.5 px-3 text-stone-700">
                    {batch.hiveIds.length} ({batch.hiveIds.slice(0, 3).join(', ')}...)
                  </td>
                  <td className="py-3.5 px-3 font-bold text-amber-900">
                    {batch.sensorTotalHoneyKg} kg
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                      <Radio className="w-3 h-3 animate-pulse" /> {batch.sensorStatus}
                    </span>
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        batch.harvestStatus === 'Harvested'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {batch.harvestStatus === 'Harvested' ? `✓ ${t.harvestRecordedSuccess}` : `🟡 ${t.underReview}`}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <button
                      onClick={() => setSelectedBatch(batch)}
                      className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs transition-colors cursor-pointer inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{t.details}</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* BATCH TRACEABILITY MODAL */}
      {selectedBatch && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border-2 border-amber-300 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            
            <div className="flex items-center justify-between pb-3 border-b border-amber-100 mb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  {t.batchDetails}
                </span>
                <h3 className="text-xl font-bold text-amber-950 font-mono">
                  {selectedBatch.id} - {selectedBatch.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedBatch(null)}
                className="text-stone-400 hover:text-stone-600 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-2 text-center mb-5 text-xs">
              <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200">
                <span className="text-[10px] text-stone-500 block">{t.totalHoneyDetectedLabel}</span>
                <strong className="text-sm font-bold text-amber-950">{selectedBatch.sensorTotalHoneyKg} kg</strong>
              </div>
              <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200">
                <span className="text-[10px] text-stone-500 block">{t.numberOfHives}</span>
                <strong className="text-sm font-bold text-amber-950">{selectedBatch.hiveIds.length}</strong>
              </div>
              <div className="p-2.5 bg-green-50 rounded-xl border border-green-200">
                <span className="text-[10px] text-green-700 block">{t.agmarkCertifiedGradeA}</span>
                <strong className="text-sm font-bold text-green-800">{t.agmarkGradeA}</strong>
              </div>
            </div>

            <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 text-xs space-y-1 mb-4">
              <p><strong>{t.location}:</strong> {selectedBatch.location}</p>
              <p><strong>{t.date}:</strong> {selectedBatch.creationDate}</p>
              <p><strong>{t.sensorTelemetry}:</strong> {t.sensorConnected}</p>
            </div>

            {/* Hives list in batch */}
            <div className="space-y-2 mb-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                {t.hivesInBatch} ({selectedBatch.hiveIds.length} units)
              </h4>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {selectedBatch.hiveIds.map((hId) => {
                  const hObj = hives.find((h) => h.id === hId);
                  return (
                    <div
                      key={hId}
                      className="p-2.5 bg-amber-50/50 rounded-xl border border-amber-200 flex justify-between items-center text-xs"
                    >
                      <div>
                        <strong className="text-stone-900 font-mono">{hId}</strong>
                        <span className="text-stone-500 ml-2">{t.beehiveWeight}: {hObj?.hiveWeightKg || 38.5} kg</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                        🟢 {hObj?.sensorStatus || 'Connected'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={() => setSelectedBatch(null)}
              className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold rounded-xl text-xs transition-colors cursor-pointer"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
