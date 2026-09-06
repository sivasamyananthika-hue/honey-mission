import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { BeekeeperTab } from '../../types';
import { X, QrCode, Plus, User, Package, Clock } from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const { beekeeperTab, setBeekeeperTab, setRole } = useAppState();
  const { t } = useLanguage();
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const navItems: { tab: BeekeeperTab; label: string; emoji: string }[] = [
    { tab: 'dashboard', label: t.home, emoji: '🏠' },
    { tab: 'hives', label: t.hivesNav, emoji: '🐝' },
    { tab: 'batches', label: t.batchesNav, emoji: '🗂️' },
    { tab: 'harvest', label: t.harvestNav, emoji: '🍯' },
    { tab: 'supply-chain', label: t.supplyNav, emoji: '🚚' },
  ];

  return (
    <>
      <nav aria-label="Mobile Navigation" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-amber-200/90 shadow-lg px-1 py-1 flex justify-around items-center">
        {navItems.map((item) => {
          const isActive = beekeeperTab === item.tab;
          return (
            <button
              key={item.tab}
              onClick={() => {
                setBeekeeperTab(item.tab);
                setShowMoreMenu(false);
              }}
              className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-2xl transition-all min-w-[48px] min-h-[48px] cursor-pointer ${
                isActive
                  ? 'text-amber-950 font-black bg-amber-100/90 scale-105'
                  : 'text-stone-500 font-semibold hover:text-amber-800'
              }`}
            >
              <span className="text-xl leading-none mb-0.5">{item.emoji}</span>
              <span className="text-[10px] tracking-tight">{item.label}</span>
            </button>
          );
        })}

        {/* More button */}
        <button
          onClick={() => setShowMoreMenu(!showMoreMenu)}
          className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-2xl transition-all min-w-[48px] min-h-[48px] cursor-pointer ${
            showMoreMenu || beekeeperTab === 'traceability' || beekeeperTab === 'create-batch' || beekeeperTab === 'profile'
              ? 'text-amber-950 font-black bg-amber-100/90'
              : 'text-stone-500 font-semibold hover:text-amber-800'
          }`}
        >
          <span className="text-xl leading-none mb-0.5">☰</span>
          <span className="text-[10px] tracking-tight">{t.more}</span>
        </button>
      </nav>

      {/* Slide-up "More" Menu Modal for mobile */}
      {showMoreMenu && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex flex-col justify-end">
          <div className="bg-white rounded-t-3xl p-5 border-t border-amber-300 shadow-2xl space-y-3 animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between pb-2 border-b border-amber-100">
              <span className="text-sm font-bold text-amber-950 flex items-center gap-2">
                <span>🐝</span> {t.additionalActions}
              </span>
              <button
                onClick={() => setShowMoreMenu(false)}
                className="p-1.5 text-stone-400 hover:text-stone-600 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                onClick={() => {
                  setBeekeeperTab('traceability');
                  setShowMoreMenu(false);
                }}
                className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-left hover:bg-amber-100 cursor-pointer active:scale-98"
              >
                <span className="text-xl block mb-1">🔗</span>
                <span className="text-xs font-bold text-amber-950 block">{t.traceability}</span>
                <span className="text-[10px] text-stone-500">{t.honeyLifecycle}</span>
              </button>

              <button
                onClick={() => {
                  setBeekeeperTab('create-batch');
                  setShowMoreMenu(false);
                }}
                className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-left hover:bg-amber-100 cursor-pointer active:scale-98"
              >
                <span className="text-xl block mb-1">➕</span>
                <span className="text-xs font-bold text-amber-950 block">{t.createBatch}</span>
                <span className="text-[10px] text-stone-500">{t.groupHives}</span>
              </button>

              <button
                onClick={() => {
                  setBeekeeperTab('profile');
                  setShowMoreMenu(false);
                }}
                className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-left hover:bg-amber-100 cursor-pointer active:scale-98"
              >
                <span className="text-xl block mb-1">👤</span>
                <span className="text-xs font-bold text-amber-950 block">{t.profile}</span>
                <span className="text-[10px] text-stone-500">{t.registrationNo}</span>
              </button>

              <button
                onClick={() => {
                  setBeekeeperTab('request-box');
                  setShowMoreMenu(false);
                }}
                className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-left hover:bg-amber-100 cursor-pointer active:scale-98"
              >
                <span className="text-xl block mb-1">📦</span>
                <span className="text-xs font-bold text-amber-950 block">{t.requestBoxes}</span>
                <span className="text-[10px] text-stone-500">{t.kvicSubsidy}</span>
              </button>
            </div>

            <div className="pt-2 border-t border-amber-100">
              <button
                onClick={() => {
                  setShowMoreMenu(false);
                  setRole('landing');
                }}
                className="w-full py-3 text-center text-xs font-bold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-2xl cursor-pointer"
              >
                {t.switchRole}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
