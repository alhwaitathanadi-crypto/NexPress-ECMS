"use client";

import axios from 'axios';
import { 
  AlertCircle,
  BarChart3,
  Bot,
  Check,
  Code,
  Cpu,
  Facebook,
  Globe,
  Instagram,
  Layers,
  Loader2,
  MousePointer2,
  Save,
  Share2,
  ShieldCheck,
  Terminal,
  Send
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, useEffect } from 'react';

import { XIcon } from '@/components/ui/XIcon';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';

export default function ApiSettingsPage() {
  const t = useTranslations('ApiSettings');
  const commonT = useTranslations('Common');
  const { user } = useAuth();
  
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errorText, setErrorText] = useState('');

  const [settings, setSettings] = useState({
    api_keys: {
      openai: '',
      claude: '',
      gemini: '',
      facebook: '',
      twitter: '',
      instagram: '',
      pinterest: '',
      telegram: '',
      googleTrends: '',
      gaId: '',
      fbPixel: '',
      stripeSecret: '',
      stripeWebhook: '',
    },
    custom_code: {
      headerCode: '',
      footerCode: '',
      bodyCode: '',
    }
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        const keys = res.data.find((s: { key: string }) => s.key === 'api_keys')?.value || {};
        const code = res.data.find((s: { key: string }) => s.key === 'custom_code')?.value || {};
        
        setSettings(prev => ({
          api_keys: { ...prev.api_keys, ...keys },
          custom_code: { ...prev.custom_code, ...code }
        }));
      } catch (e) {
        console.error('Failed to fetch global settings', e);
      }
    };
    const role = user?.role;
    const roleName = typeof role === 'string' ? role : role?.name;
    if (roleName === 'ADMIN') fetchSettings();
  }, [user?.role]);

  const handleSave = async () => {
    setSaving(true);
    setErrorText('');
    try {
      await api.post('/settings', { 
        key: 'api_keys', 
        value: settings.api_keys 
      });
      await api.post('/settings', { 
        key: 'custom_code', 
        value: settings.custom_code 
      });
      
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e: unknown) {
      if (axios.isAxiosError(e)) {
        setErrorText(e.response?.data?.message || 'Update failed');
      } else {
        setErrorText('An unexpected error occurred');
      }
    } finally {
      setSaving(false);
    }
  };

  const updateApiKey = (field: string, value: string) => {
    setSettings(prev => ({
      ...prev,
      api_keys: { ...prev.api_keys, [field]: value }
    }));
  };

  const updateCustomCode = (field: string, value: string) => {
    setSettings(prev => ({
      ...prev,
      custom_code: { ...prev.custom_code, [field]: value }
    }));
  };

  const role = user?.role;
  const roleName = typeof role === 'string' ? role : role?.name;
  if (roleName !== 'ADMIN') return <div className="p-8 text-center text-muted-foreground">{commonT('error')}</div>;

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-border/50">
        <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-2.5 px-8 rounded-xl text-sm shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center gap-2 group disabled:opacity-50"
        >
          {saving ? <Loader2 size={18} className="animate-spin" /> : saved ? <Check size={18} /> : <Save size={18} />}
          <span>{saving ? commonT('loading') : saved ? commonT('success') : commonT('save')}</span>
        </button>
      </div>

      {errorText && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-500 shadow-sm">
          <AlertCircle size={20} />
          <span className="text-sm font-bold">{errorText}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* AI Services Section */}
        <section className="space-y-6 bg-card p-8 rounded-[2rem] border border-border shadow-sm">
          <div className="flex items-center gap-3 text-primary mb-2">
            <div className="p-2.5 bg-primary/10 rounded-xl"><Cpu size={24} /></div>
            <h2 className="text-xl font-extrabold text-foreground">{t('sections.ai')}</h2>
          </div>
          
          <div className="space-y-4">
            <InputField 
              label={t('fields.openai')} 
              value={settings.api_keys.openai} 
              onChange={(v) => updateApiKey('openai', v)} 
              icon={<Bot size={18} />}
              placeholder={t('placeholders.apiKey')}
            />
            <InputField 
              label={t('fields.claude')} 
              value={settings.api_keys.claude} 
              onChange={(v) => updateApiKey('claude', v)} 
              icon={<Terminal size={18} />}
              placeholder={t('placeholders.apiKey')}
            />
            <InputField 
              label={t('fields.gemini')} 
              value={settings.api_keys.gemini} 
              onChange={(v) => updateApiKey('gemini', v)} 
              icon={<ShieldCheck size={18} />}
              placeholder={t('placeholders.apiKey')}
            />
             <InputField 
              label={t('fields.googleTrends')} 
              value={settings.api_keys.googleTrends} 
              onChange={(v) => updateApiKey('googleTrends', v)} 
              icon={<Globe size={18} />}
              placeholder={t('placeholders.apiKey')}
            />
          </div>
        </section>

        {/* Social Services Section */}
        <section className="space-y-6 bg-card p-8 rounded-[2rem] border border-border shadow-sm">
          <div className="flex items-center gap-3 text-blue-500 mb-2">
            <div className="p-2.5 bg-blue-500/10 rounded-xl"><Share2 size={24} /></div>
            <h2 className="text-xl font-extrabold text-foreground">{t('sections.social')}</h2>
          </div>
          
          <div className="space-y-4">
            <InputField 
              label={t('fields.facebook')} 
              value={settings.api_keys.facebook} 
              onChange={(v) => updateApiKey('facebook', v)} 
              icon={<Facebook size={18} className="text-blue-600" />}
              placeholder={t('placeholders.apiKey')}
            />
            <InputField 
              label={t('fields.twitter')} 
              value={settings.api_keys.twitter} 
              onChange={(v) => updateApiKey('twitter', v)} 
              icon={<XIcon size={18} />}
              placeholder={t('placeholders.apiKey')}
            />
            <InputField 
              label={t('fields.instagram')} 
              value={settings.api_keys.instagram} 
              onChange={(v) => updateApiKey('instagram', v)} 
              icon={<Instagram size={18} className="text-pink-500" />}
              placeholder={t('placeholders.apiKey')}
            />
            <InputField 
              label={t('fields.telegram')} 
              value={settings.api_keys.telegram} 
              onChange={(v) => updateApiKey('telegram', v)} 
              icon={<Send size={18} className="text-sky-500" />}
              placeholder={t('placeholders.apiKey')}
            />
          </div>
        </section>

        {/* Analytics Section */}
        <section className="space-y-6 bg-card p-8 rounded-[2rem] border border-border shadow-sm">
          <div className="flex items-center gap-3 text-emerald-500 mb-2">
            <div className="p-2.5 bg-emerald-500/10 rounded-xl"><BarChart3 size={24} /></div>
            <h2 className="text-xl font-extrabold text-foreground">{t('sections.analytics')}</h2>
          </div>
          <div className="space-y-4">
            <InputField 
              label={t('fields.gaId')} 
              value={settings.api_keys.gaId} 
              onChange={(v) => updateApiKey('gaId', v)} 
              icon={<MousePointer2 size={18} />}
              placeholder="G-XXXXXX"
            />
            <InputField 
              label={t('fields.fbPixel')} 
              value={settings.api_keys.fbPixel} 
              onChange={(v) => updateApiKey('fbPixel', v)} 
              icon={<Layers size={18} />}
              placeholder="123456789"
            />
          </div>
        </section>

        {/* Custom Code Section */}
        <section className="space-y-6 bg-card p-8 rounded-[2rem] border border-border shadow-sm md:col-span-2">
          <div className="flex items-center gap-3 text-amber-500 mb-2">
            <div className="p-2.5 bg-amber-500/10 rounded-xl"><Code size={24} /></div>
            <h2 className="text-xl font-extrabold text-foreground">{t('sections.customCode')}</h2>
          </div>
          <div className="p-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl flex flex-col gap-2">
            <p className="text-sm font-black text-amber-600 flex items-center gap-2">
              <ShieldCheck size={16} />
              {t('hints.customCodeTitle')}
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed font-medium">
              {t('hints.customCode')}
            </p>
            <p className="text-[10px] text-amber-700/70 font-mono mt-1 italic">
              * ملاحظة: يجب وضع الأكواد كاملة مع وسومها (مثال: &lt;script&gt;...&lt;/script&gt;).
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <TextAreaField 
              label={t('fields.headerCode')} 
              value={settings.custom_code.headerCode} 
              onChange={(v) => updateCustomCode('headerCode', v)} 
              placeholder={t('placeholders.code')}
            />
            <TextAreaField 
              label={t('fields.bodyCode')} 
              value={settings.custom_code.bodyCode} 
              onChange={(v) => updateCustomCode('bodyCode', v)} 
              placeholder={t('placeholders.code')}
            />
            <TextAreaField 
              label={t('fields.footerCode')} 
              value={settings.custom_code.footerCode} 
              onChange={(v) => updateCustomCode('footerCode', v)} 
              placeholder={t('placeholders.code')}
            />
          </div>
        </section>
      </div>
    </div>
  );
}

function InputField({ label, value, onChange, icon, placeholder }: { label: string, value: string, onChange: (v: string) => void, icon: React.ReactNode, placeholder: string }) {
  return (
    <div className="space-y-2.5">
      <label className="text-sm font-bold text-muted-foreground block ml-1">{label}</label>
      <div className="relative group">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
          {icon}
        </div>
        <input
          type="password"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-11 pr-4 py-3 bg-muted border border-border rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm font-sans text-foreground"
        />
      </div>
    </div>
  );
}

function TextAreaField({ label, value, onChange, placeholder }: { label: string, value: string, onChange: (v: string) => void, placeholder: string }) {
  return (
    <div className="space-y-2.5">
      <label className="text-sm font-bold text-muted-foreground block ml-1">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={8}
        className="w-full px-4 py-4 bg-muted border border-border rounded-2xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all text-xs font-mono text-foreground leading-relaxed shadow-inner"
      />
    </div>
  );
}
