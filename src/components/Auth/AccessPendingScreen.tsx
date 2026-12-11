import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Clock, ShieldAlert, ShieldCheck, RefreshCw, LogOut, Mail } from 'lucide-react';
import { AUTHORIZED_EMAIL, useAuth } from '../../context/AuthContext';

export const AccessPendingScreen: React.FC = () => {
  const { user, accessStatus, error, refreshAccessStatus, logout } = useAuth();
  const [checking, setChecking] = useState(false);

  const handleRefresh = async () => {
    setChecking(true);
    try {
      await refreshAccessStatus();
    } finally {
      setChecking(false);
    }
  };

  const isChecking = accessStatus === 'checking' || checking;
  const isRejected = accessStatus === 'rejected';

  return (
    <div className="min-h-screen w-full bg-[#F5F5F7] flex flex-col justify-between text-[#1C1C1E] relative overflow-hidden">
      {/* Subtle Ambient Glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-amber-300/15 blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-40 w-96 h-96 rounded-full bg-blue-300/15 blur-3xl pointer-events-none" />

      {/* Top Brand Header */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/assets/aistudio/IMG-20261009-WA0000_7f6c8d89.jpg"
            alt="সুজলা সীড ফার্ম (SUJOLA SEED FARM)"
            className="w-10 h-10 rounded-full object-cover shadow-md border border-amber-200/80 bg-white shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-bold tracking-tight text-[#1C1C1E] truncate">
              সুজলা সীড ফার্ম ( SUJOLA SEED FARM )
            </h1>
            <p className="text-[11px] text-gray-500 font-medium truncate">
              Authorized Seed Management &amp; Billing Portal
            </p>
          </div>
        </div>

        <button
          onClick={() => logout()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-gray-200 text-xs font-semibold text-gray-700 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer shrink-0 shadow-2xs"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </header>

      {/* Main Status Card */}
      <main className="relative z-10 w-full max-w-lg mx-auto px-4 py-6 flex-1 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="w-full bg-white rounded-3xl border border-black/[0.08] shadow-xl shadow-black/5 p-6 sm:p-8 space-y-6"
        >
          {/* Icon + Headline */}
          <div className="flex flex-col items-center text-center gap-3">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center border ${
                isRejected
                  ? 'bg-red-50 border-red-200 text-[#FF3B30]'
                  : isChecking
                  ? 'bg-blue-50 border-blue-200 text-[#007AFF]'
                  : 'bg-amber-50 border-amber-200 text-[#FF9500]'
              }`}
            >
              {isRejected ? (
                <ShieldAlert className="w-7 h-7" />
              ) : isChecking ? (
                <RefreshCw className="w-7 h-7 animate-spin" />
              ) : (
                <Clock className="w-7 h-7" />
              )}
            </div>

            <div className="space-y-1">
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                  isRejected
                    ? 'bg-red-100 text-red-700'
                    : isChecking
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {isRejected
                  ? 'Access Denied'
                  : isChecking
                  ? 'Verifying Permission'
                  : 'Pending Admin Approval'}
              </span>
              <h2 className="text-xl font-extrabold text-[#1C1C1E] tracking-tight pt-1">
                {isRejected
                  ? 'Dashboard Access Not Granted'
                  : isChecking
                  ? 'Checking Account Permission...'
                  : 'Waiting for Admin Permission'}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 leading-relaxed max-w-md">
                {isRejected
                  ? 'Your request to access the সুজলা সীড ফার্ম dashboard was declined or revoked by the administrator.'
                  : 'New accounts require approval from the Master Admin before accessing inventory, sales, invoices, or payroll.'}
              </p>
            </div>
          </div>

          {/* Signed-in User Summary */}
          {user && (
            <div className="p-3.5 rounded-2xl bg-[#F5F5F7] border border-gray-200/70 flex items-center gap-3">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border border-gray-200 shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                  {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#1C1C1E] truncate">{user.displayName}</p>
                <p className="text-xs text-gray-500 font-mono truncate">{user.email}</p>
              </div>
            </div>
          )}

          {/* Admin Contact Notice */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs text-emerald-950 space-y-1 leading-relaxed">
              <p className="font-bold">Master Admin Approval Required</p>
              <p className="text-emerald-800">
                Please contact the administrator at{' '}
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-950 bg-white/80 px-1.5 py-0.5 rounded border border-emerald-200">
                  <Mail className="w-3 h-3" />
                  {AUTHORIZED_EMAIL}
                </span>{' '}
                to approve your account inside the Access Control panel.
              </p>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium text-center">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              onClick={handleRefresh}
              disabled={isChecking}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl bg-[#007AFF] hover:bg-[#0071E3] text-white text-xs sm:text-sm font-semibold shadow-sm transition-all disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isChecking ? 'animate-spin' : ''}`} />
              <span>{isChecking ? 'Checking...' : 'Check Approval Status'}</span>
            </button>

            <button
              onClick={() => logout()}
              className="sm:w-auto inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl bg-[#F5F5F7] hover:bg-gray-200/80 text-[#1C1C1E] border border-gray-200 text-xs sm:text-sm font-semibold transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-gray-500" />
              <span>Sign Out</span>
            </button>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto px-6 py-4 text-center text-xs text-gray-500">
        Created by <span className="font-semibold text-gray-800">Abir Das</span> ·{' '}
        <a
          href="https://animesoft.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#007AFF] hover:underline font-semibold"
        >
          animesoft.com
        </a>
      </footer>
    </div>
  );
};
