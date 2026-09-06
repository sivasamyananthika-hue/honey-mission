import React from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { ArrowLeft, Box, CheckCircle2, Clock, Truck, Plus } from 'lucide-react';
import { HoneycombBg } from '../common/HoneycombBg';

export const RequestHistoryPage: React.FC = () => {
  const { boxRequests, setBeekeeperTab } = useAppState();
  const { t } = useLanguage();

  const rameshRequests = boxRequests.filter((r) => r.beekeeperId === 'BK-001');

  const getTimelineStepLabel = (step: string) => {
    const s = step.toLowerCase();
    if (s.includes('submit')) return t.submit;
    if (s.includes('review')) return t.underReview;
    if (s.includes('approve')) return t.statusApproved;
    if (s.includes('deliver')) return t.delivered;
    return step;
  };

  const getTimelineDateLabel = (dateStr: string) => {
    if (dateStr.toLowerCase().includes('pending')) return t.needsOfficerReview;
    if (dateStr.toLowerCase().includes('awaiting')) return t.dispatchReady;
    return dateStr;
  };

  return (
    <div className="relative pb-24 md:pb-12">
      <HoneycombBg />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
        
        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
                  {t.myRequests}
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
                {t.requestBoxDesc}
              </p>
            </div>
          </div>

          <button
            onClick={() => setBeekeeperTab('request-box')}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-amber-500 hover:bg-amber-600 text-amber-950 font-extrabold rounded-2xl shadow-sm hover:shadow transition-all cursor-pointer text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>{t.requestNewBeeBox}</span>
          </button>
        </div>

        {/* REQUEST CARDS LIST */}
        <div className="space-y-4">
          {rameshRequests.map((req) => {
            const isDelivered = req.status === 'delivered';
            const isApproved = req.status === 'approved';

            return (
              <div
                key={req.id}
                className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-amber-200 shadow-sm hover:shadow-md transition-all space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-amber-100">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono font-bold px-3 py-1 bg-amber-100 text-amber-950 rounded-xl border border-amber-300">
                      {req.id}
                    </span>
                    <span className="text-base font-bold text-stone-900 font-serif">
                      {req.boxesCount} {t.beeBoxesDistributedLabel} ({req.boxType.split('(')[0].trim()})
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full self-start sm:self-auto ${
                      isDelivered
                        ? 'bg-green-100 text-green-800'
                        : isApproved
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {isDelivered
                      ? `🟢 ${t.delivered}`
                      : isApproved
                      ? `🟢 ${t.statusApproved}`
                      : `🟡 ${t.underReview}`}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm text-stone-700">
                  <div>
                    <span className="text-stone-500 block text-xs">{t.date}</span>
                    <span className="font-semibold text-stone-900">{req.submittedDate}</span>
                  </div>
                  <div>
                    <span className="text-stone-500 block text-xs">{t.location}</span>
                    <span className="font-semibold text-stone-900">{req.farmLocation}</span>
                  </div>
                  <div>
                    <span className="text-stone-500 block text-xs">{t.reasonForReq}</span>
                    <span className="font-semibold text-stone-900">{req.reason}</span>
                  </div>
                </div>

                {/* Progress Steps */}
                <div className="pt-2">
                  <div className="grid grid-cols-4 gap-1 text-center text-[10px] sm:text-xs">
                    {req.timeline.map((tItem, idx) => (
                      <div key={idx} className="flex flex-col items-center">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center font-bold mb-1 ${
                            tItem.done
                              ? 'bg-green-600 text-white'
                              : 'bg-stone-200 text-stone-500'
                          }`}
                        >
                          {tItem.done ? '✓' : idx + 1}
                        </div>
                        <span className={`font-semibold ${tItem.done ? 'text-stone-900' : 'text-stone-400'}`}>
                          {getTimelineStepLabel(tItem.step)}
                        </span>
                        <span className="text-[9px] text-stone-400 truncate max-w-[80px]">
                          {getTimelineDateLabel(tItem.date)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};
