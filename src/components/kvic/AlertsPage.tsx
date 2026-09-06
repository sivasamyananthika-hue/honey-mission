import React from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { AlertCircle, AlertTriangle, CheckCircle, ArrowRight } from 'lucide-react';

export const AlertsPage: React.FC = () => {
  const { setKvicTab } = useAppState();
  const { t } = useLanguage();

  const alerts = [
    {
      id: 'alt-1',
      severity: 'high',
      title: '3 Hives Need Urgent Inspection',
      subtitle: 'Hives #07, #09, and #12 at Ramesh Apiary reported wax moth traces & water moat drying.',
      actionLabel: t.myBeeHives,
      tab: 'hives' as const,
      timestamp: 'Today, 08:30 AM',
      icon: '🔴'
    },
    {
      id: 'alt-2',
      severity: 'medium',
      title: '48 Bee-Box Subsidy Requests Pending',
      subtitle: 'Subsidized equipment applications from Coimbatore and Madurai apiarists awaiting nodal approval.',
      actionLabel: t.reviewAndAction,
      tab: 'requests' as const,
      timestamp: 'Today, 10:15 AM',
      icon: '🟡'
    },
    {
      id: 'alt-3',
      severity: 'medium',
      title: '12 Honey Batches Awaiting Quality Verification',
      subtitle: 'Automated spectrometry testing completed; final Agmark stamp sign-off pending.',
      actionLabel: t.batchQualityMonitoring,
      tab: 'quality' as const,
      timestamp: 'Yesterday',
      icon: '🟡'
    },
    {
      id: 'alt-4',
      severity: 'high',
      title: '2 Consumer Inquiries Received',
      subtitle: 'Batch HN-2026-0045 seal verification inquiry logged by retail customer.',
      actionLabel: t.consumerFeedbackReports,
      tab: 'reports' as const,
      timestamp: 'Yesterday',
      icon: '🔴'
    }
  ];

  return (
    <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-sm space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-amber-100">
        <div>
          <h2 className="text-xl font-bold text-amber-950 font-serif">
            {t.prioritySystemAlerts}
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            {t.latestAlerts}
          </p>
        </div>
        <span className="text-xs font-bold text-red-800 bg-red-100 px-3 py-1 rounded-full">
          {t.highPriorityCount}
        </span>
      </div>

      {/* ALERTS LIST (Section 22) */}
      <div className="space-y-3 pt-2">
        {alerts.map((alert) => {
          const isHigh = alert.severity === 'high';
          return (
            <div
              key={alert.id}
              className={`p-4 rounded-2xl border-2 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isHigh
                  ? 'bg-red-50/70 border-red-200 hover:border-red-300'
                  : 'bg-amber-50/70 border-amber-200 hover:border-amber-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl mt-0.5 shrink-0">{alert.icon}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className={`text-sm font-bold ${isHigh ? 'text-red-950' : 'text-amber-950'}`}>
                      {alert.title}
                    </h3>
                    <span className="text-[10px] text-stone-400 font-medium">
                      {alert.timestamp}
                    </span>
                  </div>
                  <p className="text-xs text-stone-700 mt-1 leading-relaxed">
                    {alert.subtitle}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setKvicTab(alert.tab)}
                className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 self-start sm:self-auto flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isHigh
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-amber-500 hover:bg-amber-600 text-amber-950'
                }`}
              >
                <span>{alert.actionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
