'use client';

import { 
  AlertCircle, CheckCircle, Linkedin, Loader2, Camera, User, Mail, Lock, Save, Key, Eye, EyeOff, Globe, Shield
} from 'lucide-react';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect } from 'react';

import { XIcon } from '@/components/ui/XIcon';
import { useRouter, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';

interface UserSettings {
  avatar?: string;
  bio?: string;
  social?: {
    x?: string;
    linkedin?: string;
  };
}

export default function UserProfile() {
  const t = useTranslations('Settings');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { user, setUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    bio: '',
    social: {
      x: '',
      linkedin: ''
    }
  });

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // 2FA State
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [show2FASetup, setShow2FASetup] = useState(false);
  const [qrCode, setQrCode] = useState('');
  const [twoFactorToken, setTwoFactorToken] = useState('');
  const [mfaLoading, setMfaLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        email: user.email || '',
        bio: user.settings?.bio || '',
        social: {
          x: user.settings?.social?.x || '',
          linkedin: user.settings?.social?.linkedin || ''
        }
      });
      setIs2FAEnabled(user.is2FAEnabled || false);
      setLoading(false);
    }
  }, [user]);

  const handleEnable2FA = async () => {
    setMfaLoading(true);
    try {
      const res = await api.post('/auth/2fa/generate');
      setQrCode(res.data.qrCodeDataURL);
      setShow2FASetup(true);
    } catch {
      setError(t('mfa.error'));
    } finally {
      setMfaLoading(false);
    }
  };

  const confirmEnable2FA = async () => {
    setMfaLoading(true);
    try {
      await api.post('/auth/2fa/enable', { token: twoFactorToken });
      setIs2FAEnabled(true);
      setShow2FASetup(false);
      setSuccess(t('mfa.success'));
      // Update local user state
      if (user) setUser({ ...user, is2FAEnabled: true, mfaVerified: true });
    } catch {
      setError(t('mfa.error'));
    } finally {
      setMfaLoading(false);
    }
  };

  useEffect(() => {
    if (twoFactorToken.length === 6 && !mfaLoading) {
      confirmEnable2FA();
    }
  }, [twoFactorToken]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDisable2FA = async () => {
    if (!window.confirm('Are you sure you want to disable 2FA?')) return;
    setMfaLoading(true);
    try {
      await api.post('/auth/2fa/disable');
      setIs2FAEnabled(false);
      setSuccess('2FA disabled successfully');
      if (user) setUser({ ...user, is2FAEnabled: false });
    } catch {
      setError('Failed to disable 2FA');
    } finally {
      setMfaLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    if (password && password !== confirmPassword) {
      setError(t('errors.mismatch'));
      setSaving(false);
      return;
    }

    try {
      const payload = {
        fullName: formData.fullName,
        settings: {
          ...user?.settings,
          bio: formData.bio,
          social: formData.social
        },
        ...(password ? { password } : {})
      };

      const res = await api.patch('/users/me', payload);
      setUser(res.data);
      setSuccess(t('actions.saved'));
      setPassword('');
      setConfirmPassword('');
    } catch {
      setError(t('errors.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  return (
    <div className={cn("max-w-6xl mx-auto space-y-8 animate-fade-in", locale === 'ar' ? "text-right" : "text-left")} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-border/50">
        <div>
          <h1 className="text-3xl font-black tracking-tight mb-2">{t('sections.profile')}</h1>
          <p className="text-muted-foreground">{t('subtitle')}</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className={cn(
            "px-4 py-2 rounded-2xl flex items-center gap-2 border text-xs font-bold uppercase tracking-wider",
            is2FAEnabled ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : "bg-red-500/10 border-red-500/20 text-red-500"
          )}>
            <Shield size={14} />
            <span>{t('mfa.title')}: {is2FAEnabled ? t('mfa.enabled') : t('mfa.disabled')}</span>
          </div>
        </div>
      </div>

      {(success || error) && (
        <div className={cn(
          "p-4 rounded-2xl flex items-center gap-3 text-sm font-bold shadow-sm animate-in slide-in-from-top-2",
          success ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-500" : "bg-red-500/10 border border-red-500/20 text-red-500"
        )}>
          {success ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span>{success || error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column - Main Info */}
        <div className="lg:col-span-8 space-y-8">
          <form onSubmit={handleSave} className="space-y-8">
            <div className="glass-card rounded-[2.5rem] p-8 md:p-10 space-y-10">
              <div className="space-y-6">
                <h2 className="text-xl font-bold flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-xl text-primary"><User size={18} /></div>
                  {t('sections.profile')}
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">{t('fields.fullName')}</label>
                    <input
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full bg-muted/50 border border-border rounded-2xl py-4 px-6 focus:outline-none focus:border-primary/50 transition-all font-sans text-sm"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">{t('fields.email')}</label>
                    <div className="relative">
                      <input
                        type="email"
                        value={formData.email}
                        disabled
                        className="w-full bg-muted/30 border border-border rounded-2xl py-4 px-6 opacity-60 cursor-not-allowed font-sans text-sm"
                      />
                      <Mail size={16} className="absolute end-4 top-1/2 -translate-y-1/2 text-muted-foreground/30" />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Bio</label>
                  <textarea
                    rows={4}
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    className="w-full bg-muted/50 border border-border rounded-3xl py-4 px-6 focus:outline-none focus:border-primary/50 transition-all font-sans text-sm resize-none"
                    placeholder="Tell us about yourself..."
                  />
                </div>
              </div>

              <div className="space-y-6 pt-10 border-t border-border/50">
                <h2 className="text-xl font-bold flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-xl text-primary"><Lock size={18} /></div>
                  {t('sections.security')}
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">{t('fields.newPassword')}</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={t('fields.passwordPlaceholder')}
                        className="w-full bg-muted/50 border border-border rounded-2xl py-4 px-6 focus:outline-none focus:border-primary/50 transition-all font-sans text-sm"
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute end-4 top-1/2 -translate-y-1/2 text-muted-foreground/50 hover:text-primary transition-colors"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">{t('fields.confirmPassword')}</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-muted/50 border border-border rounded-2xl py-4 px-6 focus:outline-none focus:border-primary/50 transition-all font-sans text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-primary text-primary-foreground font-black py-4 px-10 rounded-2xl flex items-center gap-3 hover:shadow-xl hover:shadow-primary/20 transition-all active:scale-95 disabled:opacity-50"
                >
                  {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                  <span>{t('actions.save')}</span>
                </button>
              </div>
            </div>
          </form>

          {/* MFA Management Section */}
          <div className="glass-card rounded-[2.5rem] p-8 md:p-10 space-y-6">
             <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-xl text-primary"><Shield size={18} /></div>
                  {t('mfa.title')}
                </h2>
                <div className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                  is2FAEnabled ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : "bg-red-500/10 border-red-500/20 text-red-500"
                )}>
                  {is2FAEnabled ? t('mfa.enabled') : t('mfa.disabled')}
                </div>
             </div>

             <div className="bg-muted/30 border border-border rounded-3xl p-6 space-y-4">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {t('mfa.setupHint')}
                </p>
                
                {!is2FAEnabled ? (
                  <button
                    type="button"
                    onClick={handleEnable2FA}
                    disabled={mfaLoading}
                    className="w-full sm:w-auto bg-primary text-primary-foreground font-bold py-3 px-8 rounded-xl hover:shadow-lg transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
                  >
                    {mfaLoading && <Loader2 className="animate-spin" size={18} />}
                    {t('mfa.enable')}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleDisable2FA}
                    disabled={mfaLoading}
                    className="w-full sm:w-auto bg-red-500 text-white font-bold py-3 px-8 rounded-xl hover:shadow-lg transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
                  >
                    {mfaLoading && <Loader2 className="animate-spin" size={18} />}
                    {t('mfa.disable')}
                  </button>
                )}
             </div>
          </div>
        </div>

        {/* Right Column - Profile Card */}
        <div className="lg:col-span-4 space-y-8">
          <div className="glass-card rounded-[2.5rem] p-8 text-center space-y-6 sticky top-8">
            <div className="relative group mx-auto w-32 h-32">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-muted border-4 border-primary/20 group-hover:border-primary transition-all shadow-xl">
                {user?.settings?.avatar ? (
                  <Image src={user.settings.avatar} alt={user.fullName} width={128} height={128} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
                    <User size={48} />
                  </div>
                )}
              </div>
              <button
                type="button"
                className="absolute bottom-0 end-0 p-3 bg-primary text-white rounded-2xl shadow-xl hover:scale-110 transition-transform border-4 border-card"
                onClick={() => {
                  const url = window.prompt('Enter avatar image URL:');
                  if (url && user) {
                     api.patch('/users/me', { settings: { ...user.settings, avatar: url } })
                        .then(res => setUser(res.data));
                  }
                }}
              >
                <Camera size={16} />
              </button>
            </div>

            <div>
              <h3 className="text-2xl font-black text-foreground">{user?.fullName}</h3>
              <p className="text-sm font-bold text-muted-foreground mt-1">{user?.email}</p>
            </div>

            <div className="pt-6 border-t border-border/50 grid grid-cols-2 gap-4">
              <div className="p-4 bg-muted/50 rounded-2xl">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Role</p>
                <p className="text-sm font-bold text-primary truncate">
                  {typeof user?.role === 'string' ? user.role : user?.role?.name}
                </p>
              </div>
              <div className="p-4 bg-muted/50 rounded-2xl">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">MFA</p>
                <p className={cn("text-sm font-bold", is2FAEnabled ? "text-emerald-500" : "text-red-500")}>
                  {is2FAEnabled ? "On" : "Off"}
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-4">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground text-start px-2">Social Profiles</h4>
              <div className="flex items-center gap-3">
                <div className="flex-1 flex items-center gap-3 p-3 bg-muted rounded-xl">
                   <XIcon size={16} />
                   <input 
                    type="text" 
                    value={formData.social.x}
                    onChange={(e) => setFormData({ ...formData, social: { ...formData.social, x: e.target.value }})}
                    className="bg-transparent border-none focus:ring-0 text-xs w-full font-sans"
                    placeholder="X Profile"
                   />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 flex items-center gap-3 p-3 bg-muted rounded-xl">
                   <Linkedin size={16} className="text-blue-600" />
                   <input 
                    type="text" 
                    value={formData.social.linkedin}
                    onChange={(e) => setFormData({ ...formData, social: { ...formData.social, linkedin: e.target.value }})}
                    className="bg-transparent border-none focus:ring-0 text-xs w-full font-sans"
                    placeholder="LinkedIn"
                   />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2FA Setup Modal */}
      {show2FASetup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-card border border-border w-[95vw] sm:w-[450px] max-h-[90vh] overflow-y-auto rounded-[2.5rem] p-6 sm:p-8 shadow-2xl space-y-6 animate-in zoom-in-95 relative scrollbar-hide" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
            
            <button 
              onClick={() => setShow2FASetup(false)}
              className="absolute top-6 end-6 p-2 bg-muted/50 hover:bg-muted text-muted-foreground rounded-full transition-colors"
            >
              <XIcon size={20} />
            </button>

            <div className="text-center space-y-3 pt-2">
              <div className="w-16 h-16 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-primary/20">
                <Shield className="text-primary" size={28} />
              </div>
              <h3 className="text-xl sm:text-2xl font-black">{t('mfa.setupTitle')}</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed px-4">{t('mfa.setupDesc')}</p>
            </div>

            <div className="bg-white p-3 rounded-3xl mx-auto w-fit border-4 border-primary/5 shadow-inner">
              {qrCode ? (
                <img src={qrCode} alt="2FA QR Code" className="w-40 h-40 sm:w-48 sm:h-48 object-contain" />
              ) : (
                <div className="w-40 h-40 sm:w-48 sm:h-48 flex items-center justify-center bg-muted animate-pulse rounded-2xl">
                  <Loader2 className="animate-spin text-primary" size={24} />
                </div>
              )}
            </div>

            <div className="space-y-4 sm:space-y-6">
              <div className="space-y-2 sm:space-y-3 text-center">
                <label className="text-[10px] sm:text-xs font-black text-muted-foreground uppercase tracking-widest">{t('mfa.placeholder')}</label>
                <input
                  type="text"
                  maxLength={6}
                  value={twoFactorToken}
                  onChange={(e) => setTwoFactorToken(e.target.value.replace(/\D/g, ''))}
                  placeholder="000 000"
                  className="w-full bg-muted border border-border rounded-2xl py-3 sm:py-4 text-center text-2xl sm:text-3xl font-mono tracking-[0.3em] sm:tracking-[0.5em] focus:outline-none focus:border-primary transition-all shadow-inner"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={() => setShow2FASetup(false)}
                  className="bg-muted text-foreground font-bold py-3 sm:py-4 rounded-2xl hover:bg-muted/80 transition-all active:scale-95 text-sm sm:text-base"
                >
                  {t('mfa.cancel')}
                </button>
                <button
                  type="button"
                  onClick={confirmEnable2FA}
                  disabled={twoFactorToken.length !== 6 || mfaLoading}
                  className="bg-primary text-primary-foreground font-bold py-3 sm:py-4 rounded-2xl hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                  {mfaLoading && <Loader2 className="animate-spin" size={16} />}
                  {t('mfa.confirm')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
