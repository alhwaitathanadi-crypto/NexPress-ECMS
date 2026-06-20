"use client";

import Editor from '@monaco-editor/react';
import { 
  Save, 
  Upload, 
  Palette, 
  Type, 
  Code2, 
  Globe, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { BrandingLogo } from '@/components/layout/BrandingLogo';
import { useSite } from '@/context/SiteContext';
import { cn } from '@/lib/utils';
import siteService from '@/services/site.service';



interface BrandingFormValues {
  name: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  customCSS: string;
  customDomain: string;
}

const PRESETS = [
  { id: 'classic', name: 'Classic News', primary: '#111827', secondary: '#4b5563', font: 'Cairo', icon: '📰' },
  { id: 'corporate', name: 'Corporate', primary: '#1e40af', secondary: '#334155', font: 'Tajawal', icon: '🔵' },
  { id: 'modern', name: 'Modern Media', primary: '#0ea5e9', secondary: '#f8fafc', font: 'Almarai', icon: '✨' },
  { id: 'dark', name: 'Ultra Dark', primary: '#ffffff', secondary: '#0f172a', font: 'IBM Plex Arabic', icon: '🌙' },
];

const FONTS = [
  { name: 'Cairo (عصري)', value: 'Cairo' },
  { name: 'Tajawal (ناعم)', value: 'Tajawal' },
  { name: 'Almarai (مقروء)', value: 'Almarai' },
  { name: 'IBM Plex Arabic (احترافي)', value: 'IBM Plex Arabic' },
  { name: 'Inter (System)', value: 'Inter' },
];

export default function BrandingSettingsForm() {
  const { site, updateBranding, loading: isSiteLoading } = useSite();
  const [isSaving, setIsSaving] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'basic' | 'theme' | 'domain'>('basic');

  const { register, handleSubmit, setValue, watch, reset } = useForm<BrandingFormValues>();

  const watchAll = watch();
  const plan = site?.plan || 'starter';

  useEffect(() => {
    if (site) {
      reset({
        name: site.name || '',
        description: site.description || '',
        primaryColor: site.settings?.primaryColor || '#2563eb',
        secondaryColor: site.settings?.secondaryColor || '#64748b',
        fontFamily: site.settings?.fontFamily || 'Cairo',
        customCSS: site.settings?.customCSS || '',
        customDomain: site.customDomain || '',
      });
      setLogoPreview(site.logo || null);
    }
  }, [site, reset]);

  const applyPreset = (preset: typeof PRESETS[0]) => {
    if (plan === 'starter') {
       toast.error('Theme presets require a Pro plan');
       return;
    }
    setValue('primaryColor', preset.primary);
    setValue('secondaryColor', preset.secondary);
    setValue('fontFamily', preset.font);
    toast.success(`Preset "${preset.name}" applied!`);
  };

  const handleVerifyDomain = async () => {
    if (!site?.id) return;
    setIsVerifying(true);
    try {
      const { verified } = await siteService.verifyDomain(site.id);
      if (verified) toast.success('Domain verified successfully!');
      else toast.error('CNAME verification failed. Please check your DNS settings.');
    } catch (error) {
      toast.error('Verification failed');
    } finally {
      setIsVerifying(false);
    }
  };

  const onFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (plan === 'starter') {
        toast.error('Custom logo upload is a Pro feature');
        return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', 'branding');

    try {
      const response = await fetch('/api/media/upload', { method: 'POST', body: formData });
      const data = await response.json();
      setLogoPreview(data.url);
      toast.success('Logo uploaded successfully');
    } catch (error) {
      toast.error('Upload failed');
    }
  };

  const onSubmit = async (data: BrandingFormValues) => {
    setIsSaving(true);
    try {
      await updateBranding({
        logo: logoPreview,
        customDomain: data.customDomain,
        settings: {
          primaryColor: data.primaryColor,
          secondaryColor: data.secondaryColor,
          fontFamily: data.fontFamily,
          customCSS: data.customCSS,
        }
      });
      toast.success('Branding update successfully applied!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update branding');
    } finally {
      setIsSaving(false);
    }
  };

  if (isSiteLoading) return (
    <div className="flex items-center justify-center p-20">
      <RefreshCw className="w-8 h-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
      {/* Left Column: Forms */}
      <div className="xl:col-span-2 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex p-1 bg-muted rounded-2xl w-fit">
          <button onClick={() => setActiveTab('basic')} className={cn("px-6 py-2.5 rounded-xl text-sm font-bold transition-all", activeTab === 'basic' ? "bg-card shadow-sm text-foreground" : "text-muted-foreground")}>General</button>
          <button onClick={() => setActiveTab('theme')} className={cn("px-6 py-2.5 rounded-xl text-sm font-bold transition-all", activeTab === 'theme' ? "bg-card shadow-sm text-foreground" : "text-muted-foreground")}>Branding & Theme</button>
          <button onClick={() => setActiveTab('domain')} className={cn("px-6 py-2.5 rounded-xl text-sm font-bold transition-all", activeTab === 'domain' ? "bg-card shadow-sm text-foreground" : "text-muted-foreground")}>Connectivity</button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {activeTab === 'basic' && (
            <div className="bg-card border border-border/50 rounded-2xl p-8 space-y-8 animate-in fade-in slide-in-from-bottom-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <label className="text-sm font-bold">Site Name</label>
                    <input {...register('name')} className="w-full h-12 px-4 rounded-xl bg-muted/30 border border-border focus:ring-2 focus:ring-primary outline-none transition-all font-bold" />
                 </div>
                 <div className="space-y-2">
                    <label className="text-sm font-bold">Search Placeholder</label>
                    <input {...register('description')} className="w-full h-12 px-4 rounded-xl bg-muted/30 border border-border focus:ring-2 focus:ring-primary outline-none transition-all" />
                 </div>
              </div>

              <div className="space-y-4">
                 <label className="text-sm font-bold">Brand Logo</label>
                 <div className="flex items-center gap-6 p-6 border-2 border-dashed border-border rounded-2xl bg-muted/5 group">
                    <div className="w-20 h-20 rounded-2xl bg-card border border-border flex items-center justify-center shadow-inner overflow-hidden relative">
                       {logoPreview ? (
                         <img src={logoPreview} className="w-full h-full object-contain p-2" alt="Logo" />
                       ) : (
                         <Upload size={24} className="text-muted-foreground opacity-50" />
                       )}
                       {plan === 'starter' && (
                          <div className="absolute inset-0 bg-background/80 flex items-center justify-center backdrop-blur-[1px]">
                             <ShieldAlert size={20} className="text-orange-500" />
                          </div>
                       )}
                    </div>
                    <div className="flex flex-col gap-2">
                       <label className={cn(
                         "cursor-pointer px-5 py-2.5 rounded-xl text-xs font-black transition-all",
                         plan === 'starter' ? "bg-orange-500/10 text-orange-600 border border-orange-500/20" : "bg-primary text-white hover:shadow-lg shadow-primary/20"
                       )}>
                         {plan === 'starter' ? 'Upgrade to Upload Logo' : 'Upload New Logo'}
                         <input type="file" className="hidden" onChange={onFileUpload} accept="image/*" disabled={plan === 'starter'} />
                       </label>
                       <span className="text-[10px] text-muted-foreground font-medium">Clear background PNG/SVG recommended. Max 2MB.</span>
                    </div>
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'theme' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
              {/* Presets */}
              <div className="bg-card border border-border/50 rounded-2xl p-8">
                 <h3 className="text-lg font-black mb-6 flex items-center gap-2">
                    <Sparkles className="text-yellow-500" size={20} />
                    Theme Presets
                 </h3>
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {PRESETS.map(p => (
                      <button 
                        key={p.id} 
                        type="button"
                        onClick={() => applyPreset(p)}
                        className="group flex flex-col items-center gap-3 p-4 rounded-2xl border border-border hover:border-primary transition-all hover:bg-primary/5 hover:scale-105"
                      >
                        <span className="text-3xl filter grayscale group-hover:grayscale-0 transition-all">{p.icon}</span>
                        <span className="text-[11px] font-black uppercase tracking-widest">{p.name}</span>
                      </button>
                    ))}
                 </div>
              </div>

              {/* Advanced Controls */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="bg-card border border-border/50 rounded-2xl p-8 space-y-6">
                    <h3 className="text-sm font-bold flex items-center gap-2"><Palette size={18} className="text-primary" /> Global Colors</h3>
                    <div className="space-y-4">
                       <div className="flex items-center gap-4">
                          <input type="color" {...register('primaryColor')} className="w-12 h-12 rounded-xl cursor-pointer border-0 p-0 overflow-hidden" />
                          <input value={watchAll.primaryColor} onChange={(e) => setValue('primaryColor', e.target.value)} className="flex-1 h-12 px-4 rounded-xl bg-muted border border-border font-mono text-sm" />
                       </div>
                       <div className="flex items-center gap-4">
                          <input type="color" {...register('secondaryColor')} className="w-12 h-12 rounded-xl cursor-pointer border-0 p-0 overflow-hidden" />
                          <input value={watchAll.secondaryColor} onChange={(e) => setValue('secondaryColor', e.target.value)} className="flex-1 h-12 px-4 rounded-xl bg-muted border border-border font-mono text-sm" />
                       </div>
                    </div>
                 </div>

                 <div className="bg-card border border-border/50 rounded-2xl p-8 space-y-6">
                    <h3 className="text-sm font-bold flex items-center gap-2"><Type size={18} className="text-primary" /> Typography</h3>
                    <select 
                      {...register('fontFamily')} 
                      className="w-full h-12 px-4 rounded-xl bg-muted border border-border outline-none focus:ring-2 focus:ring-primary font-bold transition-all appearance-none"
                    >
                       {FONTS.map(f => <option key={f.value} value={f.value}>{f.name}</option>)}
                    </select>
                    <div className="p-4 rounded-xl bg-muted/50 border border-border/50 text-center">
                       <p className="text-lg" style={{ fontFamily: watchAll.fontFamily }}>رؤية نكس برس لعام 2026</p>
                    </div>
                 </div>
              </div>

              {/* Enterprise CSS */}
              <div className={cn(
                "bg-card border border-border/50 rounded-2xl p-8 space-y-6 overflow-hidden relative",
                plan !== 'enterprise' && "opacity-75"
              )}>
                 <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold flex items-center gap-2"><Code2 size={18} className="text-primary" /> Custom CSS Override</h3>
                    {plan !== 'enterprise' && (
                       <span className="flex items-center gap-2 px-3 py-1 bg-orange-500/10 text-orange-600 text-[10px] font-black rounded-full border border-orange-500/20">
                          <ShieldAlert size={12} /> ENTERPRISE ONLY
                       </span>
                    )}
                 </div>
                 
                 <div className="rounded-xl border border-border overflow-hidden">
                    <Editor 
                      height="300px" 
                      language="css" 
                      theme="vs-dark" 
                      value={watchAll.customCSS}
                      onChange={(val) => setValue('customCSS', val || '')}
                      options={{ readOnly: plan !== 'enterprise', minimap: { enabled: false }, fontSize: 13 }}
                    />
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'domain' && (
            <div className="bg-card border border-border/50 rounded-2xl p-8 space-y-8 animate-in fade-in slide-in-from-bottom-2">
               <div className="space-y-2">
                  <h3 className="text-lg font-black flex items-center gap-2">
                     <Globe size={20} className="text-primary" />
                     White-label Custom Domain
                  </h3>
                  <p className="text-xs text-muted-foreground font-medium">
                     Point your domain's CNAME record to <code className="px-2 py-0.5 bg-muted rounded font-mono text-primary">nexpress.app</code> to activate custom URL.
                  </p>
               </div>

               <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                     <input 
                       {...register('customDomain')} 
                       placeholder="e.g. news.yourdomain.com"
                       className="w-full h-14 px-12 rounded-2xl bg-muted/30 border border-border focus:ring-2 focus:ring-primary outline-none text-lg font-bold"
                     />
                     <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground opacity-50" size={20} />
                  </div>
                  <button 
                    type="button"
                    onClick={handleVerifyDomain}
                    disabled={isVerifying || !watchAll.customDomain}
                    className="flex items-center justify-center gap-2 px-8 py-4 bg-primary text-white rounded-2xl font-black text-sm shadow-lg shadow-primary/20 hover:scale-105 transition-all disabled:opacity-50"
                  >
                     {isVerifying ? <RefreshCw className="animate-spin" size={18} /> : (site?.domainVerified ? <CheckCircle2 size={18} /> : <XCircle size={18} />)}
                     {site?.domainVerified ? 'Domain Verified' : 'Verify CNAME'}
                  </button>
               </div>
            </div>
          )}

          <div className="flex justify-end pt-4">
             <button
               type="submit"
               disabled={isSaving}
               className="flex items-center gap-3 bg-primary hover:bg-primary/90 text-white px-10 py-5 rounded-2xl font-black shadow-2xl shadow-primary/30 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50"
             >
               {isSaving ? <RefreshCw className="animate-spin" /> : <Save size={20} />}
               Save Identity Updates
             </button>
          </div>
        </form>
      </div>

      {/* Right Column: Live Mockup Dashboard */}
      <div className="space-y-6">
          <div className="sticky top-24">
             <div className="bg-card border border-border/50 rounded-[30px] shadow-2xl overflow-hidden min-h-[600px] flex flex-col border-4 border-slate-800" style={{ fontFamily: watchAll.fontFamily }}>
                {/* Mockup Topbar */}
                <div className="h-14 border-b border-border bg-card/50 flex items-center justify-between px-6">
                   <BrandingLogo />
                   <div className="w-8 h-8 rounded-full bg-muted" />
                </div>
                {/* Mockup Content */}
                <div className="flex-1 flex min-h-0">
                   <div className="w-16 border-e border-border p-3 space-y-4 bg-muted/20">
                      {[1, 2, 3].map(i => <div key={i} className={cn("w-full aspect-square rounded-xl", i === 1 ? "bg-primary" : "bg-muted/50")} /> )}
                   </div>
                   <div className="flex-1 p-6 space-y-6 overflow-hidden">
                      <div className="flex items-center justify-between">
                         <div className="h-4 w-32 rounded-full bg-muted animate-pulse" />
                         <div className="h-8 w-8 rounded-lg bg-primary/10" />
                      </div>
                      <div className="p-6 rounded-[24px] bg-muted/40 border border-border/50 space-y-4">
                         <div className="h-32 w-full rounded-2xl bg-muted/50" />
                         <div className="h-6 w-full rounded-lg bg-primary/20" />
                         <div className="h-4 w-2/3 rounded-lg bg-muted" />
                      </div>
                      <button className="w-full py-4 rounded-2xl text-white font-black text-sm shadow-xl" style={{ backgroundColor: watchAll.primaryColor }}>
                         Create New Article
                      </button>
                   </div>
                </div>
             </div>
             <p className="mt-6 text-[11px] font-bold text-center text-muted-foreground uppercase tracking-widest px-12 leading-relaxed">
                Live Branding Preview <br/> (Dashboard & Public Views)
             </p>
          </div>
      </div>
    </div>
  );
}
