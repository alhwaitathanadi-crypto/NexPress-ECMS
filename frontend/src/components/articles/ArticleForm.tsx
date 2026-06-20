import { motion, AnimatePresence } from 'framer-motion';
import { Save, X, Loader2, ImageIcon, Search, Tag, Hash, Activity, Star, Scissors, Globe, Link as LinkIcon, Clock, Calendar, MessageSquare, Wand2 } from 'lucide-react';
import { History, Eye, FileText } from 'lucide-react';
import { Facebook, Instagram, Linkedin } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import { useDebouncedCallback } from 'use-debounce';
import { z } from 'zod';

import { XIcon } from '@/components/ui/XIcon';
import { useAutoSave } from '@/hooks/useAutoSave';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { ArticleSchema, type ArticleDraft } from '@/lib/validation';
import api from '@/services/api';
import { ArticleStatus } from '@/services/workflow.service';



import TrendingNow from '../dashboard/widgets/TrendingNowWidget';
import ImageEditor from '../media/ImageEditor';

import ArticlePreview from './ArticlePreview';
import EditorialSidebar from './EditorialSidebar';
import ImageUpload from './ImageUpload';
import LinkSuggestions from './LinkSuggestions';
import RevisionHistoryModal from './RevisionHistoryModal';
import { SEOIntelligence } from './SEOIntelligence';
import SocialPreview from './SocialPreview';
import TipTapEditor from './TipTapEditor';
import Widget from './Widget';

const ArticleFormSchema = ArticleSchema;
type ArticleFormData = z.infer<typeof ArticleFormSchema>;


interface ArticleData {
  id?: string;
  title: string;
  subtitle?: string;
  content: string;
  excerpt?: string;
  featuredImage?: string;
  categoryId?: string;
  authorRefId?: string;
  authorRef?: { id: string; name: string; image?: string };
  tagIds?: string[];
  tags?: { id: string; name: string }[];
  status?: string;
  scheduledFor?: string;
  postToSocial?: boolean;
  metaTags?: {
    focusKeyword?: string;
    description?: string;
    tags?: string[];
  };
  isPremium?: boolean;
}

interface ArticleFormProps {
  initialData?: ArticleData;
  isEdit?: boolean;
}

