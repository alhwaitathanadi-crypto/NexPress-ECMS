"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { User, Building2, Globe, Lock, Mail, ChevronRight, ChevronLeft, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect } from 'react';

import { useDebounce } from '@/hooks/useDebounce';
import { useRouter } from '@/i18n/navigation';
import tenantService from '@/services/tenant.service';

export default function RegisterPage() {
  const t = useTranslations('Signup');
  const locale = useLocale();
  const router = useRouter();
  const isRtl = locale === 'ar';

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    companyName: '',
    siteName: '',
    domain: '',
    password: '',
    confirmPassword: '',
  });

  // Subdomain check
  const [isCheckingDomain, setIsCheckingDomain] = useState(false);
  const [domainStatus, setDomainStatus] = useState<'none' | 'available' | 'taken'>('none');
  const debouncedDomain = useDebounce(formData.domain, 500);

  useEffect(() => {
    if (debouncedDomain.length >= 3) {
      checkDomain(debouncedDomain);
    } else {
      setDomainStatus('none');
    }
  }, [debouncedDomain]);

  const checkDomain = async (domain: string) => {
    setIsCheckingDomain(true);
    try {
      const fullDomain = `${domain}.nexpress.io`;
      const { available } = await tenantService.checkAvailability(fullDomain);
      setDomainStatus(available ? 'available' : 'taken');
    } catch (err) {
      setDomainStatus('none');
    } finally {
      setIsCheckingDomain(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'domain') {
       // Only allow alphanumeric and hyphens
      const filtered = value.toLowerCase().replace(/[^a-z0-9-]/g, '');
      setFormData(prev => ({ ...prev, [name]: filtered }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError(t('confirmPasswordError') || 'Passwords do not match');
      return;
    }
    if (domainStatus !== 'available') {
      setError(t('domainTaken'));
      return;
    }

    setLoading(true);
    setError('');

    try {
      await tenantService.register({
        ...formData,
        domain: `${formData.domain}.nexpress.io`,
      });
      setSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, x: isRtl ? 50 : -50 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: isRtl ? -50 : 50 }
  };

  return (
    <div className="min-h-screen grid place-items-center p-4 relative overflow-hidden bg-[#0f172a]">
      {/* Background Decor */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/20 blur-[120px] rounded-full" />

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-[500px] glass-card p-8 rounded-3xl z-10 mx-auto border border-white/10"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gradient mb-2">{t('title')}</h1>
          <p className="text-muted-foreground text-sm">{t('subtitle')}</p>
          
          {/* Progress Bar */}
          <div className="mt-6 flex items-center justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <div 
                key={s} 
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  step >= s ? 'w-8 bg-primary' : 'w-4 bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>

        {success ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }} 
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-12"
          >
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-green-500">
              <CheckCircle2 size={48} />
            </div>
            <h2 className="text-xl font-bold mb-2">{t('success')}</h2>
          </motion.div>
        ) : (
          <form onSubmit={step === 3 ? handleSubmit : (e) => e.preventDefault()} className={`space-y-6 ${isRtl ? 'text-right' : 'text-left'}`} dir={isRtl ? 'rtl' : 'ltr'}>
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  variants={cardVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="space-y-4"
                >
                  <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
                    <User size={20} className="text-primary" />
                    {t('personalInfo')}
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground">{t('firstName')}</label>
                      <input
                        name="firstName"
                        required
                        value={formData.firstName}
                        onChange={handleChange}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-primary/50 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground">{t('lastName')}</label>
                      <input
                        name="lastName"
                        required
                        value={formData.lastName}
                        onChange={handleChange}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-primary/50 transition-all"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">{t('email')}</label>
                    <div className="relative group">
                      <Mail className={`absolute ${isRtl ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors`} size={18} />
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="admin@example.com"
                        className={`w-full bg-white/5 border border-white/10 rounded-xl py-3 ${isRtl ? 'pr-12' : 'pl-12'} px-4 focus:outline-none focus:border-primary/50 transition-all`}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={nextStep}
                    disabled={!formData.firstName || !formData.lastName || !formData.email}
                    className="w-full bg-white/5 hover:bg-white/10 py-3 rounded-xl flex items-center justify-center gap-2 transition-all mt-4 border border-white/5 disabled:opacity-50"
                  >
                    <span>{t('next')}</span>
                    <ChevronRight size={18} className={isRtl ? 'rotate-180' : ''} />
                  </button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  variants={cardVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="space-y-4"
                >
                  <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
                    <Building2 size={20} className="text-primary" />
                    {t('siteInfo')}
                  </h3>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">{t('companyName')}</label>
                    <input
                      name="companyName"
                      required
                      value={formData.companyName}
                      onChange={handleChange}
                      placeholder="Acme Corp"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-primary/50 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">{t('siteName')}</label>
                    <input
                      name="siteName"
                      required
                      value={formData.siteName}
                      onChange={handleChange}
                      placeholder="The Daily News"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-primary/50 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">{t('domain')}</label>
                    <div className="relative group">
                      <Globe className={`absolute ${isRtl ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors`} size={18} />
                      <input
                        name="domain"
                        required
                        value={formData.domain}
                        onChange={handleChange}
                        placeholder="news"
                        className={`w-full bg-white/5 border border-white/10 rounded-xl py-3 ${isRtl ? 'pr-12' : 'pl-12'} px-4 focus:outline-none focus:border-primary/50 transition-all font-mono`}
                      />
                      <span className={`absolute ${isRtl ? 'left-4' : 'right-4'} top-1/2 -translate-y-1/2 text-xs text-muted-foreground`}>.nexpress.io</span>
                    </div>
                    {/* Domain Status */}
                    <div className="px-2">
                      {isCheckingDomain ? (
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <Loader2 size={10} className="animate-spin" /> checking...
                        </span>
                      ) : domainStatus === 'available' ? (
                        <span className="text-[10px] text-green-400 flex items-center gap-1 font-bold">
                          <CheckCircle2 size={10} /> {t('domainAvailable')}
                        </span>
                      ) : domainStatus === 'taken' ? (
                        <span className="text-[10px] text-red-400 flex items-center gap-1">
                          <AlertCircle size={10} /> {t('domainTaken')}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button type="button" onClick={prevStep} className="flex-1 bg-white/5 py-3 rounded-xl border border-white/5 hover:bg-white/10 transition-all flex items-center justify-center gap-1">
                      <ChevronLeft size={18} className={isRtl ? 'rotate-180' : ''} /> {t('back')}
                    </button>
                    <button type="button" onClick={nextStep} disabled={!formData.companyName || !formData.siteName || domainStatus !== 'available'} className="flex-[2] bg-white/5 py-3 rounded-xl border border-primary/20 hover:bg-white/10 transition-all flex items-center justify-center gap-1 disabled:opacity-50">
                      {t('next')} <ChevronRight size={18} className={isRtl ? 'rotate-180' : ''} />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  variants={cardVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="space-y-4"
                >
                  <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
                    <Lock size={20} className="text-primary" />
                    {t('password')}
                  </h3>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">{t('password')}</label>
                    <input
                      type="password"
                      name="password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-primary/50 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">{t('confirmPassword')}</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      required
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-primary/50 transition-all"
                    />
                  </div>
                  
                  {error && (
                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                      <AlertCircle size={14} /> {error}
                    </div>
                  )}

                  <div className="flex gap-3 mt-6">
                    <button type="button" onClick={prevStep} className="flex-1 bg-white/5 py-3 rounded-xl border border-white/5 hover:bg-white/10 transition-all flex items-center justify-center gap-1">
                      <ChevronLeft size={18} className={isRtl ? 'rotate-180' : ''} /> {t('back')}
                    </button>
                    <button 
                      type="submit" 
                      onClick={handleSubmit}
                      disabled={loading || !formData.password || formData.password !== formData.confirmPassword} 
                      className="flex-[2] bg-primary text-primary-foreground font-bold py-3 rounded-xl transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {loading ? <Loader2 className="animate-spin" size={20} /> : t('submit')}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        )}

        <div className="mt-8 pt-6 border-t border-white/5 text-center">
          <p className="text-sm text-muted-foreground">
            {t('alreadyHaveAccount')}{' '}
            <button onClick={() => router.push('/login')} className="text-primary hover:underline font-semibold">
              {t('login')}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
