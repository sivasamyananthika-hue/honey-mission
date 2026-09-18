import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { BeeBoxRequest } from '../../types';
import { Check, X, Eye, CheckCircle2, Clock } from 'lucide-react';
import confetti from 'canvas-confetti';

interface BeeBoxRequestsProps {
  boxRequests?: BeeBoxRequest[];
}

export const BeeBoxRequests: React.FC<BeeBoxRequestsProps> = ({ boxRequests: propBoxRequests }) => {
  const { boxRequests: appBoxRequests, approveBoxRequest, rejectBoxRequest } = useAppState();
  const boxRequests = propBoxRequests || appBoxRequests;
  const { t } = useLanguage();
  const [selectedReq, setSelectedReq] = useState<BeeBoxRequest | null>(null);
  const [approvedToast, setApprovedToast] = useState<string | null>(null);

  const handleApprove = (req: BeeBoxRequest) => {
    approveBoxRequest(req.id);
    setApprovedToast(`✅ ${req.id} - ${t.approvedSuccess} (${req.beekeeperName})`);
    
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.5 },
        colors: ['#16A34A', '#F59E0B', '#22C55E']
      });
    } catch (e) {
      // safe
    }

    setTimeout(() => {
      setApprovedToast(null);
    }, 4000);
  };

  const handleReject = (req: BeeBoxRequest) => {
    rejectBoxRequest(req.id);
  };

  return (
    <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-sm space-y-5">
      
      {/* Toast Notification */}
      {approvedToast && (
        <div className="p-4 rounded-2xl bg-green-100 border-2 border-green-300 text-green-950 font-bold text-xs sm:text-sm flex items-center justify-between shadow-md animate-in slide-in-from-top duration-200">
          <span>{approvedToast}</span>
          <button
            onClick={() => setApprovedToast(null)}
            className="text-green-800 hover:text-green-950 text-base"
          >
            ✕
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-amber-100">
        <div>
          <h2 className="text-xl font-bold text-amber-950 font-serif">
            {t.beeBoxApprovals}
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            {t.reviewAndGrantSubsidized}
          </p>
        </div>
        <span className="text-xs font-bold text-amber-900 bg-amber-100 px-3 py-1 rounded-full">
          {boxRequests.filter(r => r.status === 'under_review').length} {t.pendingOfficerDecision}
        </span>
      </div>

      {/* MOBILE CARD LIST (md:hidden) */}
      <div className="md:hidden space-y-3">
        {boxRequests.map((req) => {
          const isApproved = req.status === 'approved';
          const isDelivered = req.status === 'delivered';
          const isPending = req.status === 'under_review' || req.status === 'submitted';

          return (
            <div
              key={req.id}
              className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-950 border border-amber-300">
                    {req.id}
                  </span>
                  <h3 className="text-sm font-bold text-stone-900 font-serif mt-1">
                    {req.beekeeperName}
                  </h3>
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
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

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 bg-white rounded-xl border border-amber-100">
                  <span className="text-[10px] text-stone-500 uppercase font-semibold block">
                    {t.boxesRequested}
                  </span>
                  <span className="font-bold text-stone-900 block">
                    {req.boxesCount}
                  </span>
                  <span className="text-[10px] text-stone-500 block truncate">
                    {req.boxType.split('(')[0].trim()}
                  </span>
                </div>

                <div className="p-2.5 bg-white rounded-xl border border-amber-100">
                  <span className="text-[10px] text-stone-500 uppercase font-semibold block">
                    {t.farmLocationLabel}
                  </span>
                  <span className="font-medium text-stone-800 block truncate">
                    {req.farmLocation.split(',')[0]}
                  </span>
                  <span className="text-[10px] text-stone-400 block">
                    {req.submittedDate}
                  </span>
                </div>
              </div>

              {/* Mobile Actions */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => setSelectedReq(req)}
                  className="flex-1 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition-colors cursor-pointer text-center"
                >
                  {t.details}
                </button>

                {isPending && (
                  <>
                    <button
                      onClick={() => handleApprove(req)}
                      className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors cursor-pointer shadow-xs inline-flex items-center justify-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{t.btnApprove}</span>
                    </button>

                    <button
                      onClick={() => handleReject(req)}
                      className="px-3 py-2 rounded-xl bg-red-100 hover:bg-red-200 text-red-700 font-bold text-xs transition-colors cursor-pointer inline-flex items-center justify-center"
                      title={t.btnReject}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </>
                )}

                {isApproved && (
                  <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1 px-2 py-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{t.dispatchReady}</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* DESKTOP REQUESTS TABLE (hidden md:block) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-amber-200 text-stone-500 font-bold uppercase tracking-wider text-[11px]">
              <th className="pb-3 px-3">ID</th>
              <th className="pb-3 px-3">{t.beekeeperNameCol}</th>
              <th className="pb-3 px-3">{t.boxesRequested}</th>
              <th className="pb-3 px-3">{t.location}</th>
              <th className="pb-3 px-3">{t.date}</th>
              <th className="pb-3 px-3">{t.status}</th>
              <th className="pb-3 px-3 text-right">{t.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-100 text-stone-800">
            {boxRequests.map((req) => {
              const isApproved = req.status === 'approved';
              const isDelivered = req.status === 'delivered';
              const isPending = req.status === 'under_review' || req.status === 'submitted';

              return (
                <tr key={req.id} className="hover:bg-amber-50/50 transition-colors">
                  <td className="py-3.5 px-3 font-mono font-bold text-amber-950">
                    {req.id}
                  </td>
                  <td className="py-3.5 px-3 font-bold text-stone-900">
                    {req.beekeeperName}
                  </td>
                  <td className="py-3.5 px-3 font-semibold text-stone-900">
                    {req.boxesCount} ({req.boxType.split('(')[0].trim()})
                  </td>
                  <td className="py-3.5 px-3 text-stone-600">
                    {req.farmLocation.split(',')[0]}
                  </td>
                  <td className="py-3.5 px-3 text-stone-600">
                    {req.submittedDate}
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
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
                  </td>
                  <td className="py-3.5 px-3 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      onClick={() => setSelectedReq(req)}
                      className="px-2.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition-colors cursor-pointer"
                      title={t.details}
                    >
                      {t.details}
                    </button>

                    {isPending && (
                      <>
                        <button
                          onClick={() => handleApprove(req)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors cursor-pointer shadow-xs inline-flex items-center gap-1"
                          title={t.btnApprove}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{t.btnApprove}</span>
                        </button>

                        <button
                          onClick={() => handleReject(req)}
                          className="px-2.5 py-1.5 rounded-xl bg-red-100 hover:bg-red-200 text-red-700 font-bold text-xs transition-colors cursor-pointer"
                          title={t.btnReject}
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>{t.btnReject}</span>
                        </button>
                      </>
                    )}

                    {isApproved && (
                      <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1 px-2 py-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t.dispatchReady}</span>
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* VIEW REQUEST MODAL */}
      {selectedReq && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border-2 border-amber-300 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-amber-100 mb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  {t.requestBoxTitle}
                </span>
                <h3 className="text-xl font-bold text-amber-950 font-mono">
                  {selectedReq.id}
                </h3>
              </div>
              <button
                onClick={() => setSelectedReq(null)}
                className="text-stone-400 hover:text-stone-600 text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-stone-700">
              <div className="p-3 bg-amber-50 rounded-2xl space-y-1.5 border border-amber-200">
                <p><strong>{t.beekeeperNameCol}:</strong> {selectedReq.beekeeperName} ({selectedReq.beekeeperId})</p>
                <p><strong>{t.boxesRequested}:</strong> {selectedReq.boxesCount}</p>
                <p><strong>{t.boxType}:</strong> {selectedReq.boxType}</p>
                <p><strong>{t.farmLocationLabel}:</strong> {selectedReq.farmLocation}</p>
                <p><strong>{t.date}:</strong> {selectedReq.submittedDate}</p>
              </div>

              <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200">
                <strong className="block mb-1 text-stone-900">{t.reasonForReq}:</strong>
                <p className="text-stone-600">{selectedReq.reason}</p>
              </div>
            </div>

            <div className="mt-6 flex gap-2">
              {(selectedReq.status === 'under_review' || selectedReq.status === 'submitted') && (
                <button
                  onClick={() => {
                    handleApprove(selectedReq);
                    setSelectedReq(null);
                  }}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  {t.btnApprove}
                </button>
              )}
              <button
                onClick={() => setSelectedReq(null)}
                className="px-4 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
