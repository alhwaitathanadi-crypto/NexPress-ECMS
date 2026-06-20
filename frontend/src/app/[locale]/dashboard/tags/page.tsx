"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { Hash, Plus, Edit3, Trash2, Loader2, X, Check } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect } from 'react';

import api from '@/services/api';

interface Tag {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdAt: string;
  articles?: { id: string }[];
}

export default function TagsPage() {
  const t = useTranslations('Tags');
  const locale = useLocale();
  const [error, setError] = useState<string | null>(null);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchTags = async () => {
    try {
      const { data } = await api.get('/tags');
      setTags(data);
    } catch (err) {
      console.error('Failed to fetch tags', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTags(); }, []);

  const openCreateModal = () => {
    setEditingTag(null);
    setFormName('');
    setFormDescription('');
    setShowModal(true);
  };

  const openEditModal = (tag: Tag) => {
    setEditingTag(tag);
    setFormName(tag.name);
    setFormDescription(tag.description || '');
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formName.trim()) return;
    setSaving(true);
    try {
      if (editingTag) {
        await api.patch(`/tags/${editingTag.id}`, {
          name: formName,
          description: formDescription || null,
        });
      } else {
        await api.post('/tags', {
          name: formName,
          description: formDescription || null,
        });
      }
      setShowModal(false);
      fetchTags();
    } catch (err: unknown) {
      console.error('Failed to save tag', err);
      interface APIError { response?: { data?: { message?: string } } }
      const apiError = err as APIError;
      setError(apiError.response?.data?.message || 'Failed to save tag');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(t('deleteConfirm'))) return;
    setDeletingId(id);
    try {
      await api.delete(`/tags/${id}`);
      setTags(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      console.error('Failed to delete tag', err);
    } finally {
      setDeletingId(null);
    }
  };


  return (
    <div className={`space-y-8 ${locale === 'ar' ? 'text-right' : 'text-left'}`} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <div className="sticky top-0 z-[30] bg-background/95 backdrop-blur-md shadow-sm -mx-4 px-4 py-4 rounded-b-2xl transition-all border-b border-border/50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <button
            onClick={openCreateModal}
            className="bg-primary text-primary-foreground font-bold py-3.5 px-10 rounded-2xl text-sm hover:shadow-2xl hover:shadow-primary/40 transition-all active:scale-95 flex items-center gap-3 group"
          >
            <Plus size={22} className="group-hover:rotate-90 transition-transform" />
            <span>{t('addTag')}</span>
          </button>
          
          <div className="flex items-center gap-3 text-xs text-muted-foreground font-black uppercase tracking-widest bg-muted/30 px-5 py-2.5 rounded-2xl border border-border/50">
             <span className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_10px_rgba(var(--primary-rgb),0.6)]" />
             {tags.length} {locale === 'ar' ? 'وسوم مسجلة' : 'Registered Tags'}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-primary" size={32} />
        </div>
      ) : tags.length === 0 ? (
        <div className="bg-card rounded-3xl p-16 text-center border-dashed border-2 border-border shadow-[var(--card-shadow)]">
          <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Hash className="text-primary" size={36} />
          </div>
          <h3 className="text-2xl font-black mb-3">{t('noTags')}</h3>
          <p className="text-muted-foreground text-base mb-8 max-w-sm mx-auto">
            {t('noTagsSub')}
          </p>
          <button
            onClick={openCreateModal}
            className="bg-primary text-primary-foreground font-bold py-3.5 px-8 rounded-2xl text-sm hover:shadow-2xl hover:shadow-primary/40 transition-all active:scale-95"
          >
            {t('createNew')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {tags.map((tag, i) => (
            <motion.div
              key={tag.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card rounded-2xl p-6 group hover:border-primary/30 transition-all relative overflow-hidden flex flex-col shadow-[var(--card-shadow)]"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-xl bg-muted/50 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                  <Hash className="text-muted-foreground group-hover:text-primary transition-colors" size={24} />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openEditModal(tag)}
                    className="p-2 rounded-lg bg-muted/50 hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all"
                    title={t('edit')}
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(tag.id)}
                    disabled={deletingId === tag.id}
                    className="p-2 rounded-lg bg-white/5 hover:bg-red-500/10 text-muted-foreground hover:text-red-400 transition-all disabled:opacity-50"
                    title={t('delete')}
                  >
                    {deletingId === tag.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  </button>
                </div>
              </div>

              <h3 className="font-black text-xl mb-2 group-hover:text-primary transition-colors">{tag.name}</h3>
              {tag.description && (
                <p className="text-sm text-muted-foreground line-clamp-3 mb-6 flex-grow">
                  {tag.description}
                </p>
              )}
              {!tag.description && (
                <div className="flex-grow mb-6"></div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-border/50">
                <div className="flex flex-col">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-black opacity-50">
                    {locale === 'ar' ? 'الاسم اللطيف' : 'Slug'}
                  </span>
                  <span className="text-xs font-bold text-primary">
                    {tag.slug}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-black opacity-50 block">
                    {locale === 'ar' ? 'المقالات' : 'Articles'}
                  </span>
                  <span className="text-sm font-black">
                    {tag.articles?.length || 0}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-lg bg-card rounded-3xl p-8 space-y-8 ${locale === 'ar' ? 'text-right' : 'text-left'} border border-border shadow-2xl overflow-hidden shadow-[var(--card-shadow-hover)]`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Hash className="text-primary" size={20} />
                  </div>
                  <h2 className="text-2xl font-black">
                    {editingTag ? t('modal.editTitle') : t('modal.createTitle')}
                  </h2>
                </div>
                <button onClick={() => { setShowModal(false); setError(null); }} className="p-2 rounded-xl hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                  <X size={24} />
                </button>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-sm font-bold animate-shake">
                  {error}
                </div>
              )}

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest px-1">
                    {t('modal.nameLabel')}
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder={t('modal.namePlaceholder')}
                    className="w-full bg-muted/30 border border-border rounded-2xl py-4 px-5 focus:outline-none focus:border-primary/50 focus:bg-card transition-all font-sans text-lg font-bold text-foreground"
                    autoFocus
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest px-1">
                    {t('modal.descLabel')}
                  </label>
                  <textarea
                    rows={4}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder={t('modal.descPlaceholder')}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all resize-none text-sm font-medium leading-relaxed"
                  />
                </div>
              </div>

              {/* Preview */}
              <div className="p-6 bg-muted/30 rounded-2xl border border-border/50 flex flex-col gap-3">
                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-50">
                  {t('modal.preview')}
                </span>
                <div className="flex items-center gap-2">
                   <div className="bg-primary/20 text-primary px-4 py-1.5 rounded-full text-sm font-black flex items-center gap-1.5 shadow-sm shadow-primary/10">
                    <Hash size={14} />
                    {formName || (locale === 'ar' ? 'اسم الوسم' : 'Tag Name')}
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-muted/50 hover:bg-muted text-foreground font-black py-4 rounded-2xl transition-all border border-border active:scale-95"
                >
                  {t('cancel') || (locale === 'ar' ? 'إلغاء' : 'Cancel')}
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !formName.trim()}
                  className="flex-[2] bg-primary text-primary-foreground font-black py-4 rounded-2xl flex items-center justify-center gap-3 hover:shadow-2xl hover:shadow-primary/40 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                >
                  {saving ? <Loader2 className="animate-spin" size={20} /> : <Check size={20} />}
                  <span>{editingTag ? t('modal.save') : t('modal.create')}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
