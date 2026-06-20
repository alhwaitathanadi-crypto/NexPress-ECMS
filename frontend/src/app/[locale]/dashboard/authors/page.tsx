"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { User, Plus, Edit3, Globe, 
  Facebook, Instagram, Linkedin, Youtube, Video, Trash2, Loader2, X, Check
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect } from 'react';

import ImageUpload from '@/components/articles/ImageUpload';
import { XIcon } from '@/components/ui/XIcon';
import api from '@/services/api';
import { formatDate } from '@/utils/date';

interface Author {
  id: string;
  name: string;
  bio: string | null;
  image: string | null;
  twitter: string | null;
  facebook: string | null;
  instagram: string | null;
  linkedin: string | null;
  tiktok: string | null;
  youtube: string | null;
  website: string | null;
  createdAt: string;
}

export default function AuthorsPage() {
  const t = useTranslations('Authors');
  const locale = useLocale();
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState<Author | null>(null);
  const [formName, setFormName] = useState('');
  const [formBio, setFormBio] = useState('');
  const [formImage, setFormImage] = useState<string | undefined>(undefined);
  const [formTwitter, setFormTwitter] = useState('');
  const [formFacebook, setFormFacebook] = useState('');
  const [formInstagram, setFormInstagram] = useState('');
  const [formLinkedin, setFormLinkedin] = useState('');
  const [formTiktok, setFormTiktok] = useState('');
  const [formYoutube, setFormYoutube] = useState('');
  const [formWebsite, setFormWebsite] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fetchAuthors = async () => {
    try {
      const { data } = await api.get('/authors');
      setAuthors(data);
    } catch (err) {
      console.error('Failed to fetch authors', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    fetchAuthors(); 
  }, []);


  const openCreateModal = () => {
    setEditingAuthor(null);
    setFormName('');
    setFormBio('');
    setFormImage(undefined);
    setFormTwitter('');
    setFormFacebook('');
    setFormInstagram('');
    setFormLinkedin('');
    setFormTiktok('');
    setFormYoutube('');
    setFormWebsite('');
    setShowModal(true);
  };

  const openEditModal = (author: Author) => {
    setEditingAuthor(author);
    setFormName(author.name);
    setFormBio(author.bio || '');
    setFormImage(author.image || undefined);
    setFormTwitter(author.twitter || '');
    setFormFacebook(author.facebook || '');
    setFormInstagram(author.instagram || '');
    setFormLinkedin(author.linkedin || '');
    setFormTiktok(author.tiktok || '');
    setFormYoutube(author.youtube || '');
    setFormWebsite(author.website || '');
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formName.trim()) return;
    setSaving(true);
    try {
      const payload = {
        name: formName,
        bio: formBio || null,
        image: formImage || null,
        twitter: formTwitter || null,
        facebook: formFacebook || null,
        instagram: formInstagram || null,
        linkedin: formLinkedin || null,
        tiktok: formTiktok || null,
        youtube: formYoutube || null,
        website: formWebsite || null,
      };
      
      if (editingAuthor) {
        await api.put(`/authors/${editingAuthor.id}`, payload);
      } else {
        await api.post('/authors', payload);
      }
      setShowModal(false);
      fetchAuthors();
    } catch (err) {
      console.error('Failed to save author', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTrigger = (id: string) => {
    setConfirmDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!confirmDeleteId) return;
    setDeletingId(confirmDeleteId);
    try {
      await api.delete(`/authors/${confirmDeleteId}`);
      setAuthors(prev => prev.filter(a => a.id !== confirmDeleteId));
      setConfirmDeleteId(null);
    } catch (err) {
      console.error('Failed to delete author', err);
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
            className="bg-primary text-primary-foreground font-bold py-3 px-8 rounded-2xl text-sm hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-95 flex items-center gap-2 group"
          >
            <Plus size={20} className="group-hover:rotate-90 transition-transform" />
            {t('addAuthor')}
          </button>
          
          <div className="flex items-center gap-3 text-xs text-muted-foreground font-black uppercase tracking-widest bg-muted/30 px-4 py-2 rounded-xl border border-border/50">
             <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(var(--primary-rgb),0.5)]" />
             {authors.length} {locale === 'ar' ? 'كتاب مسجلين' : 'Registered Authors'}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-primary" size={32} />
        </div>
      ) : authors.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <User className="text-primary" size={28} />
          </div>
          <h3 className="text-xl font-bold mb-2">{t('noAuthors')}</h3>
          <p className="text-muted-foreground text-sm mb-6">{t('noAuthorsSub')}</p>
          <button
            onClick={openCreateModal}
            className="bg-primary text-primary-foreground font-bold py-2.5 px-6 rounded-xl text-sm hover:shadow-lg hover:shadow-primary/20 transition-all font-sans"
          >
            {t('createNew')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {authors.map((author, i) => (
            <motion.div
              key={author.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card rounded-3xl p-6 group hover:border-primary/20 transition-all relative overflow-hidden flex flex-col items-center text-center"
            >
              <Link href={`/dashboard/authors/${author.id}`} className="contents">
                <div className="w-20 h-20 rounded-2xl overflow-hidden mb-4 border border-white/10 group-hover:border-primary/30 transition-all shadow-xl">
                   {author.image ? (
                     <Image src={author.image} alt={author.name} width={80} height={80} className="w-full h-full object-cover" />
                   ) : (
                     <div className="w-full h-full bg-gradient-to-tr from-primary/10 to-primary/20 flex items-center justify-center text-primary font-bold text-2xl uppercase">
                       {author.name.charAt(0)}
                     </div>
                   )}
                </div>

                <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors">{author.name}</h3>
              </Link>
              <p className="text-xs text-muted-foreground line-clamp-2 min-h-[32px] mb-4">
                {author.bio || (locale === 'ar' ? 'لا يوجد نبذة تعريفية' : 'No bio available')}
              </p>
              {(author.twitter || author.facebook || author.instagram || author.linkedin || author.tiktok || author.youtube || author.website) && (
                <div className="flex items-center gap-3 mb-6">
                  {author.twitter && (
                    <a href={author.twitter} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-primary transition-all">
                      <XIcon size={14} />
                    </a>
                  )}
                  {author.facebook && (
                    <a href={author.facebook} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-[#1877F2] transition-all">
                      <Facebook size={14} />
                    </a>
                  )}
                  {author.instagram && (
                    <a href={author.instagram} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-[#E4405F] transition-all">
                      <Instagram size={14} />
                    </a>
                  )}
                  {author.linkedin && (
                    <a href={author.linkedin} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-[#0A66C2] transition-all">
                      <Linkedin size={14} />
                    </a>
                  )}
                  {author.tiktok && (
                    <a href={author.tiktok} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-all">
                      <Video size={14} />
                    </a>
                  )}
                  {author.youtube && (
                    <a href={author.youtube} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-[#FF0000] transition-all">
                      <Youtube size={14} />
                    </a>
                  )}
                  {author.website && (
                    <a href={author.website} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-primary transition-all">
                      <Globe size={14} />
                    </a>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2 mt-auto">
                <button
                  onClick={() => openEditModal(author)}
                  className="p-2 rounded-xl bg-primary/5 hover:bg-primary/10 text-primary transition-all font-bold text-xs flex items-center gap-2 px-4 border border-primary/10"
                >
                  <Edit3 size={14} />
                  {t('edit')}
                </button>
                <button
                  onClick={() => handleDeleteTrigger(author.id)}
                  disabled={deletingId === author.id}
                  className="p-2 rounded-xl bg-red-500/5 hover:bg-red-500/10 text-red-400 transition-all font-bold text-xs flex items-center gap-2 px-4 border border-red-500/10 disabled:opacity-50"
                >
                  {deletingId === author.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  {t('delete')}
                </button>
              </div>

              <div className="mt-4 pt-4 border-t border-white/5 w-full flex justify-center">
                 <span className="text-[10px] text-muted-foreground uppercase tracking-widest">
                    joined {formatDate(author.createdAt)}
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
              className={`w-full max-w-lg glass-card rounded-[2.5rem] p-8 space-y-8 ${locale === 'ar' ? 'text-right' : 'text-left'}`}
            >
              <div className="flex items-center justify-between">
                <button onClick={() => setShowModal(false)} className="p-2 rounded-full hover:bg-white/5 transition-colors border border-white/10 shrink-0">
                  <X size={20} />
                </button>
                <h2 className="text-2xl font-bold flex items-center gap-3">
                   {editingAuthor ? t('modal.editTitle') : t('modal.createTitle')}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1 space-y-4">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest block mb-2">الصورة الشخصية</label>
                  <ImageUpload 
                    value={formImage} 
                    onChange={setFormImage}
                    className="aspect-square rounded-3xl"
                  />
                </div>
                
                <div className="md:col-span-2 space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-muted-foreground uppercase tracking-widest block">{t('modal.nameLabel')}</label>
                    <input
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder={t('modal.namePlaceholder')}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all font-sans text-lg font-bold"
                      autoFocus
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-muted-foreground uppercase tracking-widest block">نبذة تعريفية (Bio)</label>
                    <textarea
                      rows={4}
                      value={formBio}
                      onChange={(e) => setFormBio(e.target.value)}
                      placeholder="اكتب نبذة مختصرة عن الكاتب..."
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all resize-none text-sm leading-relaxed"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-black text-primary uppercase tracking-widest flex items-center gap-2">
                  <Globe size={16} />
                  {t('modal.socialTitle')}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <XIcon className="absolute left-4 top-4 text-muted-foreground" size={18} />
                    <input
                      type="text"
                      value={formTwitter}
                      onChange={(e) => setFormTwitter(e.target.value)}
                      placeholder={t('modal.twitter')}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 focus:outline-none focus:border-primary/50 transition-all font-sans text-sm"
                    />
                  </div>
                  <div className="relative">
                    <Facebook className="absolute left-4 top-4 text-muted-foreground" size={18} />
                    <input
                      type="text"
                      value={formFacebook}
                      onChange={(e) => setFormFacebook(e.target.value)}
                      placeholder={t('modal.facebook')}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 focus:outline-none focus:border-primary/50 transition-all font-sans text-sm"
                    />
                  </div>
                  <div className="relative">
                    <Instagram className="absolute left-4 top-4 text-muted-foreground" size={18} />
                    <input
                      type="text"
                      value={formInstagram}
                      onChange={(e) => setFormInstagram(e.target.value)}
                      placeholder={t('modal.instagram')}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 focus:outline-none focus:border-primary/50 transition-all font-sans text-sm"
                    />
                  </div>
                  <div className="relative">
                    <Facebook className="absolute left-4 top-4 text-muted-foreground" size={18} />
                    <input
                      type="text"
                      value={formFacebook}
                      onChange={(e) => setFormFacebook(e.target.value)}
                      placeholder={t('modal.facebook')}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 focus:outline-none focus:border-primary/50 transition-all font-sans text-sm"
                    />
                  </div>
                  <div className="relative">
                    <Linkedin className="absolute left-4 top-4 text-muted-foreground" size={18} />
                    <input
                      type="text"
                      value={formLinkedin}
                      onChange={(e) => setFormLinkedin(e.target.value)}
                      placeholder={t('modal.linkedin')}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 focus:outline-none focus:border-primary/50 transition-all font-sans text-sm"
                    />
                  </div>
                  <div className="relative">
                    <div className="absolute left-4 top-4 text-muted-foreground font-black text-[10px]">TikTok</div>
                    <input
                      type="text"
                      value={formTiktok}
                      onChange={(e) => setFormTiktok(e.target.value)}
                      placeholder={t('modal.tiktok')}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-14 pr-4 focus:outline-none focus:border-primary/50 transition-all font-sans text-sm"
                    />
                  </div>
                  <div className="relative">
                    <Globe className="absolute left-4 top-4 text-muted-foreground" size={18} />
                    <input
                      type="text"
                      value={formWebsite}
                      onChange={(e) => setFormWebsite(e.target.value)}
                      placeholder={t('modal.website')}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 focus:outline-none focus:border-primary/50 transition-all font-sans text-sm"
                    />
                  </div>
                  <div className="relative md:col-span-2">
                    <div className="absolute left-4 top-4 text-muted-foreground font-black text-[10px]">YouTube</div>
                    <input
                      type="text"
                      value={formYoutube}
                      onChange={(e) => setFormYoutube(e.target.value)}
                      placeholder={t('modal.youtube')}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-16 pr-4 focus:outline-none focus:border-primary/50 transition-all font-sans text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-white/5 hover:bg-white/10 text-foreground font-bold py-4 rounded-2xl transition-all border border-white/10"
                >
                  {locale === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !formName.trim()}
                  className="flex-1 bg-primary text-primary-foreground font-black py-4 rounded-2xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-primary/20 transition-all disabled:opacity-50"
                >
                  {saving ? <Loader2 className="animate-spin" size={20} /> : <Check size={20} />}
                  <span>{editingAuthor ? t('modal.save') : t('modal.create')}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {confirmDeleteId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setConfirmDeleteId(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm glass-card rounded-[2rem] p-8 text-center space-y-6 shadow-2xl border-red-500/20"
            >
              <div className="w-20 h-20 rounded-3xl bg-red-500/10 flex items-center justify-center text-red-500 mx-auto">
                <Trash2 size={40} />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">
                  {t('deleteConfirm', { name: authors.find(a => a.id === confirmDeleteId)?.name || '' })}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {locale === 'ar' ? 'هذا الإجراء لا يمكن التراجع عنه.' : 'This action cannot be undone.'}
                </p>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setConfirmDeleteId(null)}
                  className="flex-1 bg-white/5 hover:bg-white/10 text-foreground font-bold py-3 rounded-2xl transition-all border border-white/10"
                >
                  {t('cancel')}
                </button>
                <button
                  onClick={confirmDelete}
                  disabled={deletingId === confirmDeleteId}
                  className="flex-1 bg-red-500 text-white font-black py-3 rounded-2xl flex items-center justify-center gap-2 hover:bg-red-600 transition-all disabled:opacity-50"
                >
                   {deletingId === confirmDeleteId ? <Loader2 className="animate-spin" size={18} /> : <Check size={18} />}
                   {t('delete')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
