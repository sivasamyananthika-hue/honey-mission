import React, { useState } from 'react';
import { useAppState, DEMO_STAFF_ACCOUNTS } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { HoneycombBg, FloatingBeesBg } from '../common/HoneycombBg';
import { supabase } from '../../services/supabaseClient';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowLeft,
  ShoppingBag,
  Sparkles
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, setRole, setActiveBottleId } = useAppState();
  const { t } = useLanguage();

  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleNotice, setGoogleNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setGoogleNotice(null);

    const cleanEmail = emailInput.trim();
    if (!cleanEmail) {
      setError('Please enter your email address.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const res = login(cleanEmail);
      setLoading(false);
      if (!res.success) {
        setError(res.error || 'Invalid staff email.');
      }
    }, 250);
  };

  const handleSelectDemoAccount = (demoEmail: string) => {
    setEmailInput(demoEmail);
    setPasswordInput('••••••••');
    setError(null);
    setGoogleNotice(null);
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    if (supabase) {
      try {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: window.location.origin
          }
        });
        if (error) {
          setGoogleNotice('Google Sign-in is ready for OAuth provider configuration in your Supabase dashboard.');
        }
      } catch {
        setGoogleNotice('Google Sign-in is ready for OAuth provider configuration in your Supabase dashboard.');
      }
    } else {
      setGoogleNotice('Google Sign-in is ready for OAuth provider configuration in your Supabase dashboard.');
    }
  };

  const handleContinueAsGuest = () => {
    setActiveBottleId(null);
    setRole('customer');
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-4 sm:p-6 bg-[#F8F9FA] overflow-hidden">
      <HoneycombBg />
      <FloatingBeesBg />

      <div className="relative z-10 w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-200/80 space-y-6 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-xl shadow-xs text-white">
              🍯
            </div>
            <span className="text-sm font-black tracking-widest text-amber-950 uppercase">
              HONEY MISSION
            </span>
          </div>

          <div className="pt-2">
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-stone-900 tracking-tight">
              Hi, Welcome Back!
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Enter your credentials to access your dashboard
            </p>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email Field */}
          <div className="space-y-1.5 text-left">
            <label
              htmlFor="login-email"
              className="text-xs font-semibold text-stone-700 block"
            >
              Email
            </label>
            <div className="relative">
              <input
                id="login-email"
                type="email"
                value={emailInput}
                onChange={(e) => {
                  setEmailInput(e.target.value);
                  setError(null);
                }}
                placeholder="Enter your email"
                className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20 text-stone-900 text-sm font-medium outline-hidden transition-all placeholder:text-stone-400"
                autoComplete="email"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-1.5 text-left">
            <label
              htmlFor="login-password"
              className="text-xs font-semibold text-stone-700 block"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  setError(null);
                }}
                placeholder="Enter your password"
                className="w-full px-4 py-3 pr-11 rounded-xl bg-stone-50 border border-stone-200 focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20 text-stone-900 text-sm font-medium outline-hidden transition-all placeholder:text-stone-400"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors cursor-pointer"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2 animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Google notice */}
          {googleNotice && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2 animate-in fade-in duration-200">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{googleNotice}</span>
            </div>
          )}

          {/* Warm Honey/Amber Honey Mission Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 active:scale-[0.99] text-amber-950 font-black text-sm flex items-center justify-center gap-2 shadow-md shadow-amber-500/25 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <span>Logging in...</span>
            ) : (
              <span>Login</span>
            )}
          </button>

          {/* "Or" Divider */}
          <div className="relative flex items-center justify-center my-4">
            <div className="border-t border-stone-200 w-full" />
            <span className="bg-white px-3 text-xs font-medium text-stone-400">
              Or
            </span>
            <div className="border-t border-stone-200 w-full" />
          </div>

          {/* Sign in with Google Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="w-full py-3 px-4 rounded-xl border border-stone-200 hover:border-stone-300 bg-white hover:bg-stone-50 text-stone-700 font-semibold text-xs flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-2xs active:scale-[0.99]"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Sign in with Google</span>
          </button>
        </form>

        {/* Demo Roles Helper Chips */}
        <div className="bg-stone-50 rounded-2xl p-3.5 border border-stone-200 text-left space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-600" />
              <span>Demo Roles (Click to Quick-Fill)</span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => handleSelectDemoAccount('lab@honeymission.demo')}
              className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                emailInput === 'lab@honeymission.demo'
                  ? 'bg-amber-100 border-amber-400 font-bold text-amber-950'
                  : 'bg-white border-stone-200 hover:bg-stone-100/70 text-stone-800'
              }`}
            >
              <div className="flex items-center gap-1 text-[11px] font-bold">
                <span>🔬</span>
                <span>Lab Incharge</span>
              </div>
              <span className="font-mono text-[9px] text-stone-400 truncate block">
                lab@honeymission.demo
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectDemoAccount('beekeeper@honeymission.demo')}
              className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                emailInput === 'beekeeper@honeymission.demo'
                  ? 'bg-amber-100 border-amber-400 font-bold text-amber-950'
                  : 'bg-white border-stone-200 hover:bg-stone-100/70 text-stone-800'
              }`}
            >
              <div className="flex items-center gap-1 text-[11px] font-bold">
                <span>🐝</span>
                <span>Beekeeper</span>
              </div>
              <span className="font-mono text-[9px] text-stone-400 truncate block">
                beekeeper@honeymission.demo
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectDemoAccount('distributor@honeymission.demo')}
              className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                emailInput === 'distributor@honeymission.demo'
                  ? 'bg-emerald-100 border-emerald-400 font-bold text-emerald-950'
                  : 'bg-white border-stone-200 hover:bg-stone-100/70 text-stone-800'
              }`}
            >
              <div className="flex items-center gap-1 text-[11px] font-bold">
                <span>🚚</span>
                <span>Distributor</span>
              </div>
              <span className="font-mono text-[9px] text-stone-400 truncate block">
                distributor@honeymission.demo
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectDemoAccount('kvic@honeymission.demo')}
              className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                emailInput === 'kvic@honeymission.demo'
                  ? 'bg-stone-200 border-stone-400 font-bold text-stone-950'
                  : 'bg-white border-stone-200 hover:bg-stone-100/70 text-stone-800'
              }`}
            >
              <div className="flex items-center gap-1 text-[11px] font-bold">
                <span>🏢</span>
                <span>KVIC Officer</span>
              </div>
              <span className="font-mono text-[9px] text-stone-400 truncate block">
                kvic@honeymission.demo
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectDemoAccount('admin@honeymission.demo')}
              className={`p-2 rounded-xl border text-left transition-all cursor-pointer col-span-2 ${
                emailInput === 'admin@honeymission.demo'
                  ? 'bg-slate-900 border-slate-700 font-bold text-amber-400'
                  : 'bg-white border-stone-200 hover:bg-stone-100/70 text-stone-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[11px] font-bold">
                  <span>🛡️</span>
                  <span>National Administrator</span>
                </div>
                <span className="text-[9px] bg-slate-800 text-amber-300 px-2 py-0.5 rounded-full font-bold">All Districts</span>
              </div>
              <span className="font-mono text-[9px] text-stone-400 truncate block mt-0.5">
                admin@honeymission.demo
              </span>
            </button>
          </div>
        </div>

        {/* Guest Action */}
        <div className="pt-2 border-t border-stone-100">
          <button
            type="button"
            onClick={handleContinueAsGuest}
            className="w-full py-3 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.99]"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-emerald-700" />
            <span>Continue as Guest / Explore as User (No Login)</span>
          </button>
        </div>

      </div>
    </div>
  );
};
