"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock, ShieldCheck, Loader2, AlertCircle, ArrowRight, Settings } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import api from '@/services/api';
import Cookies from 'js-cookie';
import { STORAGE_KEYS } from '@/constants';

export default function TwoFactorVerifyPage() {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [error, setError] = useState('');
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const locale = useLocale();
  const router = useRouter();

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const response = await api.get('/users/me');
        setIs2FAEnabled(response.data.is2FAEnabled);
        if (response.data.mfaVerified) {
          router.push('/dashboard');
        }
      } catch (err) {
        console.error('Failed to check 2FA status', err);
      } finally {
        setCheckingStatus(false);
      }
    };
    checkStatus();
  }, [router]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const userStr = localStorage.getItem(STORAGE_KEYS.USER);
      const user = userStr ? JSON.parse(userStr) : null;
      
      const response = await api.post('/auth/2fa/verify', {
        userId: user?.id,
        token
      });

      const { refresh_token } = response.data;
      
      // access_token is now set by the backend via HttpOnly cookies
      
      if (refresh_token) {
        Cookies.set('refresh_token', refresh_token, { expires: 30 });
      }

      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid verification code');
    } finally {
      setLoading(false);
    }
  };

  if (checkingStatus) {
    return (
      <div className="min-h-screen bg-[#0f172a] grid place-items-center">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  return (
    <div className="min-h-screen grid place-items-center p-4 relative overflow-hidden bg-[#0f172a]">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-[448px] glass-card p-8 rounded-3xl z-10 mx-auto text-center"
      >
        <div className="mb-8">
          <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-primary/20">
            {is2FAEnabled ? (
              <ShieldCheck className="text-primary" size={40} />
            ) : (
              <Lock className="text-primary/50" size={40} />
            )}
          </div>
          <h1 className="text-3xl font-bold text-gradient mb-2">
            {is2FAEnabled ? 'Verification Required' : 'MFA Setup Required'}
          </h1>
          <p className="text-muted-foreground">
            {is2FAEnabled 
              ? 'Enter the 6-digit code from your authenticator app.' 
              : 'Security policy requires Multi-Factor Authentication for all accounts.'}
          </p>
        </div>

        {is2FAEnabled ? (
          <form onSubmit={handleVerify} className="space-y-6">
            <div className="relative">
              <input
                type="text"
                required
                maxLength={6}
                value={token}
                onChange={(e) => setToken(e.target.value.replace(/\D/g, ''))}
                placeholder="000 000"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 text-center focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all font-mono text-3xl tracking-[0.5em]"
                autoFocus
              />
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm justify-center"
              >
                <AlertCircle size={16} />
                <span>{error}</span>
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading || token.length < 6}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-4 rounded-xl transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 group disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : (
                <>
                  <span>Verify Identity</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-left">
              <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
                <Settings size={16} className="text-primary" />
                Setup Instructions
              </h3>
              <ul className="text-xs text-muted-foreground space-y-3">
                <li className="flex gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center flex-shrink-0 text-[10px]">1</span>
                  Go to your profile security settings.
                </li>
                <li className="flex gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center flex-shrink-0 text-[10px]">2</span>
                  Scan the QR code with Google Authenticator or Authy.
                </li>
                <li className="flex gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center flex-shrink-0 text-[10px]">3</span>
                  Enter the verification code to finish setup.
                </li>
              </ul>
            </div>

            <button
              onClick={() => router.push('/dashboard/settings/profile')}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 group"
            >
              <span>Setup MFA Now</span>
              <Settings className="group-hover:rotate-90 transition-transform" size={18} />
            </button>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-white/5 text-center">
          <button
            onClick={() => {
              Cookies.remove(STORAGE_KEYS.ACCESS_TOKEN);
              router.push('/login');
            }}
            className="text-sm text-muted-foreground hover:text-white transition-colors"
          >
            Cancel and Logout
          </button>
        </div>
      </motion.div>
    </div>
  );
}
