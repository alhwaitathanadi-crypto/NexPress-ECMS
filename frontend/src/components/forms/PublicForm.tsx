"use client";

import { Loader2, CheckCircle2, AlertCircle, Shield } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useState, useEffect } from 'react';

import { cn } from '@/lib/utils';
import api from '@/services/api';

import { FormField } from './FormBuilder';



interface FormSettings {
  successMessage?: string;
  submitButtonText?: string;
}

interface PublicFormProps {
  formId: string;
  title: string;
  description?: string;
  fields: FormField[];
  settings?: FormSettings;
  site?: {
    id: string;
    settings?: {
      recaptchaEnabled?: boolean;
      recaptchaSiteKey?: string;
    };
  };
}

export default function PublicForm({ formId, title, description, fields, settings, site }: PublicFormProps) {
  const locale = useLocale();
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const recaptchaEnabled = site?.settings?.recaptchaEnabled && site?.settings?.recaptchaSiteKey;

  useEffect(() => {
    if (recaptchaEnabled) {
      const script = document.createElement('script');
      script.src = `https://www.google.com/recaptcha/api.js?render=${site.settings?.recaptchaSiteKey}&hl=${locale}`;
      script.async = true;
      document.body.appendChild(script);
      return () => {
        const scriptTags = document.querySelectorAll(`script[src*="recaptcha/api.js"]`);
        scriptTags.forEach(s => s.remove());
        const badge = document.querySelector('.grecaptcha-badge');
        if (badge) badge.remove();
      };
    }
  }, [recaptchaEnabled, site?.settings?.recaptchaSiteKey, locale]);

  const handleChange = (fieldId: string, value: unknown) => {
    setFormData(prev => ({ ...prev, [fieldId]: value }));
    if (errors[fieldId]) {
      const newErrors = { ...errors };
      delete newErrors[fieldId];
      setErrors(newErrors);
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    fields.forEach(field => {
      if (field.required && !formData[field.id]) {
        newErrors[field.id] = locale === 'ar' ? 'هذا الحقل مطلوب' : 'This field is required';
      }
      if (field.type === 'email' && formData[field.id] && !/\S+@\S+\.\S+/.test(String(formData[field.id]))) {
        newErrors[field.id] = locale === 'ar' ? 'بريد إلكتروني غير صالح' : 'Invalid email address';
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setStatus('submitting');
    try {
      const submissionData = { ...formData };
      
      if (recaptchaEnabled) {
        try {
          const grecaptcha = (window as unknown as { grecaptcha: { execute: (key: string, options: { action: string }) => Promise<string> } }).grecaptcha;
          const token = await grecaptcha.execute(site?.settings?.recaptchaSiteKey || '', { action: 'submit' });
          submissionData.recaptchaToken = token;
        } catch (reErr) {
          console.error('reCAPTCHA execution failed', reErr);
          setStatus('error');
          return;
        }
      }

      await api.post(`/forms/${formId}/submit`, submissionData);
      setStatus('success');
      setFormData({});
    } catch (err) {
      console.error('Submission failed', err);
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="glass-card p-12 rounded-3xl text-center space-y-4 border border-emerald-500/20 bg-emerald-500/5 anim-fade-in">
        <div className="w-20 h-20 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={40} />
        </div>
        <h2 className="text-3xl font-black text-white">{settings?.successMessage || (locale === 'ar' ? 'تم الإرسال بنجاح!' : 'Sent Successfully!')}</h2>
        <p className="text-emerald-400/80 max-w-sm mx-auto">
          {locale === 'ar' ? 'شكراً لتواصلك معنا. سنقوم بالرد عليك في أقرب وقت ممكن.' : 'Thank you for contacting us. We will get back to you soon.'}
        </p>
        <button 
          onClick={() => setStatus('idle')}
          className="mt-8 text-sm font-bold text-white/50 hover:text-white transition-colors"
        >
          {locale === 'ar' ? 'إرسال رد آخر' : 'Submit another response'}
        </button>
      </div>
    );
  }

  return (
    <div className="glass-card p-8 md:p-12 rounded-3xl border border-border shadow-2xl relative overflow-hidden bg-card">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[100px] -z-0 pointer-events-none" />
      
      <div className="relative z-10">
        <h2 className="text-3xl md:text-4xl font-black mb-3 text-foreground tracking-tight">{title}</h2>
        {description && <p className="text-muted-foreground mb-10 text-lg leading-relaxed">{description}</p>}

        {status === 'error' && (
          <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-400 text-sm font-bold">
            <AlertCircle size={18} />
            {locale === 'ar' ? 'حدث خطأ أثناء الإرسال. يرجى المحاولة مرة أخرى.' : 'Error sending. Please try again.'}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-12 gap-x-6 gap-y-8">
            {fields.map((field) => (
              <div 
                key={field.id} 
                className={cn(
                  "space-y-4", 
                  field.type === 'section' ? "pt-12 pb-4" : "",
                  field.width ? `col-span-12 md:col-span-${field.width}` : "col-span-12"
                )}
              >
                {field.type !== 'section' && field.type !== 'html' && field.type !== 'captcha' && (
                  <label className="block text-sm font-black text-[#1e293b] uppercase tracking-widest opacity-70">
                    {field.label}
                    {field.required && <span className="text-primary ml-1">*</span>}
                  </label>
                )}
                
                  {/* Standard Inputs */}
                  {['text', 'email', 'number', 'phone', 'website', 'time', 'date'].includes(field.type) && (
                    <input
                      type={
                        field.type === 'email' ? 'email' : 
                        field.type === 'number' ? 'number' : 
                        field.type === 'phone' ? 'tel' : 
                        field.type === 'website' ? 'url' : 
                        field.type === 'time' ? 'time' :
                        field.type === 'date' ? 'date' : 'text'
                      }
                      placeholder={field.placeholder || `Enter ${field.label}...`}
                      value={(formData[field.id] as string | number | readonly string[] | undefined) || ''}
                      onChange={(e) => handleChange(field.id, e.target.value)}
                      className={cn(
                        "w-full bg-[#f8fafc] border rounded-2xl p-5 text-lg text-[#1e293b] focus:outline-none focus:ring-8 focus:ring-primary/5 transition-all shadow-inner placeholder:text-muted-foreground/30",
                        errors[field.id] ? "border-destructive/50" : "border-border focus:border-primary/50"
                      )}
                    />
                  )}

                  {/* Name Group */}
                  {field.type === 'name' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <input
                          type="text"
                          placeholder={locale === 'ar' ? 'الاسم الأول' : 'First Name'}
                          value={String(formData[`${field.id}_first`] || '')}
                          onChange={(e) => handleChange(`${field.id}_first`, e.target.value)}
                          className="w-full bg-[#f8fafc] border border-border rounded-xl p-4 text-foreground focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all font-medium"
                        />
                        <span className="text-[10px] font-black uppercase tracking-tighter opacity-40 px-2">{locale === 'ar' ? 'الأول' : 'First'}</span>
                      </div>
                      <div className="space-y-2">
                        <input
                          type="text"
                          placeholder={locale === 'ar' ? 'الاسم الأخير' : 'Last Name'}
                          value={String(formData[`${field.id}_last`] || '')}
                          onChange={(e) => handleChange(`${field.id}_last`, e.target.value)}
                          className="w-full bg-[#f8fafc] border border-border rounded-xl p-4 text-foreground focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all font-medium"
                        />
                        <span className="text-[10px] font-black uppercase tracking-tighter opacity-40 px-2">{locale === 'ar' ? 'الأخير' : 'Last'}</span>
                      </div>
                    </div>
                  )}

                  {/* Address Group */}
                  {field.type === 'address' && (
                    <div className="space-y-4">
                      <input
                        type="text"
                        placeholder={locale === 'ar' ? 'عنوان الشارع' : 'Street Address'}
                        value={String(formData[`${field.id}_street`] || '')}
                        onChange={(e) => handleChange(`${field.id}_street`, e.target.value)}
                        className="w-full bg-[#f8fafc] border border-border rounded-xl p-4 text-foreground focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all font-medium"
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <input
                          type="text"
                          placeholder={locale === 'ar' ? 'المدينة' : 'City'}
                           value={String(formData[`${field.id}_city`] || '')}
                          onChange={(e) => handleChange(`${field.id}_city`, e.target.value)}
                          className="w-full bg-[#f8fafc] border border-border rounded-xl p-4 text-foreground focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all font-medium"
                        />
                        <input
                          type="text"
                          placeholder={locale === 'ar' ? 'الولاية / المنطقة' : 'State / Province'}
                           value={String(formData[`${field.id}_state`] || '')}
                          onChange={(e) => handleChange(`${field.id}_state`, e.target.value)}
                          className="w-full bg-[#f8fafc] border border-border rounded-xl p-4 text-foreground focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all font-medium"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder={locale === 'ar' ? 'الرمز البريدي' : 'ZIP / Postal Code'}
                         value={String(formData[`${field.id}_zip`] || '')}
                        onChange={(e) => handleChange(`${field.id}_zip`, e.target.value)}
                        className="w-1/2 bg-[#f8fafc] border border-border rounded-xl p-4 text-foreground focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all font-medium"
                      />
                    </div>
                  )}

                  {field.type === 'textarea' && (
                    <textarea
                      placeholder={field.placeholder || (locale === 'ar' ? 'اكتب رسالتك هنا...' : 'Type your message here...')}
                      value={(formData[field.id] as string | number | readonly string[] | undefined) || ''}
                      onChange={(e) => handleChange(field.id, e.target.value)}
                      className={cn(
                        "w-full bg-[#f8fafc] border rounded-[24px] p-5 text-lg text-foreground h-48 focus:outline-none focus:ring-8 focus:ring-primary/5 transition-all resize-none shadow-inner placeholder:text-muted-foreground/30",
                        errors[field.id] ? "border-destructive/50" : "border-border focus:border-primary/50"
                      )}
                    />
                  )}

                  {field.type === 'select' && (
                    <div className="relative group">
                      <select
                        value={String(formData[field.id] || '')}
                        onChange={(e) => handleChange(field.id, e.target.value)}
                        className={cn(
                          "w-full bg-[#f8fafc] border rounded-2xl p-5 text-lg text-foreground focus:outline-none focus:ring-8 focus:ring-primary/5 transition-all appearance-none shadow-inner cursor-pointer",
                          errors[field.id] ? "border-destructive/50" : "border-border focus:border-primary/50"
                        )}
                      >
                        <option value="" disabled className="bg-card cursor-default">{field.placeholder || (locale === 'ar' ? 'اختر خياراً...' : 'Select an option...')}</option>
                        {field.options?.map(opt => (
                          <option key={opt} value={opt} className="bg-card cursor-pointer">{opt}</option>
                        ))}
                      </select>
                      <div className={cn("absolute top-6 pointer-events-none text-muted-foreground group-hover:text-primary transition-colors", locale === 'ar' ? 'left-5' : 'right-5')}>
                        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                      </div>
                    </div>
                  )}

                  {field.type === 'checkbox' && (
                    <div className="space-y-4 pt-2">
                      {field.options?.map(opt => (
                        <label key={opt} className="flex items-center gap-5 cursor-pointer group/opt">
                          <div className="relative w-7 h-7">
                            <input
                              type="checkbox"
                              checked={((formData[field.id] as string[]) || []).includes(opt)}
                              onChange={(e) => {
                                  const current = (formData[field.id] as string[]) || [];
                                  const next = (e.target.checked ? [...current, opt] : current.filter((c: string) => c !== opt)) as string[];
                                  handleChange(field.id, next);
                              }}
                              className="peer sr-only"
                            />
                            <div className="w-7 h-7 border-2 border-border rounded-xl bg-white peer-checked:bg-primary peer-checked:border-primary transition-all shadow-sm group-hover/opt:border-primary/50" />
                            <CheckCircle2 className="absolute top-0.5 left-0.5 w-6 h-6 text-white scale-0 peer-checked:scale-100 transition-transform" />
                          </div>
                          <span className="text-lg font-bold text-[#1e293b] group-hover/opt:text-primary transition-colors">{opt}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {field.type === 'section' && (
                    <div className="border-b-4 border-primary/10 pb-4 mb-6 relative">
                      <div className="absolute -left-4 top-0 w-1 h-full bg-primary/20 rounded-full" />
                      <h3 className="text-3xl font-black text-[#0f172a] tracking-tight">{field.label}</h3>
                      {field.content && <p className="text-lg text-muted-foreground mt-2 font-medium leading-relaxed">{field.content}</p>}
                    </div>
                  )}

                  {field.type === 'html' && (
                    <div 
                      dangerouslySetInnerHTML={{ __html: field.content || '' }} 
                      className="prose prose-lg dark:prose-invert max-w-none text-foreground bg-primary/5 p-8 rounded-[32px] border border-primary/10 italic"
                    />
                  )}

                  {field.type === 'captcha' && recaptchaEnabled && (
                     <div className="p-4 bg-muted/30 rounded-2xl border border-border flex items-center justify-between">
                        <div className="flex items-center gap-3">
                           <Shield className="text-primary" size={20} />
                           <span className="text-xs font-black uppercase tracking-widest opacity-60">Protected by reCAPTCHA</span>
                        </div>
                     </div>
                  )}

                  {errors[field.id] && (
                    <p className="mt-2 text-sm font-black text-destructive flex items-center gap-2 bg-destructive/5 p-3 rounded-xl border border-destructive/10 anim-shake">
                      <AlertCircle size={16} />
                      {errors[field.id]}
                    </p>
                  )}
                </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={status === 'submitting'}
            className="w-full bg-[#0f172a] hover:bg-[#1e293b] text-white font-black py-6 rounded-[32px] shadow-2xl shadow-slate-900/20 hover:shadow-primary/30 hover:scale-[1.01] active:scale-[0.98] transition-all mt-10 text-2xl flex items-center justify-center gap-4 disabled:opacity-70 group"
          >
            {status === 'submitting' ? <Loader2 className="animate-spin" size={28} /> : (
              <>
                 {settings?.submitButtonText || (locale === 'ar' ? 'إرسال النموذج' : 'Submit Form')}
                 <div className="p-1 bg-white/10 rounded-lg group-hover:translate-x-1 transition-transform">
                    <CheckCircle2 size={24} />
                 </div>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