export default function ArticleForm({ initialData, isEdit }: ArticleFormProps) {
  const t = useTranslations('ArticleForm');
  const locale = useLocale();
  const searchParams = useSearchParams();
  const [currentId, setCurrentId] = useState<string | undefined>(initialData?.id);
  
  const [formData, setFormData] = useState<ArticleFormData>(() => {
    const initial: ArticleFormData = {
      title: initialData?.title || searchParams.get('title') || '',
      subtitle: initialData?.subtitle || '',
      content: initialData?.content || '',
      excerpt: initialData?.excerpt || '',
      featuredImage: initialData?.featuredImage || '',
      categoryId: initialData?.categoryId || '',
      authorRefId: initialData?.authorRefId || '',
      tagIds: initialData?.tags?.map(t => t.id) || initialData?.tagIds || [],
      scheduledFor: initialData?.scheduledFor ? new Date(initialData.scheduledFor).toISOString().slice(0, 16) : '',
      status: (initialData?.status as any) || 'DRAFT',
      postToSocial: initialData?.postToSocial || false,
      isPremium: initialData?.isPremium || false,
      metaTags: {
        focusKeyword: initialData?.metaTags?.focusKeyword || searchParams.get('title') || '',
        description: initialData?.metaTags?.description || '',
        tags: initialData?.metaTags?.tags || (searchParams.get('tag') ? [searchParams.get('tag')!] : []),
      }
    };
    return initial;
  });

  // Auto-save & Local Resiliency (Generic Hook)
  const { 
    getDraft, 
    clearDraft, 
    status: autoSaveStatus, 
    lastSaved: autoSaveTime, 
    hasDraft 
  } = useAutoSave<ArticleFormData>({
    key: currentId || 'new',
    data: formData,
    schema: ArticleFormSchema,
    debounceMs: 5000, // Slightly longer for complex articles
  });

  const [categories, setCategories] = useState<{id: string; name: string; color: string; parentId?: string}[]>([]);
  const [globalTags, setGlobalTags] = useState<{id: string; name: string}[]>([]);
  const [authors, setAuthors] = useState<{id: string; name: string; image?: string}[]>([]);
  
  const [showAddAuthor, setShowAddAuthor] = useState(false);
  const [newAuthorName, setNewAuthorName] = useState('');
  const [hasChanges, setHasChanges] = useState(false);
  const [draftDetected, setDraftDetected] = useState<ArticleDraft | null>(null);
  const [loading, setLoading] = useState(false);
  // Check for existing drafts on mount (only for NEW articles or if specifically requested)
  useEffect(() => {
    if (!isEdit && hasDraft) {
      const draft = getDraft();
      // Only prompt if draft is different from current title (basic check)
      if (draft && draft.data.title !== formData.title) {
        setDraftDetected(draft as ArticleDraft); 
      }
    }
  }, [getDraft, isEdit, hasDraft, formData.title]); 

  const handleRestoreDraft = () => {
    if (draftDetected) {
      setFormData(draftDetected.data);
      setDraftDetected(null);
      // We don't have showToast here yet, I'll check if project uses it
    }
  };

  // Helper to update form fields
  const updateField = useCallback((field: keyof ArticleFormData, value: string | number | boolean | string[] | null) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  }, []);

  const updateMetaField = useCallback((field: keyof NonNullable<ArticleFormData['metaTags']>, value: string | string[]) => {
    setFormData(prev => ({ 
      ...prev, 
      metaTags: { 
        ...(prev.metaTags || { tags: [] }), 
        [field]: value 
      } 
    }));
    setHasChanges(true);
  }, []);

  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data)).catch(() => {});
    api.get('/tags').then(res => setGlobalTags(res.data)).catch(() => {});
    api.get('/authors').then(res => setAuthors(res.data)).catch(() => {});
  }, []);

  // Beforeunload warning
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasChanges]);


  // Server Auto-save logic (Debounced)
  const saveToServerDebounced = useDebouncedCallback(async (data: ArticleFormData) => {
    if (!data.title?.trim() && !data.content?.trim()) return;
    try {
      const payload = { 
        ...data,
        categoryId: data.categoryId || null,
        authorRefId: data.authorRefId || null,
        status: 'DRAFT', // Always save as draft during auto-save
        scheduledFor: data.scheduledFor && data.scheduledFor.trim() !== '' 
          ? new Date(data.scheduledFor).toISOString() 
          : null,
      };

      if (currentId) {
        await api.patch(`/articles/${currentId}`, payload);
      } else {
        const res = await api.post('/articles', payload);
        const newId = res.data.id;
        setCurrentId(newId);
        const newPath = `/${locale}/dashboard/articles/${newId}/edit`;
        window.history.replaceState({ ...window.history.state, as: newPath, url: newPath }, '', newPath);
      }
      setHasChanges(false);
    } finally {
      // Logic for status update if needed
    }
  }, 10000); // Save to server every 10 seconds of inactivity

  useEffect(() => {
    saveToServerDebounced(formData);
  }, [formData, saveToServerDebounced]);
  
  const [showRevisionHistory, setShowRevisionHistory] = useState(false);
  const [showArticlePreview, setShowArticlePreview] = useState(false);
  const [showSocialPreview, setShowSocialPreview] = useState(false);
  const [showImageEditor, setShowImageEditor] = useState(false);
  const [showEditorialSidebar, setShowEditorialSidebar] = useState(false);
  const router = useRouter();
  const isRtl = locale === 'ar';

  // Handle Hotkeys
  useKeyboardShortcuts({
    onSave: () => {
      // Trigger the existing handleSubmit form event
      const formElement = document.querySelector('form');
      if (formElement) formElement.requestSubmit();
    },
    onSearch: () => {
      window.dispatchEvent(new CustomEvent('focus-universal-search'));
    }
  });

  const [seoScoreData, setSeoScoreData] = useState<any>({
    total: 0,
    keywordDensity: 0,
    titleOptimization: 0,
    metaDescription: 0,
    headingsStructure: 0,
    internalLinks: 0,
    imageOptimization: 0,
    readability: 0,
  });
  const [isDeepAnalyzing, setIsDeepAnalyzing] = useState(false);
  const [deepAnalysisResult, setDeepAnalysisResult] = useState<any>(null);

  // Real-time API SEO Score (Debounced)
  const fetchApiSeoScore = useDebouncedCallback(async (data: ArticleFormData) => {
    if (!data.title && !data.content) return;
    const content = data.content || '';
    try {
      const res = await api.post('/articles/seo/score', {
        title: data.title,
        content: content,
        focusKeyword: data.metaTags?.focusKeyword || '',
        description: data.metaTags?.description || '',
        headings: (content.match(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/gi) || []).map(h => h.replace(/<[^>]*>/g, '')),
        linksCount: (content.match(/<a\s+(?:[^>]*?\s+)?href=(["'])(.*?)\1/gi) || []).length,
        imagesCount: (content.match(/<img/g) || []).length,
        imagesWithAltCount: (content.match(/<img[^>]+alt=["'][^"']+["']/g) || []).length,
      });
      setSeoScoreData(res.data);
    } catch (err) {
      console.error('API SEO Score failed', err);
    }
  }, 3000);

  const handleRunDeepAnalysis = async () => {
    setIsDeepAnalyzing(true);
    try {
      const res = await api.post('/articles/seo/analyze', {
        title: formData.title,
        content: formData.content,
        focusKeyword: formData.metaTags?.focusKeyword || '',
      });
      setDeepAnalysisResult(res.data);
      toast.success(isRtl ? 'تم الانتهاء من التحليل العميق بنجاح' : 'Deep analysis completed successfully');
    } catch (err) {
      toast.error(isRtl ? 'فشل التحليل العميق' : 'Deep analysis failed');
    } finally {
      setIsDeepAnalyzing(false);
    }
  };

  useEffect(() => {
    fetchApiSeoScore(formData);
  }, [formData.content, formData.title, formData.metaTags?.focusKeyword, fetchApiSeoScore]);

  const readTime = useMemo(() => {
    const wordCount = (formData.content ?? '').replace(/<[^>]*>/g, '').trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(wordCount / 200));
  }, [formData.content]);


  const handleCreateAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAuthorName.trim()) return;
    try {
      const res = await api.post('/authors', { name: newAuthorName });
      setAuthors(prev => [...prev, res.data]);
      updateField('authorRefId', res.data.id);
      setNewAuthorName('');
      setShowAddAuthor(false);
    } catch (err) {
      console.error('Failed to create author', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const validated = ArticleFormSchema.parse(formData);
      const payload = { 
        ...validated,
        categoryId: validated.categoryId || null,
        authorRefId: validated.authorRefId || null,
        scheduledFor: validated.scheduledFor && validated.scheduledFor.trim() !== ''
          ? new Date(validated.scheduledFor).toISOString() 
          : null,
      };
      
      if (currentId) {
        await api.patch(`/articles/${currentId}`, payload);
      } else {
        await api.post('/articles', payload);
      }
      
      // Clear local draft on successful submit
      clearDraft();
      setHasChanges(false);
      router.push('/dashboard/articles');
    } catch (err) {
      if (err instanceof z.ZodError) {
        // Handle error display
      } else {
        // Handle generic error
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (hasChanges && !autoSaveTime) {
      if (!window.confirm('لديك تغييرات غير محفوظة، هل أنت متأكد من الخروج؟')) return;
    }
    
    // Check if we can close the window (if it was opened via window.open)
    if (window.opener || window.history.length === 1) {
      window.close();
    } else {
      router.push(`/${locale}/dashboard/articles`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`space-y-6 pb-20 max-w-7xl mx-auto ${locale === 'ar' ? 'text-right' : 'text-left'}`} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      {/* Draft Detected Alert */}
      <AnimatePresence>
        {draftDetected && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mb-6 bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-center justify-between overflow-hidden"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500/20 rounded-xl text-amber-500">
                <History size={20} />
              </div>
              <div className="text-right">
                <p className="text-sm font-black text-amber-500">توجد مسودة غير محفوظة</p>
                <p className="text-[11px] text-muted-foreground">تم الحفظ تلقائياً في {new Date(draftDetected.savedAt).toLocaleTimeString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                type="button"
                onClick={() => setDraftDetected(null)}
                className="px-3 py-1.5 text-[11px] font-bold text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-all"
              >
                تجاهل
              </button>
              <button 
                type="button"
                onClick={handleRestoreDraft}
                className="px-4 py-1.5 text-xs font-black bg-amber-500 text-white rounded-xl shadow-lg shadow-amber-500/20 hover:bg-amber-600 transition-all active:scale-95"
              >
                استعادة المسودة
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Focused Header */}
      <div className="sticky top-0 z-40 -mx-8 px-8 py-4 mb-8 glass-bottom flex items-center justify-between animate-in fade-in slide-in-from-top-4 duration-500 shadow-sm">
        <div className="flex items-center gap-4">
          <button 
            type="button" 
            onClick={handleClose} 
            className="p-2 hover:bg-muted rounded-xl transition-all text-muted-foreground hover:text-foreground border border-transparent hover:border-border"
            title="إغلاق والعودة"
          >
            <X size={20} />
          </button>
          
          <button 
            type="button" 
            onClick={() => setShowEditorialSidebar(!showEditorialSidebar)} 
            className={`p-2 rounded-xl transition-all border ${showEditorialSidebar ? 'bg-primary/10 border-primary/20 text-primary' : 'hover:bg-muted text-muted-foreground hover:text-foreground border-transparent hover:border-border'}`}
            title="الإشراف والتعليقات"
          >
            <MessageSquare size={20} />
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center gap-2">
            {autoSaveStatus === 'saving' ? (
              <div className="flex items-center gap-2 text-sky-500 bg-sky-500/10 px-3 py-1.5 rounded-full border border-sky-500/20 text-[10px] font-bold animate-pulse">
                <Loader2 size={10} className="animate-spin" />
                <span>جاري الحفظ تلقائياً...</span>
              </div>
            ) : autoSaveTime && (
              <div className="text-[10px] font-bold text-muted-foreground flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                تم الحفظ {autoSaveTime.toLocaleTimeString('ar-EG')}
              </div>
            )}
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="bg-primary text-primary-foreground font-black px-6 py-2.5 rounded-xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-primary/20 transition-all disabled:opacity-50 text-[11px] arabic-kerning shadow-xl"
          >
            {loading ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
            <span>{isEdit ? 'حفظ التعديلات' : 'نشر المقال'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Main Content Area */}
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-card p-8 rounded-3xl space-y-6 border border-border shadow-sm">
            <div className="space-y-4">
              <textarea
                required
                rows={1}
                value={formData.title}
                onChange={(e) => {
                  updateField('title', e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = e.target.scrollHeight + 'px';
                }}
                placeholder={t('titlePlaceholder') || '(ادخل عنوانا جذابا للمقال)'}
                className="w-full bg-transparent border-none rounded-none py-4 px-0 focus:ring-0 focus:outline-none transition-all text-2xl md:text-3xl lg:text-4xl font-bold font-sans text-foreground placeholder:text-muted-foreground/20 leading-tight antialiased resize-none overflow-hidden arabic-kerning"
                style={{ textRendering: 'optimizeLegibility' }}
              />
              
              <textarea
                rows={1}
                value={formData.subtitle}
                onChange={(e) => {
                  updateField('subtitle', e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = e.target.scrollHeight + 'px';
                }}
                placeholder={t('subtitlePlaceholder') || 'أضف عنواناً فرعياً للمقال...'}
                className="w-full bg-transparent border-none rounded-none py-2 px-0 focus:ring-0 focus:outline-none transition-all text-xl md:text-2xl font-medium font-sans text-muted-foreground placeholder:text-muted-foreground/30 resize-none overflow-hidden arabic-kerning"
              />
            </div>

            <div className="space-y-4">
              <TipTapEditor 
                content={formData.content || ''} 
                onChange={(val) => updateField('content', val)} 
                placeholder="اكتب محتوى المقال هنا..."
              />
            </div>
          </div>
          
          <div className="flex items-center justify-between px-6 py-4 bg-muted/30 rounded-2xl border border-border text-[10px] font-bold text-muted-foreground shadow-sm overflow-hidden">
            <div className="flex items-center gap-2 min-w-[120px]">
              {autoSaveStatus === 'saving' ? (
                <span className="flex items-center gap-2 text-sky-500 bg-sky-500/10 px-3 py-1 rounded-full border border-sky-500/20">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  جارِ الحفظ...
                </span>
              ) : autoSaveTime ? (
                <span className="bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-full border border-emerald-500/20">آخر حفظ: {autoSaveTime.toLocaleTimeString('ar-EG')}</span>
              ) : (
                <span className="opacity-50 italic">بانتظار التغييرات...</span>
              )}
            </div>

            <div className="flex items-center gap-6">
              <span className="flex items-center gap-2 bg-muted/50 px-3 py-1 rounded-full border border-border">
                <FileText size={12} className="text-primary" /> 
                عدد الكلمات: {(formData.content ?? '').replace(/<[^>]*>/g, '').trim().split(/\s+/).filter(Boolean).length}
              </span>
              <span className="flex items-center gap-2 bg-muted/50 px-3 py-1 rounded-full border border-border">
                <ImageIcon size={12} className="text-primary" /> 
                عدد الصور: {((formData.content ?? '').match(/<img/g) || []).length}
              </span>
              <span className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full border border-primary/20">
                <Clock size={12} /> 
                وقت القراءة: {readTime} {isRtl ? 'دقائق' : 'mins'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Widget title="التصنيفات" icon={<Tag size={16} />}>
              <select
                value={formData.categoryId || ''}
                onChange={(e) => updateField('categoryId', e.target.value)}
                className="w-full bg-muted border border-border rounded-xl p-3 text-sm font-bold focus:border-primary/50 transition-all appearance-none cursor-pointer font-sans text-foreground"
              >
                <option value="">بدون تصنيف</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id} className="bg-card text-foreground">
                    {cat.parentId ? '— ' : ''}{cat.name}
                  </option>
                ))}
              </select>
            </Widget>

            <Widget title="الوسوم" icon={<Hash size={16} />}>
              <div className="bg-muted border border-border rounded-xl p-3 min-h-[46px] flex gap-1.5 flex-wrap">
                {globalTags.map(t => {
                  const isSelected = formData.tagIds.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => updateField('tagIds', 
                        isSelected ? formData.tagIds.filter(id => id !== t.id) : [...formData.tagIds, t.id]
                      )}
                      className={`text-[11px] px-3 py-1.5 rounded-lg font-bold transition-all border ${
                        isSelected 
                          ? 'bg-primary/20 border-primary/40 text-primary' 
                          : 'bg-muted/50 border-transparent text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                      }`}
                    >
                      #{t.name}
                    </button>
                  );
                })}
              </div>
            </Widget>
          </div>

          <Widget title="ملخص المقال" icon={<Scissors size={16} />}>
            <textarea
              rows={4}
              value={formData.excerpt}
              onChange={(e) => updateField('excerpt', e.target.value)}
              placeholder="اكتب ملخصاً قصيراً للمقال هنا..."
              className="w-full bg-muted border border-border rounded-2xl py-4 px-5 focus:outline-none focus:border-primary/50 focus:bg-muted/50 transition-all font-sans text-sm resize-none leading-relaxed text-foreground"
            />
          </Widget>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Widget title="رائج الآن" icon={<Activity size={16} />} defaultOpen={true}>
              <div className="p-0 overflow-hidden rounded-xl">
                <TrendingNow />
              </div>
            </Widget>
            <Widget title="اقتراحات داخلية" icon={<LinkIcon size={16} />} defaultOpen={true}>
              <div className="p-2">
                <LinkSuggestions 
                  categoryId={formData.categoryId || undefined} 
                  tags={formData.metaTags?.tags?.join(', ') || ''} 
                  content={formData.content}
                />
              </div>
            </Widget>
          </div>
        </div>

        {/* Sidebar Widgets Area */}
        <div className="lg:col-span-4 space-y-8">
          {/* 1. Featured Image Widget */}
          <div className="bg-card border border-border/50 shadow-sm overflow-hidden p-6 rounded-[2rem] hover:shadow-md transition-shadow">
            <Widget 
              title={t('featuredImage')} 
              icon={<ImageIcon size={20} />}
            >
              <div className="mt-4">
                <ImageUpload 
                  value={formData.featuredImage || ''} 
                  onChange={(val) => updateField('featuredImage', val)}
                  className="bg-muted/30 rounded-2xl" 
                />
              </div>
            </Widget>
            {formData.featuredImage && (
                <button
                  type="button"
                  onClick={() => setShowImageEditor(true)}
                  className="w-full py-2 bg-primary/10 hover:bg-primary/20 text-primary text-[10px] font-bold rounded-xl border border-primary/20 transition-all flex items-center justify-center gap-2 mt-4"
                >
                  <Scissors size={14} />
                  تعديل أبعاد الصورة
                </button>
              )}
          </div>

          {/* 1.5. Author Widget */}
          <Widget title="الكاتب" icon={<FileText size={16} />}>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <select 
                  value={formData.authorRefId || ''}
                  onChange={(e) => updateField('authorRefId', e.target.value)}
                  className="w-full bg-muted border border-border rounded-xl p-2.5 text-xs font-bold outline-none focus:border-primary/50 transition-all font-sans text-foreground"
                >
                  <option value="">اختر الكاتب...</option>
                  {authors.map(author => (
                    <option key={author.id} value={author.id} className="bg-card text-foreground">
                      {author.name}
                    </option>
                  ))}
                </select>
              </div>
              
              {!showAddAuthor ? (
                <button
                  type="button"
                  onClick={() => setShowAddAuthor(true)}
                  className="w-full py-2 bg-muted/50 hover:bg-muted text-muted-foreground text-[10px] font-bold rounded-xl border border-border transition-all flex items-center justify-center gap-2"
                >
                  + إضافة كاتب جديد
                </button>
              ) : (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                  <input 
                    type="text"
                    value={newAuthorName}
                    onChange={(e) => setNewAuthorName(e.target.value)}
                    placeholder="اسم الكاتب الجديد..."
                    className="w-full bg-muted border border-border rounded-xl p-2 text-xs font-bold outline-none focus:border-primary/50 transition-all font-sans text-foreground"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleCreateAuthor}
                      className="flex-1 py-2 bg-primary text-primary-foreground text-[10px] font-bold rounded-xl transition-all"
                    >
                      حفظ
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddAuthor(false)}
                      className="flex-1 py-2 bg-muted text-muted-foreground text-[10px] font-bold rounded-xl border border-border transition-all"
                    >
                      إلغاء
                    </button>
                  </div>
                </div>
              )}
            </div>
          </Widget>

          {/* 2. Publishing Widget */}
          <Widget title="نشر" icon={<Globe size={16} />}>
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-muted-foreground arabic-kerning">حالة المقال</label>
                  <select 
                    value={formData.status}
                    onChange={(e) => updateField('status', e.target.value)}
                    className="w-full bg-muted border border-border rounded-xl p-2.5 text-xs font-bold outline-none focus:border-primary/50 transition-all font-sans text-foreground"
                  >
                    <option value="DRAFT" className="bg-card text-foreground">مسودة</option>
                    <option value="PUBLISHED" className="bg-card text-foreground">منشور</option>
                    <option value="PENDING_REVIEW" className="bg-card text-foreground">في انتظار المراجعة</option>
                  </select>
                </div>

                <div className="space-y-1.5 group/schedule">
                  <label className="text-[10px] font-black text-muted-foreground group-hover/schedule:text-primary transition-colors flex items-center gap-2 arabic-kerning">
                    <Clock size={10} />
                    جدولة النشر
                  </label>
                  <div className="relative group/input">
                    <input
                      type="datetime-local"
                      value={formData.scheduledFor || ''}
                      onChange={(e) => updateField('scheduledFor', e.target.value)}
                      className="w-full bg-muted border border-border rounded-xl p-2.5 text-xs font-bold outline-none focus:border-primary/50 transition-all font-sans cursor-pointer relative z-10 text-foreground"
                    />
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-primary group-hover/input:text-primary transition-colors">
                      <Calendar size={14} />
                    </div>
                  </div>
                </div>

                <div className="pt-2 space-y-4">
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className="relative">
                        <input 
                          type="checkbox" 
                          className="sr-only peer"
                          checked={formData.postToSocial}
                          onChange={(e) => updateField('postToSocial', e.target.checked)}
                        />
                        <div className="w-8 h-4 bg-muted border border-border rounded-full peer peer-checked:bg-primary transition-all after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-card after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:after:translate-x-4"></div>
                      </div>
                      <span className="text-[11px] font-bold group-hover:text-primary transition-colors">نشر تلقائي على منصات التواصل</span>
                    </label>

                    {formData.postToSocial && (
                      <div className="grid grid-cols-4 gap-2 pl-2 animate-in fade-in slide-in-from-top-2 duration-300">
                        {[
                          { id: 'facebook', icon: Facebook, color: '#1877F2' },
                          { id: 'x', icon: XIcon, color: '#000000' },
                          { id: 'instagram', icon: Instagram, color: '#E4405F' },
                          { id: 'linkedin', icon: Linkedin, color: '#0A66C2' }
                        ].map(plat => (
                          <button 
                            key={plat.id}
                            type="button" 
                            className={`p-2.5 rounded-xl transition-all flex items-center justify-center border shadow-sm bg-muted border-transparent text-muted-foreground hover:bg-muted/50 hover:border-border`}
                            style={{ color: plat.color }}
                          >
                            <plat.icon size={16} />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        className="sr-only peer"
                        checked={formData.isPremium}
                        onChange={(e) => updateField('isPremium', e.target.checked)}
                      />
                      <div className="w-8 h-4 bg-muted border border-border rounded-full peer peer-checked:bg-amber-400 transition-all after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-card after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:after:translate-x-4"></div>
                    </div>
                    <span className="text-[11px] font-bold group-hover:text-amber-400 transition-colors flex items-center gap-1.5">
                      <Star size={12} className={formData.isPremium ? 'text-amber-400' : 'text-slate-500'} fill={formData.isPremium ? 'currentColor' : 'none'} />
                      محتوى مميز (Premium)
                    </span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setShowArticlePreview(true)}
                  className="bg-muted/50 hover:bg-muted text-[10px] font-bold py-2 rounded-xl border border-border transition-all flex items-center justify-center gap-2 text-foreground"
                >
                  <Eye size={12} />
                  معاينة سريعة
                </button>
                <button
                  type="button"
                  onClick={() => window.open(`/${locale}/articles/preview/${currentId}`, '_blank')}
                  disabled={!currentId}
                  className="bg-primary/10 hover:bg-primary/20 text-primary text-[10px] font-bold py-2 rounded-xl border border-primary/20 transition-all flex items-center justify-center gap-2"
                >
                  <Eye size={12} className="animate-pulse text-amber-500" />
                  معاينة مباشرة (Live)
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-primary-foreground font-black py-3.5 rounded-2xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-primary/20 transition-all disabled:opacity-50 text-xs arabic-kerning"
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : (formData.status === 'PUBLISHED' ? <Globe size={18} /> : <Save size={18} />)}
                <span>
                  {formData.scheduledFor 
                    ? 'حفظ وجدولة' 
                    : (isEdit 
                        ? (formData.status === 'PUBLISHED' ? 'حفظ التغييرات ونشرها' : 'حفظ التعديلات') 
                        : (formData.status === 'PUBLISHED' ? 'نشر المقال الآن' : 'حفظ كمسودة'))}
                </span>
              </button>
            </div>
          </Widget>

          {/* 7. SEO Optimization Widget */}
          <Widget title="تحسين محركات البحث (SEO)" icon={<Search size={16} />} defaultOpen={true}>
            <div className="space-y-8">
              <SEOIntelligence 
                score={seoScoreData} 
                isLoading={isDeepAnalyzing}
                onRunDeepAnalysis={handleRunDeepAnalysis}
                deepAnalysisResult={deepAnalysisResult}
              />

              <div className="space-y-4 pt-6 border-t border-border">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-muted-foreground arabic-kerning">الكلمة المفتاحية</label>
                  <input
                    type="text"
                    value={formData.metaTags?.focusKeyword || ''}
                    onChange={(e) => updateMetaField('focusKeyword', e.target.value)}
                    placeholder="الكلمة المستهدفة..."
                    className="w-full bg-muted border border-border rounded-xl py-2.5 px-3 focus:outline-none focus:border-primary/50 transition-all text-xs font-sans text-foreground"
                  />
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black text-muted-foreground arabic-kerning">وصف الميتا</label>
                    <button
                      type="button"
                      onClick={() => {
                        const contentText = (formData.content || '').replace(/<[^>]*>/g, '').trim();
                        const firstPara = contentText.split(/[.!?؟]/)[0] || '';
                        const suggestion = firstPara.slice(0, 160);
                        updateMetaField('description', suggestion);
                        toast.success(isRtl ? 'تم توليد الوصف التلقائي' : 'Meta description suggested');
                      }}
                      className="text-[9px] font-bold text-primary flex items-center gap-1 hover:underline"
                    >
                      <Wand2 size={10} />
                      {isRtl ? 'اقتراح ذكي' : 'Smart Suggest'}
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={formData.metaTags?.description || ''}
                    onChange={(e) => updateMetaField('description', e.target.value)}
                    placeholder="وصف مختصر لمحركات البحث..."
                    className="w-full bg-muted border border-border rounded-xl py-2.5 px-3 focus:outline-none focus:border-primary/50 transition-all resize-none text-xs font-sans text-foreground"
                  />
                  <div className="flex justify-end">
                    <span className={`text-[9px] font-bold ${(formData.metaTags?.description?.length || 0) > 160 ? 'text-red-500' : 'text-muted-foreground'}`}>
                      {formData.metaTags?.description?.length || 0} / 160
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-muted-foreground arabic-kerning">الوسوم (مفصولة بفاصلة)</label>
                  <input
                    type="text"
                    value={formData.metaTags?.tags?.join(', ') || ''}
                    onChange={(e) => updateMetaField('tags', e.target.value.split(',').map(t => t.trim()).filter(Boolean))}
                    placeholder="tag1, tag2..."
                    className="w-full bg-muted border border-border rounded-xl py-2.5 px-3 focus:outline-none focus:border-primary/50 transition-all text-xs font-sans text-foreground"
                  />
                </div>
              </div>
            </div>
          </Widget>

          {/* 8. Revision History Widget */}
          <Widget title="سجل التعديلات" icon={<History size={16} />}>
            <div className="space-y-4">
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                استعرض النسخ السابقة من هذا المقال وقم باستعادة أي منها عند الحاجة.
              </p>
              <button
                type="button"
                onClick={() => setShowRevisionHistory(true)}
                disabled={!initialData?.id}
                className="w-full bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 text-[10px] font-black py-3 rounded-xl border border-amber-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 arabic-kerning"
              >
                <History size={14} />
                مشاهدة السجل
              </button>
            </div>
          </Widget>
        </div>
      </div>

      {initialData?.id && (
        <RevisionHistoryModal
          isOpen={showRevisionHistory}
          onClose={() => setShowRevisionHistory(false)}
          articleId={initialData.id}
          onRestore={(rev) => {
            updateField('title', rev.title);
            updateField('content', rev.content);
            updateField('excerpt', rev.excerpt || '');
            updateField('subtitle', rev.subtitle || '');
          }}
        />
      )}

      <ArticlePreview 
        isOpen={showArticlePreview}
        onClose={() => setShowArticlePreview(false)}
        title={formData.title}
        subtitle={formData.subtitle}
        content={formData.content || ''}
        featuredImage={formData.featuredImage}
        authorName={authors.find(a => a.id === formData.authorRefId)?.name || "Editorial Team"}
        categoryName={categories.find(c => c.id === formData.categoryId)?.name}
      />

      <SocialPreview 
        isOpen={showSocialPreview}
        onClose={() => setShowSocialPreview(false)}
        title={formData.title}
        excerpt={formData.excerpt || ''}
        featuredImage={formData.featuredImage}
      />

      <AnimatePresence>
        {showImageEditor && formData.featuredImage && (
          <ImageEditor 
            image={formData.featuredImage.startsWith('http') ? formData.featuredImage : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || ''}${formData.featuredImage}`}
            onClose={() => setShowImageEditor(false)}
            onSave={(newImg) => {
              updateField('featuredImage', newImg);
              setShowImageEditor(false);
            }}
          />
        )}
      </AnimatePresence>

      <div className="fixed bottom-8 left-8 z-[100] flex flex-col gap-3 pointer-events-none animate-in slide-in-from-bottom-8 duration-700">
        {autoSaveStatus === 'saving' && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-500 animate-pulse">
            <Loader2 className="w-2.5 h-2.5 animate-spin" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Auto-saving</span>
          </div>
        )}
        {autoSaveStatus !== 'saving' && autoSaveTime && (
          <div className="flex items-center gap-3 px-5 py-3 bg-card/40 backdrop-blur-3xl border border-border/50 rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.1)] ring-1 ring-white/10 group pointer-events-auto">
            <div className="relative">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <div className="absolute inset-0 w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping opacity-75" />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[8px] font-black text-muted-foreground/50 uppercase tracking-widest">Local Snapshot</span>
              <span className="text-[10px] font-bold text-foreground/80 tabular-nums">Saved {autoSaveTime.toLocaleTimeString(locale === 'ar' ? 'ar-EG' : 'en-US')}</span>
            </div>
          </div>
        )}
      </div>
      {/* Editorial Sidebar - Slide in from right */}
      <AnimatePresence>
        {showEditorialSidebar && (
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={`fixed top-0 bottom-0 ${locale === 'ar' ? 'left-0 border-r' : 'right-0 border-l'} w-80 z-50 shadow-2xl overflow-hidden`}
          >
            <EditorialSidebar 
              articleId={currentId || ''} 
              currentStatus={formData.status || ArticleStatus.DRAFT}
              onStatusUpdate={(newStatus) => updateField('status', newStatus)}
              content={formData.content || ''}
              onTagsUpdate={(tags) => {
                updateMetaField('tags', tags);
                toast.success('تم تحديث الكلمات المفتاحية المقترحة');
              }}
              onExcerptUpdate={(excerpt) => {
                updateField('excerpt', excerpt);
                toast.success('تم توليد ملخص المقال');
              }}
            />
            {/* Close Overlay/Button for mobile if needed, but here a simple X is inside the sidebar logic usually, or we can add a close button here */}
            <button 
              type="button"
              onClick={() => setShowEditorialSidebar(false)}
              className="absolute top-6 left-4 p-2 hover:bg-muted rounded-full transition-all text-muted-foreground lg:hidden"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}
