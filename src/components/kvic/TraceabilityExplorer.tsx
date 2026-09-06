import React from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { ShieldCheck, Hash, Layers, CheckCircle2, Copy } from 'lucide-react';

export const TraceabilityExplorer: React.FC = () => {
  const { batches } = useAppState();
  const { t } = useLanguage();

  const mockBlocks = [
    {
      blockHeight: '#481920',
      timestamp: '04 Sep 2026, 09:00:14 UTC',
      hash: '0x8f2a9e8b11c47932d0ea884812a3d3c8f8b890912bc0',
      batchId: 'HN-2026-0045',
      action: 'Packaged into 50 Units & Dispatched to Retail Store #14',
      status: 'Confirmed'
    },
    {
      blockHeight: '#481912',
      timestamp: '03 Sep 2026, 14:40:22 UTC',
      hash: '0x3c7e411b988f01ea2b9042e88a1c97a220cf941a580e',
      batchId: 'HN-2026-0045',
      action: 'Agmark Lab Certification Sign-off (18.2% moisture, Grade A)',
      status: 'Confirmed'
    },
    {
      blockHeight: '#481890',
      timestamp: '02 Sep 2026, 11:15:00 UTC',
      hash: '0x12a9e5b88c42a0091ef778a230dc399081e649033ba1',
      batchId: 'HN-2026-0045',
      action: 'Harvest Recorded: 25 kg raw wildflower comb (Beekeeper: Ramesh BK-001)',
      status: 'Confirmed'
    },
    {
      blockHeight: '#481804',
      timestamp: '04 Sep 2026, 06:12:44 UTC',
      hash: '0x44d189ca801eef9820bc011299ef87bba091c33219aa',
      batchId: 'BOX-2026-0018',
      action: 'Bee Box Subsidy Request Submitted (Ramesh BK-001)',
      status: 'Confirmed'
    }
  ];

  return (
    <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-amber-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">🔗</span>
            <h2 className="text-xl font-bold text-amber-950 font-serif">
              {t.ledgerExplorerTitle}
            </h2>
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            {t.ledgerSubtitle}
          </p>
        </div>
        <span className="text-xs font-mono font-bold text-amber-900 bg-amber-100 px-3 py-1 rounded-full border border-amber-300">
          {t.kvicCentralNetworkOnline} (v2.4)
        </span>
      </div>

      <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-200 text-xs text-amber-950 leading-relaxed">
        <strong>{t.complianceNoteTitle}:</strong> {t.complianceNoteDesc}
      </div>

      {/* BLOCKS LIST */}
      <div className="space-y-3 pt-2">
        {mockBlocks.map((block) => (
          <div
            key={block.blockHeight}
            className="p-4 rounded-2xl bg-stone-50 border border-stone-200 hover:border-amber-300 transition-colors space-y-2 text-xs"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-amber-950 bg-white px-2 py-0.5 rounded-lg border border-amber-200">
                  Block {block.blockHeight}
                </span>
                <span className="font-bold text-stone-900 font-mono">
                  Batch {block.batchId}
                </span>
              </div>
              <span className="text-[10px] text-stone-400 font-mono">
                {block.timestamp}
              </span>
            </div>

            <p className="font-semibold text-stone-800 text-xs">
              {block.action}
            </p>

            <div className="flex items-center justify-between pt-1 border-t border-stone-200/60 text-[11px]">
              <span className="font-mono text-stone-500 truncate max-w-xs sm:max-w-md">
                Hash: {block.hash}
              </span>
              <span className="font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full text-[10px]">
                ✓ {block.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
