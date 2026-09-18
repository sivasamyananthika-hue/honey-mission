import React from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { HoneycombBg, FloatingBeesBg } from '../common/HoneycombBg';
import { ArrowRight, Sparkles, CheckCircle2, Truck, Users, Building, FlaskConical } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { setRole, setActiveBottleId } = useAppState();
  const { t } = useLanguage();

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-between overflow-hidden">
      <HoneycombBg />
      <FloatingBeesBg />

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-10 text-center">
        {/* National Initiative Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/90 border border-amber-300 text-amber-900 text-xs sm:text-sm font-semibold mb-6 shadow-xs">
          <span className="text-base">🇮🇳</span>
          <span>{t.govtBadge}</span>
        </div>

        {/* Catchy Main Headlines */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-amber-950 font-serif tracking-tight leading-tight mb-4">
          {t.tagline}
        </h1>

        <p className="text-base sm:text-xl text-amber-900/90 font-medium max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed">
          {t.subTagline}
        </p>

        {/* Guest Entry Banner (No Login Required - Flow B) */}
        <div className="max-w-2xl mx-auto mb-10 sm:mb-14 bg-white/90 border-2 border-emerald-300 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
          <div className="text-left space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[11px] font-bold">
              <span>🛍️</span>
              <span>Public Customer Access</span>
            </div>
            <strong className="block text-base sm:text-lg font-bold text-stone-900 font-serif">
              Continue as Guest / Explore as User
            </strong>
            <p className="text-xs text-stone-600">
              Browse honey catalog, view 9-stage batch traceability & simulate bottle purchases with zero login required.
            </p>
          </div>
          <button
            onClick={() => {
              setActiveBottleId(null);
              setRole('customer');
            }}
            className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm shrink-0 flex items-center gap-2 shadow-md shadow-emerald-700/20 transition-all cursor-pointer"
          >
            <span>Explore as Guest</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* STAFF & CUSTOMER PORTALS: Lab Incharge, Beekeeper, Distributor, KVIC, Customer */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 text-left">
          
          {/* OPTION 1: LAB INCHARGE (NEW) */}
          <div className="relative group bg-white rounded-3xl p-5 border-2 border-amber-300 hover:border-amber-500 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
            <div className="absolute top-3.5 right-3.5 bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Quality Lab
            </div>
            <div>
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                🔬
              </div>
              <h2 className="text-lg font-bold text-amber-950 font-serif mb-1.5">
                Lab Incharge
              </h2>
              <p className="text-stone-600 text-xs leading-relaxed mb-4">
                Conduct physicochemical purity testing on honey batches before bottling.
              </p>

              <ul className="space-y-1.5 text-xs text-stone-700 mb-5">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Moisture & HMF analysis</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>C4 sugar adulteration test</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Issue PASS/FAIL stamp</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => setRole('login')}
              className="w-full py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <span>Sign In as Lab</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* OPTION 2: BEEKEEPER */}
          <div className="relative group bg-white rounded-3xl p-5 border-2 border-amber-400 hover:border-amber-600 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between ring-2 ring-amber-400/20">
            <div className="absolute top-3.5 right-3.5 bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              {t.honeyProducer}
            </div>
            <div>
              <div className="w-14 h-14 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                🐝
              </div>
              <h2 className="text-lg font-bold text-amber-950 font-serif mb-1.5">
                {t.roleBeekeeper}
              </h2>
              <p className="text-stone-600 text-xs leading-relaxed mb-4">
                {t.roleBeekeeperDesc}
              </p>

              <ul className="space-y-1.5 text-xs text-stone-700 mb-5">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{t.realtimeTelemetry}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{t.groupHivesHarvest}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{t.logSensorHarvest}</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => setRole('login')}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-amber-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <span>{t.btnSignInBeekeeper}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* OPTION 3: DISTRIBUTOR */}
          <div className="relative group bg-white rounded-3xl p-5 border-2 border-emerald-300 hover:border-emerald-500 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
            <div className="absolute top-3.5 right-3.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              {t.procurementAndDistribution}
            </div>
            <div>
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                🚚
              </div>
              <h2 className="text-lg font-bold text-stone-900 font-serif mb-1.5">
                {t.roleDistributor}
              </h2>
              <p className="text-stone-600 text-xs leading-relaxed mb-4">
                {t.roleDistributorDesc}
              </p>

              <ul className="space-y-1.5 text-xs text-stone-700 mb-5">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{t.receiveSensorSupplies}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{t.groupDistributorBatches}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Convert to Bottles</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => setRole('login')}
              className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <span>{t.btnSignInDistributor}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* OPTION 4: KVIC OFFICER */}
          <div className="relative group bg-white rounded-3xl p-5 border-2 border-stone-300 hover:border-amber-700 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
            <div className="absolute top-3.5 right-3.5 bg-stone-100 text-stone-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              {t.governmentTag}
            </div>
            <div>
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                🏢
              </div>
              <h2 className="text-lg font-bold text-stone-900 font-serif mb-1.5">
                {t.roleKvic}
              </h2>
              <p className="text-stone-600 text-xs leading-relaxed mb-4">
                {t.roleKvicDesc}
              </p>

              <ul className="space-y-1.5 text-xs text-stone-700 mb-5">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-800 shrink-0" />
                  <span>{t.reviewApproveGrants}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-800 shrink-0" />
                  <span>{t.monitorDistrictHives}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-800 shrink-0" />
                  <span>National Purity Ledger</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => setRole('login')}
              className="w-full py-2.5 px-3 rounded-xl bg-amber-900 hover:bg-amber-950 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <span>{t.btnSignInKvic}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* OPTION 5: RETAIL CUSTOMER & QR SCANNER */}
          <div className="relative group bg-white rounded-3xl p-5 border-2 border-amber-300 hover:border-amber-500 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
            <div className="absolute top-3.5 right-3.5 bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              {t.scanQr}
            </div>
            <div>
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                🛍️
              </div>
              <h2 className="text-lg font-bold text-stone-900 font-serif mb-1.5">
                {t.roleCustomer}
              </h2>
              <p className="text-stone-600 text-xs leading-relaxed mb-4">
                {t.roleCustomerDesc}
              </p>

              <ul className="space-y-1.5 text-xs text-stone-700 mb-5">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span>{t.scanQr} (No login)</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span>{t.lifeOfHoney}</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span>Simulate Purchase</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => {
                setActiveBottleId(null);
                setRole('customer');
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-amber-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <span>{t.scanQr}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 bg-white/70 border-t border-amber-200/60 py-4 px-4 text-center text-xs text-stone-500">
        <p>{t.msmeFooter}</p>
      </footer>
    </div>
  );
};
