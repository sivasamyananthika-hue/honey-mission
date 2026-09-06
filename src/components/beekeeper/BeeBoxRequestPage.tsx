import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { BeeBoxRequest } from '../../types';
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';
import { HoneycombBg } from '../common/HoneycombBg';
import confetti from 'canvas-confetti';

export const BeeBoxRequestPage: React.FC = () => {
  const { submitBoxRequest, setBeekeeperTab } = useAppState();
  const { t } = useLanguage();

  const [boxesCount, setBoxesCount] = useState<number>(2);
  const [boxType, setBoxType] = useState('Standard Bee Box (Langstroth 10-frame)');
  const [reason, setReason] = useState('Expansion of apiary for autumn flower blossom');
  const [farmLocation, setFarmLocation] = useState('Farm A, Pollachi Road, Coimbatore');

  const [submittedReq, setSubmittedReq] = useState<BeeBoxRequest | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const req = submitBoxRequest({
      boxesCount: Number(boxesCount) || 2,
      boxType,
      reason,
      farmLocation,
    });

    setSubmittedReq(req);
    setShowSuccessModal(true);

    try {
      confetti({
        particleCount: 40,
        spread: 50,
        origin: { y: 0.6 },
        colors: ['#F59E0B', '#D97706', '#16A34A']
      });
    } catch (err) {
      // safe
    }
  };

  return (
    <div className="relative pb-24 md:pb-12">
      <HoneycombBg />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
        
        {/* Navigation & Header */}
        <div className="flex items-center justify-between">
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
                <span className="text-2xl">📦</span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-950 font-serif tracking-tight">
                  {t.requestBoxTitle}
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
                {t.requestBoxDesc}
              </p>
            </div>
          </div>

          <button
            onClick={() => setBeekeeperTab('requests-history')}
            className="text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 px-3 py-2 rounded-xl border border-amber-300 transition-colors cursor-pointer"
          >
            {t.myRequests} →
          </button>
        </div>

        {/* REQUEST FORM */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-amber-300 shadow-md">
          
          <div className="mb-6 p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs sm:text-sm text-amber-950 space-y-1">
            <p className="font-bold flex items-center gap-1.5 text-amber-900">
              <ShieldCheck className="w-4 h-4 text-amber-700" /> {t.kvicSubsidy}
            </p>
            <p className="text-stone-600">
              {t.requestBoxDesc}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Number of boxes required */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-950 mb-2">
                {t.numBoxesRequired}
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="1"
                  max="20"
                  required
                  value={boxesCount}
                  onChange={(e) => setBoxesCount(Number(e.target.value))}
                  className="w-32 px-4 py-3.5 rounded-2xl border-2 border-amber-200 bg-amber-50/40 text-stone-900 font-extrabold text-xl focus:border-amber-500 focus:outline-none transition-colors"
                />
                <span className="text-sm text-stone-600 font-medium">
                  {t.boxType}
                </span>
              </div>
            </div>

            {/* Preferred box type */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-950 mb-2">
                {t.boxType}
              </label>
              <select
                value={boxType}
                onChange={(e) => setBoxType(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-amber-200 bg-amber-50/40 text-stone-900 font-semibold text-base focus:border-amber-500 focus:outline-none transition-colors"
              >
                <option value="Standard Bee Box (Langstroth 10-frame)">{t.boxTypeStandard}</option>
                <option value="Newton Hive (7-frame ISI Type A)">{t.boxTypeNewton}</option>
                <option value="Dammer Stingless Bee Box">{t.boxTypeDammer}</option>
              </select>
            </div>

            {/* Reason */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-950 mb-2">
                {t.reasonForReq}
              </label>
              <textarea
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={t.reasonForReq}
                className="w-full px-4 py-3 rounded-2xl border-2 border-amber-200 bg-amber-50/40 text-stone-900 font-medium text-sm focus:border-amber-500 focus:outline-none transition-colors"
              />
            </div>

            {/* Farm / location */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-950 mb-2">
                {t.farmLocation}
              </label>
              <input
                type="text"
                required
                value={farmLocation}
                onChange={(e) => setFarmLocation(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-amber-200 bg-amber-50/40 text-stone-900 font-semibold text-sm focus:border-amber-500 focus:outline-none transition-colors"
              />
            </div>

            {/* Submit button */}
            <button
              type="submit"
              className="w-full py-4 px-6 rounded-2xl bg-amber-500 hover:bg-amber-600 text-amber-950 font-extrabold text-base shadow-lg shadow-amber-500/20 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
            >
              📦 {t.submitBoxRequest}
            </button>
          </form>
        </div>

      </div>

      {/* SUCCESS MODAL WITH TIMELINE */}
      {showSuccessModal && submittedReq && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border-2 border-amber-300 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-3xl bg-green-100 border-2 border-green-300 flex items-center justify-center text-3xl mx-auto mb-3">
              ✅
            </div>

            <h3 className="text-2xl font-extrabold text-amber-950 font-serif mb-1">
              {t.requestSubmittedSuccess}
            </h3>

            <p className="text-xs text-stone-500 mb-4">
              {t.requestBoxDesc}
            </p>

            {/* Request ID badge */}
            <div className="p-3.5 bg-amber-50 rounded-2xl border-2 border-amber-200 mb-5">
              <span className="text-[11px] font-bold text-amber-700 uppercase tracking-widest block">
                ID
              </span>
              <span className="text-2xl font-extrabold text-amber-950 font-mono tracking-wider">
                {submittedReq.id}
              </span>
              <span className="text-xs text-amber-800 font-bold block mt-1">
                🟡 {t.status}: {t.underReview}
              </span>
            </div>

            {/* Status Timeline */}
            <div className="mb-6 text-left">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">
                {t.honeyLifecycle}
              </h4>

              <div className="space-y-3 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-amber-200">
                <div className="relative flex items-center gap-3 pl-0.5">
                  <div className="w-5 h-5 rounded-full bg-green-600 text-white flex items-center justify-center font-bold text-[10px] ring-4 ring-white z-10 shrink-0">
                    ✓
                  </div>
                  <div className="flex-1 text-xs">
                    <span className="font-bold text-stone-900 block">{t.submit}</span>
                    <span className="text-[10px] text-stone-500">05 Sep 2026 • {t.loggedStatus}</span>
                  </div>
                </div>

                <div className="relative flex items-center gap-3 pl-0.5">
                  <div className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold text-[10px] ring-4 ring-white z-10 shrink-0 animate-pulse">
                    ●
                  </div>
                  <div className="flex-1 text-xs">
                    <span className="font-bold text-amber-900 block">{t.underReview}</span>
                    <span className="text-[10px] text-stone-500">{t.districtNodalOfficer}</span>
                  </div>
                </div>

                <div className="relative flex items-center gap-3 pl-0.5">
                  <div className="w-5 h-5 rounded-full bg-stone-300 text-stone-600 flex items-center justify-center font-bold text-[10px] ring-4 ring-white z-10 shrink-0">
                    ○
                  </div>
                  <div className="flex-1 text-xs">
                    <span className="font-medium text-stone-400 block">{t.statusApproved}</span>
                    <span className="text-[10px] text-stone-400">{t.needsOfficerReview}</span>
                  </div>
                </div>

                <div className="relative flex items-center gap-3 pl-0.5">
                  <div className="w-5 h-5 rounded-full bg-stone-300 text-stone-600 flex items-center justify-center font-bold text-[10px] ring-4 ring-white z-10 shrink-0">
                    ○
                  </div>
                  <div className="flex-1 text-xs">
                    <span className="font-medium text-stone-400 block">{t.delivered}</span>
                    <span className="text-[10px] text-stone-400">{t.dispatchReady}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setShowSuccessModal(false);
                  setBeekeeperTab('requests-history');
                }}
                className="flex-1 py-3 px-4 bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                {t.myRequests} →
              </button>
              <button
                onClick={() => {
                  setShowSuccessModal(false);
                  setBeekeeperTab('dashboard');
                }}
                className="px-4 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                {t.done}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
