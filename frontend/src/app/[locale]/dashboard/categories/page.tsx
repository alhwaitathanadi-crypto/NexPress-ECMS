"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { Tag, Plus, Edit3, Trash2, Loader2, X, Check, Palette } from 'lucide-react';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect } from 'react';

import api from '@/services/api';
import { formatDate } from '@/utils/date';

interface Category {
  id: string;
  name: string;
  slug: string;
  color: string;
  description: string | null;
  createdAt: string;
}

const PRESET_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308',
  '#84cc16', '#22c55e', '#14b8a6', '#06b6d4',
  '#38bdf8', '#3b82f6', '#6366f1', '#8b5cf6',
  '#a855f7', '#d946ef', '#ec4899', '#f43f5e',
];

export default function CategoriesPage() {
  const t = useTranslations('Categories');
  const locale = useLocale();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formName, setFormName] = useState('');
  const [formColor, setFormColor] = useState('#38bdf8');
  const [formDescription, setFormDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/categories');
      setCategories(data);
    } catch (err) {
      console.error('Failed to fetch categories', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormName('');
    setFormColor('#38bdf8');
    setFormDescription('');
    setShowModal(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setFormName(cat.name);
    setFormColor(cat.color);
    setFormDescription(cat.description || '');
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formName.trim()) return;
    setSaving(true);
    try {
      if (editingCategory) {
        await api.patch(`/categories/${editingCategory.id}`, {
          name: formName,
          color: formColor,
          description: formDescription || null,
        });
      } else {
        await api.post('/categories', {
          name: formName,
          color: formColor,
          description: formDescription || null,
        });
      }
      setShowModal(false);
      fetchCategories();
    } catch (err) {
      console.error('Failed to save category', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(t('deleteConfirm'))) return;
    setDeletingId(id);
    try {
      await api.delete(`/categories/${id}`);
      setCategories(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      console.error('Failed to delete category', err);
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
            <span>{t('addCategory')}</span>
          </button>
          
          <div className="flex items-center gap-3 text-xs text-muted-foreground font-black uppercase tracking-widest bg-muted/30 px-5 py-2.5 rounded-2xl border border-border/50">
             <span className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_10px_rgba(var(--primary-rgb),0.6)]" />
             {categories.length} {locale === 'ar' ? 'تصنيفات مسجلة' : 'Registered Categories'}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-primary" size={32} />
        </div>
      ) : categories.length === 0 ? (
        <div className="bg-card rounded-2xl p-12 text-center border border-border/50 shadow-[var(--card-shadow)]">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Tag className="text-primary" size={28} />
          </div>
          <h3 className="text-xl font-bold mb-2">{t('noCategories')}</h3>
          <p className="text-muted-foreground text-sm mb-6">{t('noCategoriesSub')}</p>
          <button
            onClick={openCreateModal}
            className="bg-primary text-primary-foreground font-bold py-2.5 px-6 rounded-xl text-sm hover:shadow-lg hover:shadow-primary/20 transition-all"
          >
            {t('createNew')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card rounded-2xl p-5 group hover:border-border transition-all relative overflow-hidden shadow-[var(--card-shadow)]"
            >
              <div
                className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
                style={{ backgroundColor: cat.color }}
              />
              <div className="flex items-start justify-between">
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openEditModal(cat)}
                    className="p-2 rounded-lg bg-muted/50 hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all"
                    title={t('edit')}
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(cat.id)}
                    disabled={deletingId === cat.id}
                    className="p-2 rounded-lg bg-muted/50 hover:bg-red-500/10 text-muted-foreground hover:text-red-400 transition-all disabled:opacity-50"
                    title={t('delete')}
                  >
                    {deletingId === cat.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  </button>
                </div>
                <Link 
                  href={`/${locale}/dashboard/articles?categoryId=${cat.id}`}
                  className="flex items-center gap-3 group/link hover:text-primary transition-colors hover:bg-primary/5 p-2 -m-2 rounded-xl"
                >
                  <div className="text-right">
                    <h3 className="font-bold text-lg group-hover/link:text-primary transition-colors">{cat.name.replace(/\s\d{10,}$/, '')}</h3>
                    {cat.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{cat.description}</p>
                    )}
                  </div>
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover/link:scale-110 shadow-lg shadow-black/5"
                    style={{ backgroundColor: `${cat.color}20` }}
                  >
                    <Tag size={18} style={{ color: cat.color }} />
                  </div>
                </Link>
              </div>
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-border/50">
                <span className="text-[10px] text-muted-foreground">
                  {formatDate(cat.createdAt)}
                </span>
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                >
                  {cat.slug}
                </span>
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-md bg-card rounded-2xl p-6 space-y-6 ${locale === 'ar' ? 'text-right' : 'text-left'} border border-border shadow-2xl overflow-hidden`}
            >
              <div className={`flex items-center justify-between ${locale === 'ar' ? 'flex-row' : 'flex-row-reverse'}`}>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-muted transition-colors">
                  <X size={18} />
                </button>
                <h2 className="text-xl font-bold">
                  {editingCategory ? t('modal.editTitle') : t('modal.createTitle')}
                </h2>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className={`text-sm font-bold ${locale === 'ar' ? 'pr-1' : 'pl-1'}`}>{t('modal.nameLabel')}</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder={t('modal.namePlaceholder')}
                    className="w-full bg-muted/30 border border-border rounded-xl py-3 px-4 focus:outline-none focus:border-primary/50 focus:bg-card transition-all font-sans text-foreground"
                    autoFocus
                  />
                </div>

                <div className="space-y-1">
                  <label className={`text-sm font-bold ${locale === 'ar' ? 'pr-1' : 'pl-1'} flex items-center gap-2 ${locale === 'ar' ? 'justify-end' : 'justify-start'}`}>
                    {locale === 'en' && <Palette size={14} />}
                    {t('modal.colorLabel')}
                    {locale === 'ar' && <Palette size={14} />}
                  </label>
                  <div className="grid grid-cols-8 gap-2">
                    {PRESET_COLORS.map(color => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setFormColor(color)}
                        className="w-8 h-8 rounded-lg transition-all hover:scale-110 flex items-center justify-center border-2"
                        style={{
                          backgroundColor: color,
                          borderColor: formColor === color ? 'white' : 'transparent',
                        }}
                      >
                        {formColor === color && <Check size={14} className="text-white drop-shadow-md" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className={`text-sm font-bold ${locale === 'ar' ? 'pr-1' : 'pl-1'}`}>{t('modal.descLabel')}</label>
                  <textarea
                    rows={2}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder={t('modal.descPlaceholder')}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all resize-none text-sm"
                  />
                </div>
              </div>

              {/* Preview */}
              <div className={`p-4 bg-muted/30 rounded-xl flex items-center ${locale === 'ar' ? 'justify-end' : 'justify-start'} gap-2 border border-border/50`}>
                {locale === 'en' && <span className="text-xs text-muted-foreground">{t('modal.preview')}</span>}
                <span
                  className="text-xs font-bold px-3 py-1 rounded-full"
                  style={{ backgroundColor: `${formColor}20`, color: formColor }}
                >
                  {formName || (locale === 'ar' ? 'اسم التصنيف' : 'Category Name')}
                </span>
                {locale === 'ar' && <span className="text-xs text-muted-foreground">{t('modal.preview')}</span>}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-muted/50 hover:bg-muted text-foreground font-bold py-3 rounded-xl transition-all border border-border"
                >
                  {t('cancel') || (locale === 'ar' ? 'إلغاء' : 'Cancel')}
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !formName.trim()}
                  className="flex-1 bg-primary text-primary-foreground font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-primary/20 transition-all disabled:opacity-50"
                >
                  {saving ? <Loader2 className="animate-spin" size={18} /> : <Check size={18} />}
                  <span>{editingCategory ? t('modal.save') : t('modal.create')}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
