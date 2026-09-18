import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { Globe, Bell, HelpCircle, Info, ChevronDown, Check, LogOut } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { role, setRole, notifications, authSession, logout } = useAppState();
  const { currentLang, setLang, languages, t } = useLanguage();
  const [langOpen, setLangOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  const unreadNotifs = notifications.filter((n) => !n.read).length;

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-amber-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Platform identity */}
          <div
            onClick={() => {
              if (authSession) {
                setRole(authSession.role);
              } else {
                setRole('login');
              }
            }}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center text-2xl border border-amber-300 shadow-inner group-hover:scale-105 transition-transform">
              🍯
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-tight text-amber-950 font-serif">
                  {t.appTitle}
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900 rounded-full border border-amber-300/60">
                  {t.govtBadge}
                </span>
              </div>
              <p className="text-[11px] text-amber-800/80 hidden md:block">
                {t.tagline} • {t.nationalHoneyMission}
              </p>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Selector Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setLangOpen(!langOpen);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-full bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 transition-colors shadow-xs cursor-pointer"
                title={t.selectLanguage}
              >
                <Globe className="w-4 h-4 text-amber-700" />
                <span className="font-semibold">
                  {languages.find((l) => l.code === currentLang)?.nativeName || 'English'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-amber-700" />
              </button>

              {langOpen && (
                <div className="absolute right-0 mt-2 w-52 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-xl border border-amber-200 py-2 z-50 max-h-80 overflow-y-auto">
                  <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-stone-500 border-b border-amber-100 mb-1">
                    {t.selectLanguage}
                  </div>
                  {languages.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => {
                        setLang(l.code);
                        setLangOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-amber-50 transition-colors cursor-pointer ${
                        currentLang === l.code
                          ? 'bg-amber-100/70 font-bold text-amber-950'
                          : 'text-stone-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-amber-900">{l.nativeName}</span>
                        <span className="text-stone-600 text-[11px]">({l.name})</span>
                      </div>
                      {currentLang === l.code && <Check className="w-4 h-4 text-amber-700" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications Bell (Only when role is beekeeper, middleman, or KVIC) */}
            {role !== 'landing' && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(!notifOpen);
                    setLangOpen(false);
                  }}
                  className="relative p-2 rounded-full text-amber-900 hover:bg-amber-100 border border-amber-200 transition-colors cursor-pointer"
                  title={t.notifications}
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotifs > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                      {unreadNotifs}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 md:w-96 max-w-sm bg-white rounded-2xl shadow-xl border border-amber-200 p-3 z-50">
                    <div className="flex items-center justify-between pb-2 border-b border-amber-100 mb-2">
                      <span className="text-xs font-bold text-amber-950 uppercase tracking-wide">
                        {t.notifications}
                      </span>
                      <span className="text-[11px] text-amber-700 font-medium">
                        {t.latestAlerts}
                      </span>
                    </div>
                    <div className="space-y-2 max-h-72 overflow-y-auto">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-2.5 rounded-xl border text-xs flex gap-2.5 items-start ${
                            n.type === 'success'
                              ? 'bg-green-50/70 border-green-200 text-green-900'
                              : n.type === 'danger'
                              ? 'bg-red-50/70 border-red-200 text-red-900'
                              : 'bg-amber-50/70 border-amber-200 text-amber-900'
                          }`}
                        >
                          <span className="text-base mt-0.5">
                            {n.type === 'success' ? '🟢' : n.type === 'danger' ? '🔴' : '🟡'}
                          </span>
                          <div className="flex-1">
                            <p className="font-medium leading-relaxed">
                              {n.id === 'notif-1'
                                ? t.notifHarvestTransferred
                                : n.id === 'notif-2'
                                ? t.notifBoxRequestReview
                                : n.id === 'notif-3'
                                ? t.notifHiveNeedsAttention
                                : n.message}
                            </p>
                            <span className="text-[10px] opacity-75 mt-1 block">
                              {n.timestamp.startsWith('Today')
                                ? n.timestamp.replace('Today', t.today)
                                : n.timestamp === 'Yesterday'
                                ? t.yesterday
                                : n.timestamp}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Help Button */}
            <button
              onClick={() => setShowHelp(true)}
              className="p-2 text-stone-600 hover:text-amber-900 hover:bg-amber-50 rounded-full transition-colors hidden sm:flex items-center gap-1 text-xs font-medium cursor-pointer"
              title={t.help}
            >
              <HelpCircle className="w-4 h-4" />
              <span>{t.help}</span>
            </button>

            {/* About Button */}
            <button
              onClick={() => setShowAbout(true)}
              className="p-2 text-stone-600 hover:text-amber-900 hover:bg-amber-50 rounded-full transition-colors hidden sm:flex items-center gap-1 text-xs font-medium cursor-pointer"
              title={t.about}
            >
              <Info className="w-4 h-4" />
              <span>{t.about}</span>
            </button>

            {/* Authenticated Staff User Status & Logout */}
            {authSession ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold">
                  <span>
                    {authSession.role === 'lab'
                      ? '🔬 Lab Incharge'
                      : authSession.role === 'beekeeper'
                      ? '🐝 Beekeeper'
                      : authSession.role === 'distributor'
                      ? '🚚 Distributor'
                      : authSession.role === 'admin'
                      ? '🏛️ Central Admin'
                      : '🏢 KVIC Officer'}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full bg-red-50 hover:bg-red-100 text-red-900 border border-red-200 transition-colors cursor-pointer"
                  title="Log out from staff portal"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <>
                {/* Guest / Public Navigation Controls */}
                {role === 'customer' && (
                  <button
                    onClick={() => setRole('login')}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-full bg-amber-500 hover:bg-amber-600 text-amber-950 shadow-xs transition-all cursor-pointer"
                  >
                    <span>Staff Login</span>
                  </button>
                )}

                {role !== 'customer' && role !== 'login' && (
                  <button
                    onClick={() => setRole('login')}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors cursor-pointer"
                    title="Staff Login"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Back to Login</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </header>

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-amber-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-amber-100 mb-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🍯</span>
                <h3 className="text-lg font-bold text-amber-950 font-serif">
                  {t.appTitle} - {t.userGuideTitle}
                </h3>
              </div>
              <button
                onClick={() => setShowHelp(false)}
                className="text-stone-400 hover:text-stone-600 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3 text-xs sm:text-sm text-stone-700 leading-relaxed">
              <p>
                {t.userGuideIntro}
              </p>
              <div className="bg-amber-50 p-3 rounded-2xl border border-amber-200 space-y-1.5">
                <p className="font-semibold text-amber-900">🐝 {t.forBeekeepersTitle}:</p>
                <p>{t.forBeekeepersDesc}</p>
              </div>
              <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-200 space-y-1.5">
                <p className="font-semibold text-emerald-900">🚚 {t.forDistributorsTitle}:</p>
                <p>{t.forDistributorsDesc}</p>
              </div>
              <div className="bg-stone-50 p-3 rounded-2xl border border-stone-200 space-y-1.5">
                <p className="font-semibold text-stone-900">🏢 {t.forKvicTitle}:</p>
                <p>{t.forKvicDesc}</p>
              </div>
            </div>
            <button
              onClick={() => setShowHelp(false)}
              className="mt-6 w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold rounded-xl transition-colors cursor-pointer"
            >
              {t.done}
            </button>
          </div>
        </div>
      )}

      {/* About Modal */}
      {showAbout && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-amber-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-amber-100 mb-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🏛️</span>
                <h3 className="text-lg font-bold text-amber-950 font-serif">
                  {t.about} • {t.aboutTitle}
                </h3>
              </div>
              <button
                onClick={() => setShowAbout(false)}
                className="text-stone-400 hover:text-stone-600 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3 text-xs sm:text-sm text-stone-700 leading-relaxed">
              <p>
                {t.aboutDesc1}
              </p>
              <div className="grid grid-cols-2 gap-2 text-center my-3">
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                  <span className="text-xl font-bold text-amber-950 block">{t.beeBoxesDistributedCount}</span>
                  <span className="text-[11px] text-amber-800">{t.beeBoxesDistributedLabel}</span>
                </div>
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                  <span className="text-xl font-bold text-amber-950 block">{t.beekeepersTrainedCount}</span>
                  <span className="text-[11px] text-amber-800">{t.beekeepersTrainedLabel}</span>
                </div>
              </div>
              <p>
                {t.aboutDesc2}
              </p>
            </div>
            <button
              onClick={() => setShowAbout(false)}
              className="mt-6 w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold rounded-xl transition-colors cursor-pointer"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
