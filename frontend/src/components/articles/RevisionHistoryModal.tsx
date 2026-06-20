"use client";

import { format } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';
import { X, History, Loader2, RotateCcw, User, Calendar } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect, useCallback } from 'react';

import api from '@/services/api';


interface Revision {
  id: string;
  title: string;
  subtitle?: string;
  content: string;
  excerpt: string;
  author: {
    fullName: string;
  };
  createdAt: string;
}

interface RevisionHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  articleId: string;
  onRestore: (revision: Revision) => void;
}

export default function RevisionHistoryModal({ isOpen, onClose, articleId, onRestore }: RevisionHistoryModalProps) {
  const t = useTranslations('RevisionHistory');
  const locale = useLocale();
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const fetchRevisions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/articles/${articleId}/revisions`);
      setRevisions(res.data);
    } catch (e) {
      console.error('Failed to fetch revisions', e);
    } finally {
      setLoading(false);
    }
  }, [articleId]);

  useEffect(() => {
    if (isOpen && articleId) {
      fetchRevisions();
    }
  }, [isOpen, articleId, fetchRevisions]);

  const handleRestore = async (revision: Revision) => {
    if (!window.confirm(t('restoreConfirm'))) return;
    
    setRestoringId(revision.id);
    try {
      await api.post(`/articles/${articleId}/restore/${revision.id}`);
      onRestore(revision);
      onClose();
    } catch (e) {
      console.error('Failed to restore revision', e);
    } finally {
      setRestoringId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div 
        className="bg-[#0a0f1d] border border-white/10 rounded-3xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl overflow-hidden"
        dir={locale === 'ar' ? 'rtl' : 'ltr'}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400">
              <History size={24} />
            </div>
            <h2 className="text-xl font-bold font-sans">{t('title')}</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-6 min-h-[300px]">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 size={40} className="animate-spin text-primary" />
            </div>
          ) : revisions.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-4">
              <History size={48} className="opacity-20" />
              <p>{t('noRevisions')}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {revisions.map((rev, index) => (
                <div 
                  key={rev.id}
                  className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all flex items-center justify-between group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm font-bold">
                      {index === 0 && (
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full uppercase tracking-wider">
                          {t('currentVersion')}
                        </span>
                      )}
                      <span className="font-sans line-clamp-1 max-w-[300px]">{rev.title}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground font-sans">
                      <div className="flex items-center gap-1">
                        <Calendar size={12} />
                        {format(new Date(rev.createdAt), 'PPp', { locale: locale === 'ar' ? ar : enUS })}
                      </div>
                      <div className="flex items-center gap-1">
                        <User size={12} />
                        {rev.author?.fullName || '---'}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRestore(rev)}
                    disabled={restoringId === rev.id || index === 0}
                    className="flex items-center gap-2 text-xs font-bold py-2 px-4 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-all disabled:opacity-30 disabled:grayscale"
                  >
                    {restoringId === rev.id ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <RotateCcw size={14} />
                    )}
                    <span>{t('restore')}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
