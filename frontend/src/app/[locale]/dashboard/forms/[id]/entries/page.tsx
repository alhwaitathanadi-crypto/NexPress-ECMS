"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Calendar, User, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect } from 'react';

import api from '@/services/api';


interface FormField {
  id: string;
  label: string;
}

interface FormType {
  id: string;
  title: string;
  fields: FormField[];
}

interface EntryType {
  id: string;
  data: Record<string, string | number | boolean | unknown>;
  metadata: {
    ip?: string;
    userAgent?: string;
    referer?: string;
  };
  status: string;
  createdAt: string;
}

export default function FormEntriesPage() {
  const t = useTranslations('Forms');
  const locale = useLocale();
  const params = useParams();
  const id = params.id as string;
  
  const [entries, setEntries] = useState<EntryType[]>([]);
  const [form, setForm] = useState<FormType | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [formRes, entriesRes] = await Promise.all([
          api.get(`/forms/${id}`),
          api.get(`/forms/${id}/submissions`)
        ]);
        setForm(formRes.data);
        setEntries(entriesRes.data);
      } catch (err) {
        console.error('Failed to fetch entries', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const toggleExpand = (entryId: string) => {
    setExpandedId(expandedId === entryId ? null : entryId);
  };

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
        <p className="text-sm text-muted-foreground">{t('entries.title', { name: form?.title || '' })}</p>
      </div>

      <div className="glass-card rounded-3xl overflow-hidden border border-white/10">
        {entries.length === 0 ? (
          <div className="py-24 text-center text-muted-foreground flex flex-col items-center">
            <Calendar className="mb-4 opacity-10" size={64} />
            <p className="text-xl font-medium">{t('entries.noEntries')}</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {entries.map((entry) => (
              <div key={entry.id} className="group transition-all">
                <div 
                  onClick={() => entry.id && toggleExpand(entry.id)}
                  className="p-6 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                      <User size={20} />
                    </div>
                    <div>
                      <div className="font-bold text-foreground">
                        {String(entry.data.name || entry.data.email || `Entry #${entry.id.substring(0, 8)}`)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {entry.createdAt ? new Date(entry.createdAt as string).toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US') : 'N/A'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                     <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        {entry.status}
                     </span>
                     {expandedId === entry.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>
                </div>

                <AnimatePresence>
                  {expandedId === entry.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden bg-[#050914]"
                    >
                      <div className="p-8 space-y-8 border-t border-white/5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          {/* Main Data */}
                          <div className="space-y-6">
                             <h4 className="text-xs font-black uppercase text-primary tracking-widest">{t('entries.table.details')}</h4>
                             <div className="space-y-4">
                                {Object.entries(entry.data).map(([key, value]) => (
                                  <div key={key} className="bg-white/5 p-4 rounded-2xl border border-white/5">
                                    <label className="block text-xs font-bold text-muted-foreground mb-1 capitalize">
                                      {form?.fields?.find((f) => f.id === key)?.label || key}
                                    </label>
                                    <div className="text-foreground font-medium">
                                      {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                    </div>
                                  </div>
                                ))}
                             </div>
                          </div>

                          {/* Metadata */}
                          <div className="space-y-6">
                             <h4 className="text-xs font-black uppercase text-muted-foreground tracking-widest">System Info</h4>
                             <div className="bg-white/2 p-6 rounded-2xl border border-white/5 space-y-4 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground italic">IP Address</span>
                                  <span className="font-mono text-primary/80">{entry.metadata?.ip || 'Unknown'}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground italic">Browser</span>
                                  <span className="text-right max-w-[200px] truncate">{entry.metadata?.userAgent || 'Unknown'}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground italic">Referer</span>
                                  <span className="truncate max-w-[200px]">{entry.metadata?.referer || 'Direct'}</span>
                                </div>
                             </div>
                          </div>
                        </div>

                        <div className="pt-6 border-t border-white/5 flex gap-3">
                           <button className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-xl text-sm font-bold transition-all">
                              <Trash2 size={16} />
                              {t('actions.delete')}
                           </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
