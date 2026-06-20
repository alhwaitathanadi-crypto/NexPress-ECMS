"use client";

import { Loader2, Monitor, Smartphone, Tablet } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect } from 'react';

import PublicForm from '@/components/forms/PublicForm';
import { cn } from '@/lib/utils';
import api from '@/services/api';

type FieldType = 
  'text' | 'textarea' | 'select' | 'number' | 'checkbox' | 'radio' | 'hidden' | 'html' | 'section' | 'page' | 'multipleChoice' | 'imageChoice' |
  'name' | 'date' | 'time' | 'phone' | 'address' | 'website' | 'email' | 'file' | 'captcha' | 'list' | 'multiSelect' | 'consent' |
  'postTitle' | 'postBody' | 'postExcerpt' | 'postTags' | 'postCategory' | 'postImage' | 'postCustom' |
  'product' | 'quantity' | 'option' | 'shipping' | 'total';

interface FormField {
  id: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  required: boolean;
}

interface FormType {
  id: string;
  title: string;
  description: string;
  fields: FormField[];
  settings: Record<string, unknown>;
  site?: { id: string; name: string; url: string };
}



export default function FormPreviewPage() {
  const t = useTranslations('Forms');
  const locale = useLocale();
  const params = useParams();
  const id = params.id as string;
  
  const [form, setForm] = useState<FormType | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  useEffect(() => {
    const fetchForm = async () => {
      // Check for localStorage draft first
      const draftStr = localStorage.getItem('form-preview-draft');
      if (draftStr) {
        try {
          const draft = JSON.parse(draftStr);
          // If the draft matches the current ID or we're in 'new' mode, use it
          if (id === 'new' || draft.id === id || !draft.id) {
            setForm({ ...draft, id: id === 'new' ? 'preview' : id });
            setLoading(false);
            return;
          }
        } catch (e) {
          console.error('Failed to parse form draft', e);
        }
      }

      if (id === 'new') {
        setLoading(false);
        return;
      }

      try {
        const { data } = await api.get(`/forms/${id}`);
        setForm(data);
      } catch (err) {
        console.error('Failed to fetch form', err);
      } finally {
        setLoading(false);
      }
    };
    fetchForm();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  return (
    <div className={`space-y-8 ${locale === 'ar' ? 'text-right' : 'text-left'}`} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <div className="pb-6 border-b border-border/50">
        <p className="text-sm text-muted-foreground">{form?.title || t('subtitle')}</p>
      </div>

      <div className="flex flex-col items-center gap-8">
        {/* Device Switcher */}
        <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10">
           <button 
            onClick={() => setViewMode('desktop')}
            className={cn("p-4 rounded-xl transition-all", viewMode === 'desktop' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-white/5")}
           >
              <Monitor size={24} />
           </button>
           <button 
             onClick={() => setViewMode('tablet')}
             className={cn("p-4 rounded-xl transition-all", viewMode === 'tablet' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-white/5")}
           >
              <Tablet size={24} />
           </button>
           <button 
             onClick={() => setViewMode('mobile')}
             className={cn("p-4 rounded-xl transition-all", viewMode === 'mobile' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-white/5")}
           >
              <Smartphone size={24} />
           </button>
        </div>

        {/* Canvas Area */}
        <div className="w-full flex justify-center pb-20">
           <div 
             className={cn(
               "transition-all duration-500 overflow-hidden",
               viewMode === 'desktop' ? "w-full max-w-4xl" : "",
               viewMode === 'tablet' ? "w-[768px] border-8 border-[#1e293b] rounded-[48px] shadow-2xl" : "",
               viewMode === 'mobile' ? "w-[375px] border-8 border-[#1e293b] rounded-[48px] shadow-2xl" : ""
             )}
           >
             <div className={cn("bg-background", viewMode !== 'desktop' ? "h-[800px] overflow-y-auto custom-scrollbar p-6" : "")}>
                <PublicForm 
                  formId={form?.id || ''}
                  title={form?.title || ''}
                  description={form?.description || ''}
                  fields={form?.fields || []}
                  settings={form?.settings || {}}
                  site={form?.site}
                />
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
