import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { RefreshCw, Play, Sparkles, ChevronUp, ChevronDown } from 'lucide-react';

export const DemoToolbar: React.FC = () => {
  const { role, setRole, setActiveBottleId, replayLoading, resetAllData } = useAppState();
  const { currentLang, setLang, t } = useLanguage();
  const [isExpanded, setIsExpanded] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 768 : true));

  if (role === 'loading') return null;

  return (
    <aside aria-label="Demo Presentation Controls" className="fixed top-18 right-2 sm:right-4 z-40">
      {/* Minimized Pill */}
      {!isExpanded ? (
        <button
          onClick={() => setIsExpanded(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-900/90 hover:bg-amber-950 text-white text-xs font-semibold rounded-full shadow-lg backdrop-blur-xs transition-all border border-amber-600/50 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>{t.demoControls}</span>
          <ChevronDown className="w-3.5 h-3.5 ml-0.5" />
        </button>
      ) : (
        <div className="bg-stone-900/95 text-stone-100 p-2.5 rounded-2xl shadow-2xl border border-amber-500/30 backdrop-blur-md w-[calc(100vw-1.5rem)] max-w-xs text-xs space-y-2 animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between gap-3 pb-1.5 border-b border-stone-800">
            <div className="flex items-center gap-1.5 text-amber-400 font-bold tracking-wide text-[11px] uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.demoControls}</span>
            </div>
            <button
              onClick={() => setIsExpanded(false)}
              className="text-stone-400 hover:text-white p-0.5 cursor-pointer"
              title={t.close}
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick Role Jump: Beekeeper, Distributor, KVIC, Customer QR */}
          <div className="grid grid-cols-4 gap-1">
            <button
              onClick={() => setRole('beekeeper')}
              className={`px-1.5 py-1.5 rounded-lg text-center font-bold text-[10px] transition-colors cursor-pointer truncate ${
                role === 'beekeeper'
                  ? 'bg-amber-500 text-stone-950 shadow-xs'
                  : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
              }`}
            >
              🐝 {t.roleBeekeeper.split(' ')[0]}
            </button>

            <button
              onClick={() => setRole('distributor')}
              className={`px-1.5 py-1.5 rounded-lg text-center font-bold text-[10px] transition-colors cursor-pointer truncate ${
                role === 'distributor' || role === 'middleman'
                  ? 'bg-emerald-500 text-stone-950 shadow-xs'
                  : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
              }`}
            >
              🚚 {t.roleDistributor.split(' ')[0]}
            </button>

            <button
              onClick={() => setRole('kvic')}
              className={`px-1.5 py-1.5 rounded-lg text-center font-bold text-[10px] transition-colors cursor-pointer truncate ${
                role === 'kvic'
                  ? 'bg-amber-500 text-stone-950 shadow-xs'
                  : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
              }`}
            >
              🏢 KVIC
            </button>

            <button
              onClick={() => {
                setActiveBottleId(null);
                setRole('customer');
              }}
              className={`px-1.5 py-1.5 rounded-lg text-center font-bold text-[10px] transition-colors cursor-pointer truncate ${
                role === 'customer'
                  ? 'bg-amber-400 text-stone-950 shadow-xs'
                  : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
              }`}
              title={t.roleCustomer}
            >
              🛍️ {t.roleCustomer.split(' ')[0]}
            </button>
          </div>

          {/* Quick language toggle */}
          <div className="flex items-center justify-between gap-1 pt-1 border-t border-stone-800/80 text-[11px]">
            <span className="text-stone-400 font-medium">{t.languageLabel}:</span>
            <div className="flex gap-1">
              <button
                onClick={() => setLang('en')}
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                  currentLang === 'en' ? 'bg-amber-400 text-stone-950' : 'text-stone-400 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLang('ta')}
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                  currentLang === 'ta' ? 'bg-amber-400 text-stone-950' : 'text-stone-400 hover:text-white'
                }`}
              >
                தமிழ்
              </button>
              <button
                onClick={() => setLang('hi')}
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                  currentLang === 'hi' ? 'bg-amber-400 text-stone-950' : 'text-stone-400 hover:text-white'
                }`}
              >
                हिन्दी
              </button>
            </div>
          </div>

          {/* Secondary actions: Replay Animation & Reset Data */}
          <div className="flex items-center justify-between gap-1.5 pt-1 text-[10px] text-stone-400">
            <button
              onClick={replayLoading}
              className="flex items-center gap-1 hover:text-amber-300 transition-colors cursor-pointer"
              title={t.replayIntro}
            >
              <Play className="w-3 h-3 text-amber-400" />
              <span>{t.replayIntro}</span>
            </button>

            <button
              onClick={resetAllData}
              className="flex items-center gap-1 hover:text-amber-300 transition-colors cursor-pointer"
              title={t.resetData}
            >
              <RefreshCw className="w-3 h-3 text-amber-400" />
              <span>{t.resetData}</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
