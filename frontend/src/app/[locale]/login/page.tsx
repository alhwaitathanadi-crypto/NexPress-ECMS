"use client";

import { motion } from 'framer-motion';
import Cookies from 'js-cookie';
import { LogIn, Mail, Lock, AlertCircle, Loader2, Eye, EyeOff } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect } from 'react';

import { useRouter } from '@/i18n/navigation';
import api from '@/services/api';


export default function LoginPage() {
  const t = useTranslations('Login');
  const locale = useLocale();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  useEffect(() => {
      
    // Login page initialized
    const savedEmail = localStorage.getItem('remembered_email');
    const savedPassword = localStorage.getItem('remembered_password');
    if (savedEmail && savedPassword) {
      setEmail(savedEmail);
      setPassword(savedPassword);
      setRememberMe(true);
    }
  }, []);

  const [show2FA, setShow2FA] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [twoFactorToken, setTwoFactorToken] = useState('');
  const [userIdFor2FA, setUserIdFor2FA] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const timeoutId = setTimeout(() => {
      if (loading) {
        setLoading(false);
        setError('فشل الاتصال بالخادم (Timeout). يرجى التأكد من تشغيل الـ Backend.');
      }
    }, 20000);

    try {
      const response = await api.post('/auth/login', { email, password });
      
      if (response.data.requiresSetup) {
        setQrCodeUrl(response.data.qrCode);
        setShowQR(true);
        setShow2FA(true);
        setUserIdFor2FA(response.data.userId);
        setLoading(false);
        clearTimeout(timeoutId);
        return;
      }

      if (response.data.requires2FA) {
        setShow2FA(true);
        setUserIdFor2FA(response.data.userId);
        setLoading(false);
        clearTimeout(timeoutId);
        return;
      }

      const { access_token, refresh_token, user } = response.data;
      finalizeLogin(access_token, refresh_token, user);
    } catch (err: any) {
      handleError(err);
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const handle2FAVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/2fa/verify', { 
        userId: userIdFor2FA, 
        token: twoFactorToken 
      });
      
      const { access_token, refresh_token, user } = response.data;
      finalizeLogin(access_token, refresh_token, user);
    } catch (err: any) {
      setError(err.response?.data?.message || 'رمز التحقق غير صحيح');
    } finally {
      setLoading(false);
    }
  };

  const finalizeLogin = (access_token: string, refresh_token: string, user: any) => {
    // access_token is now set by the backend via HttpOnly cookies
    
    if (refresh_token) {
      Cookies.set('refresh_token', refresh_token, { expires: 30 }); // Store for 30 days
    }
    localStorage.setItem('user', JSON.stringify(user));
    
    if (rememberMe) {
      localStorage.setItem('remembered_email', email);
      localStorage.setItem('remembered_password', password);
    } else {
      localStorage.removeItem('remembered_email');
      localStorage.removeItem('remembered_password');
    }

    const roleName = (typeof user.role === 'string' ? user.role : user.role?.name)?.toUpperCase();
    if (roleName === 'ADMIN') router.push('/admin/dashboard');
    else if (roleName === 'EDITOR') router.push('/editor/dashboard');
    else if (roleName === 'JOURNALIST') router.push('/journalist/dashboard');
    else router.push('/viewer/home');
  };

  const handleError = (err: any) => {
    let message = err.response?.data?.message || t('error');
    if (err.message?.includes('timeout')) message = 'فشل الاتصال بالخادم (Timeout). يرجى التأكد من تشغيل الـ Backend.';
    setError(message);
  };

  const isRtl = locale === 'ar';

  return (
    <div className="min-h-screen grid place-items-center p-4 relative overflow-hidden bg-[#0f172a]">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/20 blur-[120px] rounded-full" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[448px] min-w-[320px] glass-card p-8 rounded-3xl z-10 mx-auto"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="flex items-center justify-center mx-auto mb-6"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary to-indigo-600 flex items-center justify-center shadow-xl shadow-primary/20">
              <span className="text-white font-black text-3xl">N</span>
            </div>
          </motion.div>
          <h1 className="text-3xl font-bold text-gradient mb-2">{t('welcome')}</h1>
          <p className="text-muted-foreground">{t('subtitle')}</p>
        </div>

        <form onSubmit={show2FA ? handle2FAVerify : handleLogin} className={`space-y-6 ${isRtl ? 'text-right' : 'text-left'}`} dir={isRtl ? 'rtl' : 'ltr'}>
          {!show2FA ? (
            <>
              <div className="space-y-2">
                <label className={`text-sm font-medium ${isRtl ? 'pr-1' : 'pl-1'}`}>{t('emailLabel')}</label>
                <div className="relative group">
                  <Mail className={`absolute ${isRtl ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors`} size={18} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@news.com"
                    className={`w-full bg-white/5 border border-white/10 rounded-xl py-3.5 ${isRtl ? 'pr-12 pl-4' : 'pl-12 pr-4'} focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all font-sans text-base`}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className={`text-sm font-medium ${isRtl ? 'pr-1' : 'pl-1'}`}>{t('passwordLabel')}</label>
                <div className="relative group">
                  <Lock className={`absolute ${isRtl ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors`} size={18} />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full bg-white/5 border border-white/10 rounded-xl py-3.5 ${isRtl ? 'pr-12 pl-12' : 'pl-12 pr-12'} focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all font-sans text-base`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={`absolute ${isRtl ? 'left-4' : 'right-4'} top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors`}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between px-1">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-white/10 bg-white/5 text-primary focus:ring-primary/50 transition-all cursor-pointer"
                  />
                  <span className="text-sm text-muted-foreground group-hover:text-primary transition-colors">
                    {t('rememberMe')}
                  </span>
                </label>
              </div>
            </>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
              <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4 text-center">
                <Lock className="mx-auto mb-2 text-primary" size={24} />
                <h3 className="text-sm font-black mb-1">{showQR ? 'إعداد التحقق بخطوتين' : 'التحقق بخطوتين'}</h3>
                <p className="text-[10px] text-muted-foreground">
                  {showQR 
                    ? 'قم بمسح رمز الـ QR أدناه باستخدام تطبيق المصادقة (Google Authenticator) ثم أدخل الرمز الناتج.'
                    : 'أدخل الرمز المكون من 6 أرقام من تطبيق المصادقة الخاص بك.'}
                </p>
              </div>
              
              {showQR && qrCodeUrl && (
                <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl">
                  <img src={qrCodeUrl} alt="2FA QR Code" className="w-40 h-40" />
                  <p className="text-[10px] text-slate-500 mt-2 font-mono">امسح الكود للمتابعة</p>
                </div>
              )}
              
              <div className="space-y-2">
                <div className="relative group">
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={twoFactorToken}
                    onChange={(e) => setTwoFactorToken(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    autoFocus
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-4 text-center focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all font-mono text-2xl tracking-[0.5em]"
                  />
                </div>
              </div>

              <button 
                type="button" 
                onClick={() => setShow2FA(false)}
                className="w-full text-[11px] text-muted-foreground hover:text-primary transition-colors"
                >
                عد إلى تسجيل الدخول
              </button>
            </motion.div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
            >
              <AlertCircle size={16} />
              <span>{error}</span>
            </motion.div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-3 rounded-xl transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <>
                <span>{show2FA ? 'تأكيد الرمز' : t('submit')}</span>
                <motion.div
                  animate={{ x: isRtl ? [0, -5, 0] : [0, 5, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  <LogIn size={18} className={isRtl ? 'rotate-180' : ''} />
                </motion.div>
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/5 text-center space-y-4">
          <p className="text-sm text-muted-foreground">
            {t('forgot')} <a href="mailto:support@news-dashboard.com" className="text-primary hover:underline transition-all">{t('support')}</a>
          </p>
          <p className="text-sm text-muted-foreground">
            {t('noAccount')} <button onClick={() => router.push('/register')} className="text-primary hover:underline font-bold">{t('signup')}</button>
          </p>
          <div className="pt-2">
            <span className="text-[10px] text-white font-mono tracking-widest uppercase px-3 py-1 bg-white/5 rounded-full border border-white/5">
              {t('version')} 1.2.4
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
