import React from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { HoneycombBg, FloatingBeesBg } from '../common/HoneycombBg';
import { ArrowRight, Sparkles, CheckCircle2, Truck, Users, Building } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { setRole, setActiveBottleId } = useAppState();
  const { t } = useLanguage();

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-between overflow-hidden">
      <HoneycombBg />
      <FloatingBeesBg />

      {/* Hero Section */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-14 pb-10 text-center">
        {/* National Initiative Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/90 border border-amber-300 text-amber-900 text-xs sm:text-sm font-semibold mb-6 shadow-xs">
          <span className="text-base">🇮🇳</span>
          <span>{t.govtBadge}</span>
        </div>

        {/* Catchy Main Headlines */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-amber-950 font-serif tracking-tight leading-tight mb-4">
          {t.tagline}
        </h1>

        <p className="text-base sm:text-xl text-amber-900/90 font-medium max-w-2xl mx-auto mb-10 sm:mb-14 leading-relaxed">
          {t.subTagline}
        </p>

        {/* FOUR LARGE SIGN-IN OPTIONS: Distributor, Beekeeper, KVIC, Customer */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 text-left">
          
          {/* OPTION 1: DISTRIBUTOR */}
          <div className="relative group bg-white rounded-3xl p-6 sm:p-7 border-2 border-emerald-300 hover:border-emerald-500 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
            <div className="absolute top-4 right-4 bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {t.procurementAndDistribution}
            </div>
            <div>
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-3xl mb-5 group-hover:scale-110 transition-transform">
                🚚
              </div>
              <h2 className="text-xl font-bold text-stone-900 font-serif mb-2">
                {t.roleDistributor}
              </h2>
              <p className="text-stone-600 text-sm leading-relaxed mb-6">
                {t.roleDistributorDesc}
              </p>

              <ul className="space-y-2 text-xs text-stone-700 mb-6">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t.receiveSensorSupplies}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t.groupDistributorBatches}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t.traceFullBreakdown}</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => setRole('distributor')}
              className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-700/20 transition-all group-hover:gap-3 cursor-pointer"
            >
              <span>{t.btnSignInDistributor}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* OPTION 2: BEEKEEPER (PRIMARY FOCUS) */}
          <div className="relative group bg-white rounded-3xl p-6 sm:p-7 border-2 border-amber-400 hover:border-amber-600 shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col justify-between ring-2 ring-amber-400/20">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-600 to-amber-500 text-white text-[11px] font-extrabold px-3 py-0.5 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> {t.honeyProducer}
            </div>
            <div>
              <div className="w-16 h-16 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-3xl mb-5 group-hover:scale-110 transition-transform">
                🐝
              </div>
              <h2 className="text-xl font-bold text-amber-950 font-serif mb-2">
                {t.roleBeekeeper}
              </h2>
              <p className="text-stone-600 text-sm leading-relaxed mb-6">
                {t.roleBeekeeperDesc}
              </p>

              <ul className="space-y-2 text-xs text-stone-700 mb-6">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{t.realtimeTelemetry}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{t.groupHivesHarvest}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{t.logSensorHarvest}</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => setRole('beekeeper')}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-amber-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-md shadow-amber-600/30 transition-all group-hover:gap-3 cursor-pointer"
            >
              <span>{t.btnSignInBeekeeper}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* OPTION 3: KVIC OFFICER */}
          <div className="relative group bg-white rounded-3xl p-6 sm:p-7 border-2 border-stone-300 hover:border-amber-700 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
            <div className="absolute top-4 right-4 bg-stone-100 text-stone-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {t.governmentTag}
            </div>
            <div>
              <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-3xl mb-5 group-hover:scale-110 transition-transform">
                🏢
              </div>
              <h2 className="text-xl font-bold text-stone-900 font-serif mb-2">
                {t.roleKvic}
              </h2>
              <p className="text-stone-600 text-sm leading-relaxed mb-6">
                {t.roleKvicDesc}
              </p>

              <ul className="space-y-2 text-xs text-stone-700 mb-6">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-800 shrink-0" />
                  <span>{t.reviewApproveGrants}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-800 shrink-0" />
                  <span>{t.monitorDistrictHives}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-800 shrink-0" />
                  <span>{t.inspectBlockchainLedger}</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => setRole('kvic')}
              className="w-full py-3.5 px-4 rounded-xl bg-amber-900 hover:bg-amber-950 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-amber-950/20 transition-all group-hover:gap-3 cursor-pointer"
            >
              <span>{t.btnSignInKvic}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* OPTION 4: RETAIL CUSTOMER (QR SCANNER & LIFE OF HONEY) */}
          <div className="relative group bg-white rounded-3xl p-6 sm:p-7 border-2 border-amber-300 hover:border-amber-500 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
            <div className="absolute top-4 right-4 bg-amber-100 text-amber-900 text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {t.scanQr}
            </div>
            <div>
              <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-3xl mb-5 group-hover:scale-110 transition-transform">
                🛍️
              </div>
              <h2 className="text-xl font-bold text-stone-900 font-serif mb-2">
                {t.roleCustomer}
              </h2>
              <p className="text-stone-600 text-sm leading-relaxed mb-6">
                {t.roleCustomerDesc}
              </p>

              <ul className="space-y-2 text-xs text-stone-700 mb-6">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>{t.scanQr}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>{t.lifeOfHoney}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>{t.verifiedPureHoney}</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => {
                setActiveBottleId(null);
                setRole('customer');
              }}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-amber-950 font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-amber-600/20 transition-all group-hover:gap-3 cursor-pointer"
            >
              <span>{t.scanQr}</span>
              <ArrowRight className="w-4 h-4" />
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
