import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { BeekeeperProfile } from '../../types';
import { User, MapPin, Phone, ShieldCheck, Eye } from 'lucide-react';

interface BeekeeperTableProps {
  beekeepers?: BeekeeperProfile[];
}

export const BeekeeperTable: React.FC<BeekeeperTableProps> = ({ beekeepers: propBeekeepers }) => {
  const { beekeepers: appBeekeepers, selectedBeekeeper, setSelectedBeekeeper } = useAppState();
  const beekeepers = propBeekeepers || appBeekeepers;
  const { t } = useLanguage();

  return (
    <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-amber-100">
        <div>
          <h2 className="text-xl font-bold text-amber-950 font-serif">
            {t.registeredBeekeepersDir}
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            {t.ruralApiaristsSupported}
          </p>
        </div>
        <span className="text-xs font-bold text-amber-900 bg-amber-100 px-3 py-1 rounded-full">
          {t.viewAll} ({beekeepers.length})
        </span>
      </div>

      {/* MOBILE CARD LIST (md:hidden) */}
      <div className="md:hidden space-y-3">
        {beekeepers.map((bk) => (
          <div
            key={bk.id}
            className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl p-1.5 rounded-xl bg-white border border-amber-200 shrink-0">
                  {bk.avatar}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-stone-900 font-serif">
                    {bk.name}
                  </h3>
                  <span className="text-[11px] font-mono font-bold text-amber-900 block">
                    {bk.id}
                  </span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-800 shrink-0">
                🟢 {t.healthyColony}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 bg-white rounded-xl border border-amber-100">
                <span className="text-[10px] text-stone-500 uppercase font-semibold block">
                  {t.location}
                </span>
                <span className="font-medium text-stone-800 truncate block">
                  {bk.location}, {bk.district}
                </span>
              </div>

              <div className="p-2.5 bg-white rounded-xl border border-amber-100">
                <span className="text-[10px] text-stone-500 uppercase font-semibold block">
                  {t.honeyProducedCol}
                </span>
                <span className="font-extrabold text-amber-950 font-serif text-sm block">
                  {bk.totalHoneyHarvestedKg} kg
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-stone-600 font-medium">
                🐝 {bk.totalHives} ({bk.healthyHives} 🟢 / {bk.needsAttentionHives} 🔴)
              </span>
              <button
                onClick={() => setSelectedBeekeeper(bk)}
                className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold text-xs transition-colors cursor-pointer inline-flex items-center gap-1 shadow-xs"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{t.viewProfile}</span>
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
              <th className="pb-3 px-3">ID</th>
              <th className="pb-3 px-3">{t.beekeeperNameCol}</th>
              <th className="pb-3 px-3">{t.location}</th>
              <th className="pb-3 px-3">{t.myBeeHives}</th>
              <th className="pb-3 px-3">{t.honeyProducedCol}</th>
              <th className="pb-3 px-3">{t.status}</th>
              <th className="pb-3 px-3 text-right">{t.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-100 text-stone-800">
            {beekeepers.map((bk) => (
              <tr key={bk.id} className="hover:bg-amber-50/50 transition-colors">
                <td className="py-3.5 px-3 font-mono font-bold text-amber-950">
                  {bk.id}
                </td>
                <td className="py-3.5 px-3 font-bold text-stone-900 flex items-center gap-2">
                  <span className="text-lg">{bk.avatar}</span>
                  <span>{bk.name}</span>
                </td>
                <td className="py-3.5 px-3 text-stone-600">
                  {bk.location}, {bk.district}
                </td>
                <td className="py-3.5 px-3 font-bold text-stone-900">
                  {bk.totalHives} ({bk.healthyHives} 🟢 / {bk.needsAttentionHives} 🔴)
                </td>
                <td className="py-3.5 px-3 font-bold text-amber-900">
                  {bk.totalHoneyHarvestedKg} kg
                </td>
                <td className="py-3.5 px-3">
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800">
                    🟢 {t.healthyColony}
                  </span>
                </td>
                <td className="py-3.5 px-3 text-right">
                  <button
                    onClick={() => setSelectedBeekeeper(bk)}
                    className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs transition-colors cursor-pointer inline-flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{t.viewProfile}</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* BEEKEEPER PROFILE MODAL (Section 19) */}
      {selectedBeekeeper && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border-2 border-amber-300 animate-in fade-in zoom-in-95 duration-150">
            
            <div className="flex items-center justify-between pb-3 border-b border-amber-100 mb-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{selectedBeekeeper.avatar}</span>
                <div>
                  <h3 className="text-xl font-bold text-amber-950 font-serif">
                    {selectedBeekeeper.name}
                  </h3>
                  <span className="text-xs font-mono font-bold text-amber-800">
                    KVIC ID: {selectedBeekeeper.id}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedBeekeeper(null)}
                className="text-stone-400 hover:text-stone-600 text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            {/* Profile Metrics */}
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-2 text-stone-700">
                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200">
                  <span className="text-[11px] text-stone-500 block">{t.location}</span>
                  <strong>{selectedBeekeeper.location}, {selectedBeekeeper.state}</strong>
                </div>
                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200">
                  <span className="text-[11px] text-stone-500 block">{t.contactNumber}</span>
                  <strong className="font-mono">{selectedBeekeeper.phone}</strong>
                </div>
                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200">
                  <span className="text-[11px] text-stone-500 block">{t.registeredCenter}</span>
                  <strong>{selectedBeekeeper.kvicCenter}</strong>
                </div>
                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200">
                  <span className="text-[11px] text-stone-500 block">{t.status}</span>
                  <strong>{selectedBeekeeper.activeSince}</strong>
                </div>
              </div>

              {/* Hive & Production Breakdown */}
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-950">
                  {t.batchQualityMonitoring}
                </h4>
                <div className="grid grid-cols-3 gap-2 text-center pt-1">
                  <div className="p-2 bg-white rounded-xl border border-stone-200">
                    <span className="text-[10px] text-stone-500 block">{t.totalBeeHives}</span>
                    <strong className="text-lg font-serif text-amber-950">{selectedBeekeeper.totalHives}</strong>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-stone-200">
                    <span className="text-[10px] text-green-700 block">🟢 {t.healthyColony}</span>
                    <strong className="text-lg font-serif text-green-800">{selectedBeekeeper.healthyHives}</strong>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-stone-200">
                    <span className="text-[10px] text-red-600 block">🔴 {t.needsAttention}</span>
                    <strong className="text-lg font-serif text-red-700">{selectedBeekeeper.needsAttentionHives}</strong>
                  </div>
                </div>

                <div className="p-3 bg-amber-100/70 rounded-xl border border-amber-300 flex justify-between items-center mt-2">
                  <span className="font-semibold text-amber-950 text-xs">{t.totalHoneyYieldProduced}:</span>
                  <strong className="text-base font-extrabold text-amber-950">{selectedBeekeeper.totalHoneyHarvestedKg} kg</strong>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedBeekeeper(null)}
                className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                {t.closeProfile}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
