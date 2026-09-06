import React from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { ArrowLeft, User, Phone, MapPin, Award, ShieldCheck, Layers, Scale } from 'lucide-react';
import { HoneycombBg } from '../common/HoneycombBg';

export const BeekeeperProfilePage: React.FC = () => {
  const { beekeepers, hives, batches, setBeekeeperTab } = useAppState();
  const { t } = useLanguage();

  const beekeeper = beekeepers[0] || {
    id: 'BK-001',
    name: 'Ramesh Kumar',
    phone: '+91 98421 55670',
    location: 'Farm A, Pollachi Road',
    district: 'Coimbatore',
    state: 'Tamil Nadu',
    kvicCenter: 'KVIC Nodal Center #14 (Coimbatore)',
    totalHives: hives.length,
    healthyHives: hives.filter(h => h.status === 'healthy').length,
    needsAttentionHives: hives.filter(h => h.status === 'attention').length,
    totalHoneyHarvestedKg: 85.0,
    activeSince: '2023',
    avatar: '👨‍🌾',
    status: 'Active'
  };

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
            <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-950 font-serif tracking-tight">
              {t.profile}
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
              {t.beekeeperSubtitle}
            </p>
          </div>
        </div>

        {/* PROFILE CARD */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-amber-300 shadow-md space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-amber-100">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-3xl shadow-inner">
                {beekeeper.avatar || '👨‍🌾'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-amber-950 font-serif">{beekeeper.name}</h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-300">
                    🟢 {t.filterHealthy}
                  </span>
                </div>
                <p className="text-xs font-mono font-bold text-amber-900 mt-0.5">
                  ID: {beekeeper.id} • {t.registrationNo}: KVIC/TN/CBE/2023-0182
                </p>
              </div>
            </div>

            <div className="flex sm:flex-col items-end gap-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">{t.roleBadge}</span>
              <span className="px-3 py-1 bg-amber-500 text-amber-950 font-bold rounded-xl text-xs">
                {t.roleBeekeeper}
              </span>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="p-3.5 bg-amber-50/60 rounded-2xl border border-amber-200">
              <span className="text-[10px] uppercase font-bold text-stone-500 block mb-1">{t.contactNumber}</span>
              <span className="font-semibold text-stone-900 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-amber-800" />
                {beekeeper.phone}
              </span>
            </div>

            <div className="p-3.5 bg-amber-50/60 rounded-2xl border border-amber-200">
              <span className="text-[10px] uppercase font-bold text-stone-500 block mb-1">{t.location}</span>
              <span className="font-semibold text-stone-900 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-800" />
                {beekeeper.location}, {beekeeper.district}
              </span>
            </div>

            <div className="p-3.5 bg-amber-50/60 rounded-2xl border border-amber-200">
              <span className="text-[10px] uppercase font-bold text-stone-500 block mb-1">{t.registeredCenter}</span>
              <span className="font-semibold text-stone-900 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-800" />
                {beekeeper.kvicCenter}
              </span>
            </div>

            <div className="p-3.5 bg-amber-50/60 rounded-2xl border border-amber-200">
              <span className="text-[10px] uppercase font-bold text-stone-500 block mb-1">{t.state}</span>
              <span className="font-semibold text-stone-900 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-800" />
                {beekeeper.state} (Zone 4)
              </span>
            </div>
          </div>

          {/* Apiary Stats */}
          <div className="pt-2 border-t border-amber-100">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block mb-3">
              {t.overview}
            </span>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200">
                <span className="text-2xl font-bold font-serif text-amber-950 block">{hives.length}</span>
                <span className="text-[11px] text-stone-600 font-semibold">{t.totalBeeHives}</span>
              </div>
              <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200">
                <span className="text-2xl font-bold font-serif text-amber-950 block">{batches.length}</span>
                <span className="text-[11px] text-stone-600 font-semibold">{t.myHiveBatches}</span>
              </div>
              <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200">
                <span className="text-2xl font-bold font-serif text-emerald-800 block">85.0 kg</span>
                <span className="text-[11px] text-stone-600 font-semibold">{t.totalHoneyYieldProduced}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
