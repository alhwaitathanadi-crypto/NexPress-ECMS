"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { History, X, RotateCcw, Clock, User, Loader2 } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';

import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';

interface Revision {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  createdAt: string;
  author: {
    id: string;
    fullName: string;
    role: string;
  };
}

export default function RevisionsPanel({ 
  articleId, 
  isOpen, 
  onClose,
  onRestoreSuccess
}: { 
  articleId: string; 
  isOpen: boolean; 
  onClose: () => void;
  onRestoreSuccess: () => void;
}) {
  const { user } = useAuth();
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [loading, setLoading] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [selectedRevision, setSelectedRevision] = useState<Revision | null>(null);

  const fetchRevisions = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/articles/${articleId}/revisions`);
      setRevisions(data);
    } catch (err) {
      console.error('Failed to fetch revisions', err);
    } finally {
      setLoading(false);
    }
  }, [articleId]);

  useEffect(() => {
    if (isOpen) {
      fetchRevisions();
    }
  }, [isOpen, fetchRevisions]);

  const handleRestore = async (revisionId: string) => {
    if (!window.confirm('هل أنت متأكد من استعادة هذه النسخة؟ ستحل محل النسخة الحالية للمقال.')) return;
    
    setRestoringId(revisionId);
    try {
      await api.post(`/articles/${articleId}/restore/${revisionId}`);
      onRestoreSuccess();
      onClose();
    } catch (err) {
      console.error('Failed to restore revision', err);
      alert('حدث خطأ أثناء استعادة النسخة.');
    } finally {
      setRestoringId(null);
    }
  };

  const role = user?.role;
  const roleName = typeof role === 'string' ? role : role?.name;
  const canRestore = roleName === 'ADMIN' || roleName === 'CHIEF_EDITOR' || roleName === 'EDITOR';

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm" onClick={onClose}>
        <motion.div 
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="w-full md:w-[600px] bg-[#0f172a] h-full shadow-2xl border-l border-white/10 flex flex-col"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-6 border-b border-white/10 flex items-center justify-between glass-card rounded-none shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                <History size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-l from-white to-white/70">سجل التعديلات</h2>
                <p className="text-xs text-muted-foreground mt-1">تتبع التغييرات السابقة على المقال بشكل زمني</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
              <X size={20} className="text-muted-foreground" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="animate-spin text-primary" size={32} />
              </div>
            ) : revisions.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground border border-dashed border-white/10 rounded-3xl">
                <History className="mx-auto mb-4 opacity-20" size={48} />
                <p>لا يوجد أي تعديلات سابقة لهذا المقال.</p>
              </div>
            ) : (
              <div className="relative border-r border-white/10 pr-6 space-y-8">
                {revisions.map((rev, index) => (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    key={rev.id} 
                    className="relative group"
                  >
                    {/* Timeline Dot */}
                    <div className="absolute -right-[31px] top-1.5 w-3 h-3 rounded-full bg-indigo-500 ring-4 ring-[#0f172a]" />

                    <div className="glass-card p-5 rounded-2xl hover:border-indigo-500/30 transition-all border-l-4 border-l-transparent hover:border-l-indigo-500 cursor-pointer" onClick={() => setSelectedRevision(selectedRevision?.id === rev.id ? null : rev)}>
                      <div className="flex justify-between items-start mb-3">
                        <div className="space-y-1">
                          <span className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
                            <Clock size={12} />
                            {new Date(rev.createdAt).toLocaleString('ar-EG')}
                          </span>
                          <span className="flex items-center gap-1.5 text-sm font-bold text-foreground/90">
                            <User size={14} className="text-indigo-400" />
                            {rev.author?.fullName || 'غير معروف'}
                          </span>
                        </div>
                        
                        {canRestore && (
                          <button
                            onClick={(e) => { e.stopPropagation(); handleRestore(rev.id); }}
                            disabled={restoringId !== null}
                            className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 disabled:opacity-50"
                          >
                            {restoringId === rev.id ? <Loader2 size={12} className="animate-spin" /> : <RotateCcw size={12} />}
                            استعادة
                          </button>
                        )}
                      </div>

                      {/* Preview Toggle */}
                      <AnimatePresence>
                        {selectedRevision?.id === rev.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-4 p-4 rounded-xl bg-black/20 border border-white/5 space-y-3">
                              <div>
                                <h4 className="text-xs font-bold text-muted-foreground mb-1">العنوان:</h4>
                                <p className="text-sm">{rev.title}</p>
                              </div>
                              <div>
                                <h4 className="text-xs font-bold text-muted-foreground mb-1">المحتوى:</h4>
                                <div className="text-sm font-sans whitespace-pre-wrap max-h-[200px] overflow-y-auto custom-scrollbar opacity-80 leading-relaxed pr-2">
                                  {rev.content}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
