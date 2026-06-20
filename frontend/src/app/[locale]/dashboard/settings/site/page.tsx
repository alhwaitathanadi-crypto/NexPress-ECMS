'use client';

import {
  Settings, Share2, Activity, ShieldCheck,
  Terminal, Loader2, AlertCircle, Save, Globe, Image as ImageIcon, Type, Link2
} from 'lucide-react';
import { useLocale } from 'next-intl';
import { useState, useEffect, useCallback } from 'react';

import { XIcon } from '@/components/ui/XIcon';
import { cn } from '@/lib/utils';
import api from '@/services/api';

interface SiteSettings {
  social?: {
    x?: string;
    facebook?: string;
  };
  googleAnalyticsId?: string;
  facebookPixelId?: string;
  webhookUrl?: string;
  strictValidation?: boolean;
  [key: string]: unknown;
}

interface Site {
  id: string;
  name: string;
  domain: string;
  logo?: string;
  description?: string;
  customDomain?: string;
  domainVerified?: boolean;
  settings: SiteSettings;
}

export default function SiteSettings() {
  const locale = useLocale();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [site, setSite] = useState<Site | null>(null);
  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    const fetchSiteData = async () => {
      try {
        const userRes = await api.get('/users/me');
        if (userRes.data?.siteId) {
          const siteRes = await api.get(`/sites/${userRes.data.siteId}`);
          setSite(siteRes.data);
        } else {
          setError('لم يتم العثور على موقع مرتبط بهذا الحساب');
        }
      } catch {
        setError('فشل تحميل بيانات الموقع');
      } finally {
        setLoading(false);
      }
    };
    fetchSiteData();
  }, []);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      if (!site) return;
      await api.patch(`/sites/${site.id}`, {
        name: site.name,
        domain: site.domain,
        logo: site.logo,
        description: site.description,
        customDomain: site.customDomain,
        settings: site.settings,
      });
      setSuccess('تم حفظ الإعدادات بنجاح');
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('فشل حفظ الإعدادات');
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = useCallback((key: string, value: string | boolean | object, group: string = 'general') => {
    if (!site) return;
    if (group === 'root') {
      setSite({ ...site, [key]: value });
    } else {
      setSite({
        ...site,
        settings: {
          ...site.settings,
          [key]: value,
        },
      });
    }
  }, [site]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (error && !site) {
    return (
      <div className="p-8 text-center space-y-4 max-w-md mx-auto">
        <div className="p-4 bg-red-500/10 rounded-2xl border border-red-500/20 text-red-500">
          <AlertCircle className="mx-auto mb-2" size={48} />
          <p className="font-bold">{error}</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'general', label: 'عام', icon: Settings },
    { id: 'social', label: 'التواصل الاجتماعي', icon: Share2 },
    { id: 'integrations', label: 'التكامل التقني', icon: Activity },
    { id: 'security', label: 'الأمان', icon: ShieldCheck },
  ];

  return (
    <div className={`max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 ${locale === 'ar' ? 'text-right' : 'text-left'}`} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-2">
        <div>
          <h1 className="text-3xl font-black font-sans text-foreground">إعدادات الموقع</h1>
          <p className="text-sm text-muted-foreground mt-1">تخصيص الهوية والربط التقني لموقعك</p>
        </div>
        <button
          onClick={() => handleSave()}
          disabled={saving}
          className="w-full md:w-auto bg-primary text-primary-foreground font-black py-4 px-10 rounded-2xl flex items-center justify-center gap-3 hover:shadow-xl hover:shadow-primary/30 transition-all disabled:opacity-50 active:scale-95"
        >
          {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
          <span>حفظ التعديلات</span>
        </button>
      </header>

      {success && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-500 text-sm flex items-center gap-3 shadow-sm">
          <ShieldCheck size={20} />
          <span className="font-bold">{success}</span>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Sidebar Tabs */}
        <nav className="w-full lg:w-72 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all font-black text-sm uppercase tracking-wider",
                activeTab === tab.id 
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                  : "bg-card text-muted-foreground hover:bg-muted border border-border"
              )}
            >
              <tab.icon size={18} />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* Content Area */}
        <main className="flex-grow bg-card border border-border p-8 md:p-10 rounded-[2.5rem] shadow-sm">
          <form className="space-y-8">
            {activeTab === 'general' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="space-y-6">
                  <h3 className="text-lg font-black text-foreground border-b border-border pb-4 flex items-center gap-3">
                    <Globe size={20} className="text-primary" />
                    الهوية الأساسية
                  </h3>
                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">اسم الموقع</label>
                      <div className="relative group">
                        <Type className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50 group-focus-within:text-primary transition-colors" size={18} />
                        <input 
                          type="text" 
                          value={site?.name || ''} 
                          onChange={(e) => updateSetting('name', e.target.value, 'root')}
                          placeholder="أدخل اسم الموقع..."
                          className="w-full bg-muted border border-border rounded-2xl pl-12 pr-5 py-3.5 focus:border-primary/50 outline-none transition-all text-foreground font-sans text-sm shadow-inner"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">نطاق الموقع (Subdomain)</label>
                      <div className="relative group">
                        <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50 group-focus-within:text-primary transition-colors" size={18} />
                        <input 
                          type="text" 
                          value={site?.domain || ''}
                          onChange={(e) => updateSetting('domain', e.target.value, 'root')}
                          placeholder="example.nexpress.io"
                          className="w-full bg-muted border border-border rounded-2xl pl-12 pr-5 py-3.5 focus:border-primary/50 outline-none transition-all text-foreground font-sans text-sm shadow-inner"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">النطاق الخاص (Custom Domain)</label>
                        {site?.domainVerified && (
                          <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full font-black border border-emerald-500/20 flex items-center gap-1">
                            <ShieldCheck size={10} />
                            موثق
                          </span>
                        )}
                      </div>
                      <div className="relative group">
                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50 group-focus-within:text-primary transition-colors" size={18} />
                        <input 
                          type="text" 
                          value={site?.customDomain || ''}
                          onChange={(e) => updateSetting('customDomain', e.target.value, 'root')}
                          placeholder="news.mybrand.com"
                          className="w-full bg-muted border border-border rounded-2xl pl-12 pr-5 py-3.5 focus:border-primary/50 outline-none transition-all text-foreground font-sans text-sm shadow-inner"
                        />
                      </div>
                      <p className="text-[10px] text-muted-foreground font-bold mt-1">💡 لربط نطاقك الخاص، قم بتوجيه سجل CNAME إلى `cname.nexpress.io`.</p>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">وصف الموقع</label>
                      <textarea 
                        value={site?.description || ''}
                        onChange={(e) => updateSetting('description', e.target.value, 'root')}
                        rows={4}
                        className="w-full bg-muted border border-border rounded-2xl p-5 focus:border-primary/50 outline-none transition-all text-foreground text-sm leading-relaxed resize-none shadow-inner"
                        placeholder="وصف مختصر لمحتوى وتوجه موقعك..."
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">رابط الشعار (SVG/PNG)</label>
                      <div className="relative group">
                        <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50 group-focus-within:text-primary transition-colors" size={18} />
                        <input 
                          type="text" 
                          value={site?.logo || ''} 
                          onChange={(e) => updateSetting('logo', e.target.value, 'root')}
                          placeholder="https://..."
                          className="w-full bg-muted border border-border rounded-2xl pl-12 pr-5 py-3.5 focus:border-primary/50 outline-none transition-all text-foreground font-sans text-sm shadow-inner"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'social' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="space-y-6">
                  <h3 className="text-lg font-black text-foreground border-b border-border pb-4 flex items-center gap-3">
                    <Share2 size={20} className="text-primary" />
                    روابط التواصل الاجتماعي
                  </h3>
                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1 flex items-center gap-2">
                        <XIcon size={14} />
                        رابط حساب X
                      </label>
                      <input 
                        type="url" 
                        value={site?.settings?.social?.x || ''} 
                        onChange={(e) => updateSetting('social', { ...site?.settings?.social, x: e.target.value })}
                        placeholder="https://x.com/username"
                        className="w-full bg-muted border border-border rounded-2xl py-3.5 px-5 focus:border-primary/50 outline-none transition-all text-sm font-sans text-foreground shadow-inner"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">رابط صفحة فيسبوك</label>
                      <input 
                        type="url" 
                        value={site?.settings?.social?.facebook || ''} 
                        onChange={(e) => updateSetting('social', { ...site?.settings?.social, facebook: e.target.value })}
                        placeholder="https://facebook.com/page"
                        className="w-full bg-muted border border-border rounded-2xl py-3.5 px-5 focus:border-primary/50 outline-none transition-all text-sm font-sans text-foreground shadow-inner"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'integrations' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="space-y-6">
                  <h3 className="text-lg font-black text-foreground border-b border-border pb-4 flex items-center gap-3">
                    <Activity size={20} className="text-primary" />
                    التكامل البرمجي والتحليلات
                  </h3>
                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Google Analytics ID</label>
                      <input 
                        type="text" 
                        placeholder="G-XXXXXXXXXX"
                        value={site?.settings?.googleAnalyticsId || ''} 
                        onChange={(e) => updateSetting('googleAnalyticsId', e.target.value)}
                        className="w-full bg-muted border border-border rounded-2xl py-3.5 px-5 focus:border-emerald-500/50 outline-none transition-all text-sm font-mono text-foreground shadow-inner"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Facebook Pixel ID</label>
                      <input 
                        type="text" 
                        placeholder="123456789"
                        value={site?.settings?.facebookPixelId || ''} 
                        onChange={(e) => updateSetting('facebookPixelId', e.target.value)}
                        className="w-full bg-muted border border-border rounded-2xl py-3.5 px-5 focus:border-blue-500/50 outline-none transition-all text-sm font-mono text-foreground shadow-inner"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Slack/Discord Webhook URL</label>
                      <div className="relative">
                         <Terminal className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50" size={18} />
                         <input 
                          type="url" 
                          placeholder="https://hooks.slack.com/services/..."
                          value={site?.settings?.webhookUrl || ''} 
                          onChange={(e) => updateSetting('webhookUrl', e.target.value)}
                          className="w-full bg-muted border border-border rounded-2xl pl-12 pr-5 py-3.5 focus:border-primary/50 outline-none transition-all text-sm font-mono text-foreground shadow-inner"
                        />
                      </div>
                      <p className="text-[10px] text-muted-foreground font-bold mt-2">🔔 سيتم إرسال إشعارات فورية لقناتك عند نشر أي محتوى جديد على هذا الموقع.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="space-y-6">
                  <h3 className="text-lg font-black text-foreground border-b border-border pb-4 flex items-center gap-3">
                    <ShieldCheck size={20} className="text-primary" />
                    إعدادات الأمان والتحقق
                  </h3>
                  <div className="p-6 bg-primary/5 rounded-3xl border border-primary/10 space-y-4">
                    <label className="flex items-center gap-4 cursor-pointer group">
                      <div className="relative">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={site?.settings?.strictValidation || false}
                            onChange={(e) => updateSetting('strictValidation', e.target.checked)}
                          />
                        <div className="w-12 h-6 bg-muted rounded-full border border-border peer peer-checked:bg-primary transition-all after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-6"></div>
                      </div>
                      <span className="text-sm font-black group-hover:text-primary transition-colors">تفعيل وضع الحماية الصارم (Strict Validation)</span>
                    </label>
                    <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                      عند تفعيل هذا الوضع، يقوم النظام بالتحقق الصارم من كافة البيانات الصادرة والواردة لهذا الموقع ورفض أي حقول غير مسجلة في المخطط البرمجي لتعزيز الحماية من ثغرات الحقن (Injection Attacks).
                    </p>
                  </div>
                </div>
              </div>
            )}
          </form>
        </main>
      </div>
    </div>
  );
}
