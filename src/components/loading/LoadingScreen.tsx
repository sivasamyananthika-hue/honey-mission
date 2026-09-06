import React, { useEffect, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';

export const LoadingScreen: React.FC = () => {
  const { setRole } = useAppState();
  const { t } = useLanguage();
  const [phase, setPhase] = useState<'initial' | 'tagline' | 'loading' | 'ready'>('initial');
  const [beePosition, setBeePosition] = useState(0);

  useEffect(() => {
    // Stage 1: Bee flies in
    const t1 = setTimeout(() => {
      setPhase('tagline');
    }, 800);

    // Stage 2: Bee traverses screen & shows loading
    const t2 = setTimeout(() => {
      setPhase('loading');
    }, 1800);

    // Stage 3: Smooth exit to landing page or customer page if QR scanned
    const t3 = setTimeout(() => {
      const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
      if (urlParams?.get('bottle')) {
        setRole('customer');
      } else {
        setRole('landing');
      }
    }, 3800);

    // Bee flight progression
    const interval = setInterval(() => {
      setBeePosition((prev) => {
        if (prev >= 100) return 100;
        return prev + 1.2;
      });
    }, 30);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearInterval(interval);
    };
  }, [setRole]);

  return (
    <div className="relative min-h-screen bg-[#FEF9EE] flex flex-col items-center justify-center overflow-hidden px-4 select-none">
      {/* Subtle hexagonal background pattern */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="loading-hex" width="48" height="84" patternUnits="userSpaceOnUse">
              <path
                d="M24,0 L48,14 L48,42 L24,56 L0,42 L0,14 Z M24,42 L48,56 L48,84 L24,98 L0,84 L0,56 Z"
                stroke="#B45309"
                strokeWidth="1.2"
                fill="none"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#loading-hex)" />
        </svg>
      </div>

      {/* Honeycomb particle trails */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute top-1/3 transition-all duration-300 ease-out"
          style={{ left: `${Math.min(beePosition, 92)}%` }}
        >
          {/* Honey drop & pollen trail */}
          <span className="inline-block text-2xl -translate-y-2 transform transition-transform duration-200 animate-pulse">
            🍯
          </span>
          <div className="flex gap-1.5 mt-1 -ml-4 opacity-75">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            <span className="w-1 h-1 rounded-full bg-amber-300"></span>
          </div>
        </div>
      </div>

      {/* Main Brand Card */}
      <div className="relative z-10 max-w-md w-full text-center p-8 rounded-3xl bg-white/80 backdrop-blur-sm border border-amber-200/70 shadow-xl shadow-amber-900/5">
        {/* Animated Flying Honeybee */}
        <div className="relative h-20 mb-4 flex items-center justify-center">
          <div
            className="text-5xl transition-all duration-700 ease-in-out transform hover:scale-110"
            style={{
              transform: `translateY(${Math.sin(beePosition * 0.2) * 8}px) rotate(${Math.sin(beePosition * 0.2) * 5}deg)`,
            }}
          >
            🐝
          </div>
        </div>

        {/* Logo & Title */}
        <div className="flex items-center justify-center gap-2.5 mb-2">
          <span className="text-3xl">🍯</span>
          <h1 className="text-3xl font-extrabold tracking-tight text-amber-950 font-serif">
            {t.appTitle}
          </h1>
        </div>

        {/* Govt Badge */}
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-700/80 mb-6">
          {t.govtBadge}
        </p>

        {/* Dynamic Tagline */}
        <div className="h-14 flex flex-col items-center justify-center">
          <p
            className={`text-xl font-medium text-amber-900 transition-all duration-500 transform ${
              phase !== 'initial' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            }`}
          >
            "{t.fromHiveToHome}"
          </p>

          <p
            className={`text-sm text-amber-700 mt-1.5 font-medium transition-all duration-500 ${
              phase === 'loading' || phase === 'ready'
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-1'
            }`}
          >
            {t.loadingText}
          </p>
        </div>

        {/* Progress Bar with Honey Gold Fill */}
        <div className="w-full bg-amber-100 rounded-full h-2 mt-6 overflow-hidden p-0.5 border border-amber-200">
          <div
            className="bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 h-full rounded-full transition-all duration-100 ease-out"
            style={{ width: `${beePosition}%` }}
          />
        </div>

        {/* Skip button for presentation convenience */}
        <button
          onClick={() => {
            const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
            if (urlParams?.get('bottle')) {
              setRole('customer');
            } else {
              setRole('landing');
            }
          }}
          className="mt-6 text-xs text-amber-800/70 hover:text-amber-900 underline underline-offset-4 font-medium transition-colors cursor-pointer"
        >
          {t.skipAnimation}
        </button>
      </div>

      <div className="absolute bottom-6 text-xs text-stone-500 font-medium">
        {t.msmeFooter}
      </div>
    </div>
  );
};
