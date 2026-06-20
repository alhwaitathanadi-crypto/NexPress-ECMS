"use client";

import { motion } from 'framer-motion';
import { Plus, Edit3, Trash2, ClipboardList, Loader2, Search, Eye, FileText } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect } from 'react';

import { Link, useRouter } from '@/i18n/navigation';
import api from '@/services/api';

interface FormType {
  id: string;
  title: string;
  description: string;
  isPublished: boolean;
  createdAt: string;
  submissionsCount?: number;
}

export default function FormsPage() {
  const t = useTranslations('Forms');
  const locale = useLocale();
  const router = useRouter();
  const [forms, setForms] = useState<FormType[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchForms();
  }, []);

  const fetchForms = async () => {
    try {
      const { data } = await api.get('/forms');
      // For each form, we might want to fetch submission count if not included
      // But for now, let's assume the backend or a separate call handles it
      setForms(data);
    } catch (err) {
      console.error('Failed to fetch forms', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(t('deleteConfirm', { title }))) return;
    
    try {
      await api.delete(`/forms/${id}`);
      setForms(forms.filter(f => f.id !== id));
    } catch (err) {
      console.error('Failed to delete form', err);
    }
  };

  const filteredForms = forms.filter(f => 
    f.title.toLowerCase().includes(search.toLowerCase()) || 
    (f.description && f.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className={`space-y-8 ${locale === 'ar' ? 'text-right' : 'text-left'}`} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-border/50">
        <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
        <button
          onClick={() => router.push('/dashboard/forms/new')}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-2.5 px-8 rounded-xl text-sm shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center gap-2 group"
        >
          <Plus size={18} />
          <span>{t('newForm')}</span>
        </button>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="relative max-w-md mb-8">
          <input
            type="text"
            placeholder={t('searchHint')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full bg-white/5 border border-white/10 rounded-xl py-3 ${locale === 'ar' ? 'pr-12' : 'pl-12'} ${locale === 'ar' ? 'pl-4' : 'pr-4'} focus:outline-none focus:border-primary/50 transition-all font-sans`}
          />
          <Search className={`absolute ${locale === 'ar' ? 'right-4' : 'left-4'} top-3.5 text-muted-foreground`} size={20} />
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-primary" size={40} />
          </div>
        ) : filteredForms.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <ClipboardList className="mx-auto mb-4 opacity-20" size={48} />
            <p className="text-lg">{t('noForms')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-muted-foreground text-sm">
                  <th className="pb-4 font-bold px-4">{t('table.title')}</th>
                  <th className="pb-4 font-bold px-4">{t('table.entries')}</th>
                  <th className="pb-4 font-bold px-4">{t('table.status')}</th>
                  <th className="pb-4 font-bold px-4">{t('table.date')}</th>
                  <th className="pb-4 font-bold px-4 text-left">{t('table.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredForms.map((form, i) => (
                  <motion.tr
                    key={form.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="group hover:bg-white/5 transition-colors"
                  >
                    <td className="py-4 px-4">
                      <div className="font-bold text-foreground">{form.title}</div>
                      <div className="text-xs text-muted-foreground truncate max-w-xs">{form.description}</div>
                    </td>
                    <td className="py-4 px-4 text-sm">
                      <Link 
                        href={`/dashboard/forms/${form.id}/entries`}
                        className="flex items-center gap-2 text-primary hover:underline"
                      >
                        <FileText size={14} />
                        {t('entriesCount', { count: form.submissionsCount || 0 })}
                      </Link>
                    </td>
                    <td className="py-4 px-4">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                        form.isPublished ? "bg-green-500/10 text-green-400 border border-green-500/20" : "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                      )}>
                        {form.isPublished ? t('status.published') : t('status.draft')}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm text-muted-foreground">
                      {new Date(form.createdAt).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2 justify-end">
                        <Link 
                          href={`/dashboard/forms/${form.id}/preview`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg hover:bg-white/10 text-muted-foreground hover:text-foreground transition-all"
                          title={t('actions.preview')}
                        >
                          <Eye size={18} />
                        </Link>
                        <Link 
                          href={`/dashboard/forms/${form.id}/edit`}
                          className="p-2 rounded-lg hover:bg-white/10 text-muted-foreground hover:text-foreground transition-all"
                          title={t('actions.edit')}
                        >
                          <Edit3 size={18} />
                        </Link>
                        <button 
                          onClick={() => handleDelete(form.id, form.title)}
                          className="p-2 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-400 transition-all"
                          title={t('actions.delete')}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// Utility to merge classes (copied from @/lib/utils if available)
function cn(...inputs: (string | boolean | undefined | null)[]) {
  return inputs.filter(Boolean).join(' ');
}
