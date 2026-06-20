"use client";

import { X, Save, Loader2, Globe, Image as ImageIcon, Type, ShieldCheck, Facebook, Instagram } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useState } from 'react';

import { XIcon } from '@/components/ui/XIcon';
import api from '@/services/api';

interface Site {
  id: string;
  name: string;
  domain: string;
  logo?: string;
  description?: string;
  defaultLocale: string;
  isActive: boolean;
  settings?: {
    googleAnalyticsId?: string;
    socialLinks?: {
      twitter?: string;
      facebook?: string;
      instagram?: string;
    };
    customScripts?: {
      header?: string;
      footer?: string;
    };
    apiKeys?: {
      openai?: string;
      gemini?: string;
      twitterApiKey?: string;
      twitterApiKeySecret?: string;
      twitterAccessToken?: string;
      twitterAccessTokenSecret?: string;
      facebookPageId?: string;
      facebookAccessToken?: string;
      googleTrends?: string;
      stripeSecret?: string;
      stripeWebhook?: string;
    };
    webhookUrl?: string;
    recaptchaEnabled?: boolean;
    recaptchaSiteKey?: string;
    recaptchaSecretKey?: string;
  };
}

interface SiteFormProps {
  site?: Site | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function SiteForm({ site, onClose, onSuccess }: SiteFormProps) {
  const t = useTranslations('SiteForm');
  const commonT = useTranslations('Common');
  const locale = useLocale();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'basic' | 'integrations' | 'apiTokens'>('basic');

  const [formData, setFormData] = useState({
    name: site?.name || '',
    domain: site?.domain || '',
    logo: site?.logo || '',
    description: site?.description || '',
    defaultLocale: site?.defaultLocale || 'ar',
    isActive: site?.isActive ?? true,
    settings: site?.settings || {
      googleAnalyticsId: '',
      socialLinks: {
        twitter: '',
        facebook: '',
        instagram: '',
      },
      customScripts: {
        header: '',
        footer: '',
      },
      apiKeys: {
        openai: '',
        gemini: '',
        twitterApiKey: '',
        twitterApiKeySecret: '',
        twitterAccessToken: '',
        twitterAccessTokenSecret: '',
        facebookPageId: '',
        facebookAccessToken: '',
        googleTrends: '',
        stripeSecret: '',
        stripeWebhook: '',
      },
      webhookUrl: '',
      recaptchaEnabled: false,
      recaptchaSiteKey: '',
      recaptchaSecretKey: '',
    },
  });

  // Ensure apiKeys exists even if loading an old site
  if (formData.settings && !formData.settings.apiKeys) {
    formData.settings.apiKeys = {
      openai: '',
      gemini: '',
      twitterApiKey: '',
      twitterApiKeySecret: '',
      twitterAccessToken: '',
      twitterAccessTokenSecret: '',
      facebookPageId: '',
      facebookAccessToken: '',
      googleTrends: '',
      stripeSecret: '',
      stripeWebhook: '',
    };
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (site) {
        await api.patch(`/sites/${site.id}`, formData);
      } else {
        await api.post('/sites', formData);
      }
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      setError(message || commonT('error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 glass-overlay animate-in fade-in duration-300">
      <div 
        className={`glass-card w-full max-w-lg overflow-hidden rounded-3xl ${locale === 'ar' ? 'text-right' : 'text-left'}`}
        dir={locale === 'ar' ? 'rtl' : 'ltr'}
      >
        <div className="p-6 border-b border-border flex items-center justify-between bg-muted/30">
          <h2 className="text-xl font-bold text-foreground">{site ? t('editTitle') : t('addTitle')}</h2>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors border border-border">
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex p-1 bg-muted/50 border-b border-border">
          <button
            type="button"
            onClick={() => setActiveTab('basic')}
            className={`flex-1 py-3 text-sm font-bold transition-all ${activeTab === 'basic' ? 'bg-primary text-primary-foreground rounded-xl shadow-lg' : 'text-muted-foreground hover:text-foreground'}`}
          >
            {t('tabs.basic')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('integrations')}
            className={`flex-1 py-3 text-sm font-bold transition-all ${activeTab === 'integrations' ? 'bg-primary text-primary-foreground rounded-xl shadow-lg' : 'text-muted-foreground hover:text-foreground'}`}
          >
            {t('tabs.integrations')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('apiTokens')}
            className={`flex-1 py-3 text-sm font-bold transition-all ${activeTab === 'apiTokens' ? 'bg-primary text-primary-foreground rounded-xl shadow-lg' : 'text-muted-foreground hover:text-foreground'}`}
          >
            {t('tabs.apiTokens')}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
              {error}
            </div>
          )}

          {activeTab === 'basic' ? (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                  <Type className="w-4 h-4 text-primary" />
                  {t('nameLabel')}
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={t('namePlaceholder')}
                  className="w-full bg-muted border border-border rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50 transition-all text-foreground"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                  <Globe className="w-4 h-4 text-primary" />
                  {t('domainLabel')}
                </label>
                <input
                  type="text"
                  required
                  value={formData.domain}
                  onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                  placeholder={t('domainPlaceholder')}
                  className="w-full bg-muted border border-border rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50 transition-all font-sans text-foreground"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                  <ImageIcon className="w-4 h-4 text-primary" />
                  {t('logoLabel')}
                </label>
                <input
                  type="url"
                  value={formData.logo}
                  onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                  placeholder="https://..."
                  className="w-full bg-muted border border-border rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50 transition-all font-sans text-foreground"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                  <Type className="w-4 h-4 text-primary" />
                  {t('descLabel')}
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-muted border border-border rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50 transition-all min-h-[80px] text-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">{t('localeLabel')}</label>
                  <select
                    value={formData.defaultLocale}
                    onChange={(e) => setFormData({ ...formData, defaultLocale: e.target.value })}
                    className="w-full bg-muted border border-border rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50 transition-all text-foreground"
                  >
                    <option value="ar">العربية (ar)</option>
                    <option value="en">English (en)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">{t('isActiveLabel')}</label>
                  <div className="flex items-center h-[46px]">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, isActive: !formData.isActive })}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${formData.isActive ? 'bg-primary' : 'bg-muted border border-border'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.isActive ? (locale === 'ar' ? '-translate-x-6' : 'translate-x-6') : (locale === 'ar' ? '-translate-x-1' : 'translate-x-1')}`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === 'integrations' ? (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              <div className="space-y-2">
                <label className="text-sm font-medium text-emerald-500 font-bold">
                  {t('integrations.googleAnalytics')}
                </label>
                <input
                  type="text"
                  value={formData.settings.googleAnalyticsId}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    settings: { ...formData.settings, googleAnalyticsId: e.target.value } 
                  })}
                  placeholder={t('integrations.googleAnalyticsPlaceholder')}
                  className="w-full bg-muted border border-border rounded-xl py-2.5 px-4 focus:outline-none focus:border-emerald-500/50 transition-all font-sans text-foreground"
                />
              </div>

              <div className="space-y-3 pt-2">
                <h4 className="text-sm font-black uppercase tracking-widest text-primary/70">{t('integrations.socialLinks')}</h4>
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-1.5 group">
                    <label className="text-[10px] font-bold text-muted-foreground flex items-center gap-2 group-focus-within:text-foreground transition-colors">
                      <XIcon size={14} />
                      {t('integrations.twitter')}
                    </label>
                    <input
                      type="url"
                      value={formData.settings.socialLinks?.twitter}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        settings: { 
                          ...formData.settings, 
                          socialLinks: { ...formData.settings.socialLinks, twitter: e.target.value } 
                        } 
                      })}
                      className="w-full bg-muted border border-border rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50 transition-all text-xs font-sans text-foreground"
                      placeholder="https://x.com/username"
                    />
                  </div>
                  <div className="space-y-1.5 group">
                    <label className="text-[10px] font-bold text-muted-foreground flex items-center gap-2 group-focus-within:text-blue-600 transition-colors">
                      <Facebook size={14} />
                      {t('integrations.facebook')}
                    </label>
                    <input
                      type="url"
                      value={formData.settings.socialLinks?.facebook}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        settings: { 
                          ...formData.settings, 
                          socialLinks: { ...formData.settings.socialLinks, facebook: e.target.value } 
                        } 
                      })}
                      className="w-full bg-muted border border-border rounded-xl py-2.5 px-4 focus:outline-none focus:border-blue-500/50 transition-all text-xs font-sans text-foreground"
                      placeholder="https://facebook.com/page"
                    />
                  </div>
                  <div className="space-y-1.5 group">
                    <label className="text-[10px] font-bold text-muted-foreground flex items-center gap-2 group-focus-within:text-pink-500 transition-colors">
                      <Instagram size={14} />
                      {t('integrations.instagram')}
                    </label>
                    <input
                      type="url"
                      value={formData.settings.socialLinks?.instagram}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        settings: { 
                          ...formData.settings, 
                          socialLinks: { ...formData.settings.socialLinks, instagram: e.target.value } 
                        } 
                      })}
                      className="w-full bg-muted border border-border rounded-xl py-2.5 px-4 focus:outline-none focus:border-pink-500/50 transition-all text-xs font-sans text-foreground"
                      placeholder="https://instagram.com/profile"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <h4 className="text-sm font-black uppercase tracking-widest text-amber-500/70">{t('integrations.customScripts')}</h4>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted-foreground">{t('integrations.headerScript')}</label>
                  <textarea
                    value={formData.settings.customScripts?.header}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      settings: { 
                        ...formData.settings, 
                        customScripts: { ...formData.settings.customScripts, header: e.target.value } 
                      } 
                    })}
                    placeholder={t('integrations.scriptPlaceholder')}
                    className="w-full bg-muted border border-border rounded-xl py-2.5 px-4 focus:outline-none focus:border-amber-500/50 transition-all text-xs font-mono min-h-[60px] text-foreground"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted-foreground">{t('integrations.footerScript')}</label>
                  <textarea
                    value={formData.settings.customScripts?.footer}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      settings: { 
                        ...formData.settings, 
                        customScripts: { ...formData.settings.customScripts, footer: e.target.value } 
                      } 
                    })}
                    placeholder={t('integrations.scriptPlaceholder')}
                    className="w-full bg-muted border border-border rounded-xl py-2.5 px-4 focus:outline-none focus:border-amber-500/50 transition-all text-xs font-mono min-h-[60px] text-foreground"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              <div className="p-4 bg-primary/5 border border-primary/10 rounded-2xl mb-2">
                <p className="text-xs text-primary leading-relaxed font-medium">
                  {t('apiTokens.desc')}
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground">{t('apiTokens.openai')}</label>
                  <input
                    type="password"
                    value={formData.settings.apiKeys?.openai}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      settings: { 
                        ...formData.settings, 
                        apiKeys: { ...formData.settings.apiKeys, openai: e.target.value } 
                      } 
                    })}
                    placeholder={t('apiTokens.placeholder')}
                    className="w-full bg-muted border border-border rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50 transition-all font-sans text-foreground"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground">{t('apiTokens.gemini')}</label>
                  <input
                    type="password"
                    value={formData.settings.apiKeys?.gemini}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      settings: { 
                        ...formData.settings, 
                        apiKeys: { ...formData.settings.apiKeys, gemini: e.target.value } 
                      } 
                    })}
                    placeholder={t('apiTokens.placeholder')}
                    className="w-full bg-muted border border-border rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50 transition-all font-sans text-foreground"
                  />
                </div>

                <div className="space-y-4 pt-2 border-t border-border">
                  <h4 className="text-xs font-black uppercase tracking-widest text-primary/70 flex items-center gap-2">
                    <XIcon size={14} />
                    {t('apiTokens.twitterTitle')}
                  </h4>
                  <div className="grid grid-cols-1 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-muted-foreground">{t('apiTokens.twitterApiKey')}</label>
                      <input
                        type="password"
                        value={formData.settings.apiKeys?.twitterApiKey}
                        onChange={(e) => setFormData({ 
                          ...formData, 
                          settings: { 
                            ...formData.settings, 
                            apiKeys: { ...formData.settings.apiKeys, twitterApiKey: e.target.value } 
                          } 
                        })}
                        placeholder={t('apiTokens.placeholder')}
                        className="w-full bg-muted border border-border rounded-xl py-2 px-4 focus:outline-none focus:border-primary/50 transition-all text-xs font-sans text-foreground"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-muted-foreground">{t('apiTokens.twitterApiKeySecret')}</label>
                      <input
                        type="password"
                        value={formData.settings.apiKeys?.twitterApiKeySecret}
                        onChange={(e) => setFormData({ 
                          ...formData, 
                          settings: { 
                            ...formData.settings, 
                            apiKeys: { ...formData.settings.apiKeys, twitterApiKeySecret: e.target.value } 
                          } 
                        })}
                        placeholder={t('apiTokens.placeholder')}
                        className="w-full bg-muted border border-border rounded-xl py-2 px-4 focus:outline-none focus:border-primary/50 transition-all text-xs font-sans text-foreground"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-muted-foreground">{t('apiTokens.twitterAccessToken')}</label>
                        <input
                          type="password"
                          value={formData.settings.apiKeys?.twitterAccessToken}
                          onChange={(e) => setFormData({ 
                            ...formData, 
                            settings: { 
                              ...formData.settings, 
                              apiKeys: { ...formData.settings.apiKeys, twitterAccessToken: e.target.value } 
                            } 
                          })}
                          placeholder={t('apiTokens.placeholder')}
                          className="w-full bg-muted border border-border rounded-xl py-2 px-4 focus:outline-none focus:border-primary/50 transition-all text-xs font-sans text-foreground"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-muted-foreground">{t('apiTokens.twitterAccessTokenSecret')}</label>
                        <input
                          type="password"
                          value={formData.settings.apiKeys?.twitterAccessTokenSecret}
                          onChange={(e) => setFormData({ 
                            ...formData, 
                            settings: { 
                              ...formData.settings, 
                              apiKeys: { ...formData.settings.apiKeys, twitterAccessTokenSecret: e.target.value } 
                            } 
                          })}
                          placeholder={t('apiTokens.placeholder')}
                          className="w-full bg-muted border border-border rounded-xl py-2 px-4 focus:outline-none focus:border-primary/50 transition-all text-xs font-sans text-foreground"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-2 border-t border-border">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#1877F2] flex items-center gap-2">
                    <Facebook size={14} />
                    {t('apiTokens.facebookTitle')}
                  </h4>
                  <div className="grid grid-cols-1 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-muted-foreground">{t('apiTokens.facebookPageId')}</label>
                      <input
                        type="text"
                        value={formData.settings.apiKeys?.facebookPageId}
                        onChange={(e) => setFormData({ 
                          ...formData, 
                          settings: { 
                            ...formData.settings, 
                            apiKeys: { ...formData.settings.apiKeys, facebookPageId: e.target.value } 
                          } 
                        })}
                        placeholder={t('apiTokens.placeholder')}
                        className="w-full bg-muted border border-border rounded-xl py-2 px-4 focus:outline-none focus:border-[#1877F2]/50 transition-all text-xs font-sans text-foreground"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-muted-foreground">{t('apiTokens.facebookAccessToken')}</label>
                      <input
                        type="password"
                        value={formData.settings.apiKeys?.facebookAccessToken}
                        onChange={(e) => setFormData({ 
                          ...formData, 
                          settings: { 
                            ...formData.settings, 
                            apiKeys: { ...formData.settings.apiKeys, facebookAccessToken: e.target.value } 
                          } 
                        })}
                        placeholder={t('apiTokens.placeholder')}
                        className="w-full bg-muted border border-border rounded-xl py-2 px-4 focus:outline-none focus:border-[#1877F2]/50 transition-all text-xs font-sans text-foreground"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-2 border-t border-border">
                  <h4 className="text-xs font-black uppercase tracking-widest text-teal-500 flex items-center gap-2">
                    <Globe size={14} />
                    {t('apiTokens.webhookTitle')}
                  </h4>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground">{t('apiTokens.webhookUrlLabel')}</label>
                    <input
                      type="url"
                      value={formData.settings.webhookUrl}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        settings: { ...formData.settings, webhookUrl: e.target.value } 
                      })}
                      placeholder={t('apiTokens.webhookPlaceholder')}
                      className="w-full bg-muted border border-border rounded-xl py-2 px-4 focus:outline-none focus:border-teal-500/50 transition-all text-xs font-sans text-foreground"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground">{t('apiTokens.googleTrends')}</label>
                  <input
                    type="password"
                    value={formData.settings.apiKeys?.googleTrends}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      settings: { 
                        ...formData.settings, 
                        apiKeys: { ...formData.settings.apiKeys, googleTrends: e.target.value } 
                      } 
                    })}
                    placeholder={t('apiTokens.placeholder')}
                    className="w-full bg-muted border border-border rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50 transition-all font-sans text-foreground"
                  />
                </div>

                <div className="pt-4 border-t border-border space-y-4">
                  <h4 className="text-sm font-bold text-primary flex items-center gap-2">
                    <ShieldCheck size={18} />
                    {t('apiTokens.recaptchaTitle')}
                  </h4>
                  
                  <div className="flex items-center justify-between p-3 bg-muted rounded-xl border border-border">
                    <span className="text-sm font-medium text-foreground">{t('apiTokens.recaptchaEnabled')}</span>
                    <button
                      type="button"
                      onClick={() => setFormData({ 
                        ...formData, 
                        settings: { ...formData.settings, recaptchaEnabled: !formData.settings.recaptchaEnabled } 
                      })}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${formData.settings.recaptchaEnabled ? 'bg-primary' : 'bg-muted border border-border'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.settings.recaptchaEnabled ? (locale === 'ar' ? '-translate-x-6' : 'translate-x-6') : (locale === 'ar' ? '-translate-x-1' : 'translate-x-1')}`} />
                    </button>
                  </div>

                  {formData.settings.recaptchaEnabled && (
                    <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-muted-foreground">{t('apiTokens.recaptchaSiteKey')}</label>
                        <input
                          type="text"
                          value={formData.settings.recaptchaSiteKey}
                          onChange={(e) => setFormData({ 
                            ...formData, 
                            settings: { ...formData.settings, recaptchaSiteKey: e.target.value } 
                          })}
                          placeholder="6L..."
                          className="w-full bg-muted border border-border rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50 transition-all font-sans text-foreground"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-muted-foreground">{t('apiTokens.recaptchaSecretKey')}</label>
                        <input
                          type="password"
                          value={formData.settings.recaptchaSecretKey}
                          onChange={(e) => setFormData({ 
                            ...formData, 
                            settings: { ...formData.settings, recaptchaSecretKey: e.target.value } 
                          })}
                          placeholder="6L..."
                          className="w-full bg-muted border border-border rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50 transition-all font-sans text-foreground"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 pt-4 border-t border-border">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3 rounded-xl hover:opacity-90 transition-all font-bold disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              {site ? t('save') : t('add')}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-xl border border-border hover:bg-muted transition-all font-medium text-foreground"
            >
              {t('cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
