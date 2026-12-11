import React from 'react';
import { motion } from 'motion/react';
import { SignIn } from '@clerk/react';
import { ShieldCheck, KeyRound, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const LoginScreen: React.FC = () => {
  const { clerkEnabled } = useAuth();

  return (
    <div className="min-h-screen w-full bg-[#F5F5F7] flex flex-col justify-between selection:bg-[#007AFF]/20 text-[#1C1C1E] relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-emerald-300/20 blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-40 w-96 h-96 rounded-full bg-blue-300/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 left-1/3 w-96 h-96 rounded-full bg-amber-300/15 blur-3xl pointer-events-none" />

      {/* Top Brand Bar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/assets/aistudio/IMG-20261009-WA0000_7f6c8d89.jpg"
            alt="সুজলা সীড ফার্ম (SUJOLA SEED FARM)"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover shadow-md border border-amber-200/80 bg-white shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-bold tracking-tight text-[#1C1C1E] flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="truncate">সুজলা সীড ফার্ম ( SUJOLA SEED FARM )</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 shrink-0">
                PostgreSQL Live
              </span>
            </h1>
            <p className="text-[11px] sm:text-xs text-gray-500 font-medium truncate">
              Authorized Seed Management &amp; Billing Portal
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500 shrink-0">
          <ShieldCheck className="w-4 h-4 text-[#34C759]" />
          <span>Protected by Clerk Authentication</span>
        </div>
      </header>

      {/* Main Authentication Section */}
      <main className="relative z-10 w-full max-w-md mx-auto px-4 py-6 flex-1 flex flex-col justify-center items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full flex flex-col items-center"
        >
          {clerkEnabled ? (
            <div className="w-full flex justify-center">
              <SignIn
                routing="hash"
                appearance={{
                  elements: {
                    rootBox: 'w-full flex justify-center',
                    cardBox: 'w-full shadow-xl shadow-black/5 rounded-3xl border border-black/[0.08]',
                    card: 'w-full bg-white/95 backdrop-blur-xl rounded-3xl p-6 sm:p-8',
                    headerTitle: 'text-xl font-extrabold text-[#1C1C1E] tracking-tight',
                    headerSubtitle: 'text-xs sm:text-sm text-gray-500',
                    formButtonPrimary:
                      'bg-[#007AFF] hover:bg-[#0071E3] text-white font-semibold text-sm rounded-2xl py-2.5 shadow-md shadow-blue-500/20',
                    formFieldInput:
                      'rounded-xl border-gray-200 bg-gray-50/80 text-sm text-[#1C1C1E] focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500',
                    footerActionLink: 'text-[#007AFF] hover:text-[#0071E3] font-semibold'
                  }
                }}
              />
            </div>
          ) : (
            <div className="w-full bg-white/95 backdrop-blur-xl rounded-3xl shadow-xl shadow-black/5 border border-black/[0.08] p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#007AFF] shrink-0">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-[#1C1C1E] tracking-tight">
                    Configure Clerk Authentication
                  </h2>
                  <p className="text-xs text-gray-500">
                    Add your Clerk Publishable Key to enable sign-in
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F9F9FB] border border-black/[0.06] text-xs text-[#3A3A3C] space-y-2.5 leading-relaxed">
                <p>
                  This portal is wired for <strong>Clerk Authentication</strong>. Set the{' '}
                  <code className="px-1.5 py-0.5 rounded bg-black/5 font-mono text-[11px] font-semibold">
                    VITE_CLERK_PUBLISHABLE_KEY
                  </code>{' '}
                  environment secret (starting with <code className="font-mono">pk_test_</code> or{' '}
                  <code className="font-mono">pk_live_</code>) in AI Studio Secrets or your environment configuration, then reload.
                </p>
                <a
                  href="https://dashboard.clerk.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#007AFF] font-semibold hover:underline"
                >
                  <span>Open Clerk Dashboard</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}
        </motion.div>
      </main>

      {/* Footer Attributions */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
        <div className="flex items-center gap-1.5 flex-wrap justify-center sm:justify-start">
          <span>Created by</span>
          <span className="font-semibold text-gray-800">Abir Das</span>
          <span>by</span>
          <a
            href="https://animesoft.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#007AFF] hover:underline font-semibold"
          >
            animesoft.com
          </a>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href="https://www.facebook.com/profile.php?id=100087771241931"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium transition-all"
          >
            <span>Facebook</span>
          </a>
          <a
            href="https://www.instagram.com/anemosoft?fbclid=IwY2xjawT-muJwZG9mBWV4dG4DYWVtAjEwAGJyaWQRMWZvVUVMN0lOQ051eEo2WHlzcnRjBmFwcF9pZBAyMjIwMzkxNzg4MjAwODkyAAEeGF4v2QLluqE3gDmLjTq1caN-APyroH8uWCmn5OgwNIEzrwvMbYpgqpUsa58_aem_KMBcjCDK-Fk76FBxL2V5vQ"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-pink-50 text-pink-700 hover:bg-pink-100 font-medium transition-all"
          >
            <span>Instagram</span>
          </a>
        </div>
      </footer>
    </div>
  );
};
