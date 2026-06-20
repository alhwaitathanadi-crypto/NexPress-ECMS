"use client";

import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Filter,
  Eye,
  Edit3,
  Trash2,
  Loader2,
  FileText,
  ImageIcon,
  CalendarClock,
  X,
  Hash,
  CheckCircle,
  CheckCircle2,
  Copy,
  BarChart2,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { useEffect, useState, useCallback } from 'react';

import ArticleCard from '@/components/articles/ArticleCard';
import StatusBadge from '@/components/articles/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useDebounce } from '@/hooks/useDebounce';
import { cn } from '@/lib/utils';
import api from '@/services/api';
import { Article as GlobalArticle } from '@/types';
import { formatDate, formatTime } from '@/utils/date';
import { formatNumber } from '@/utils/number';

// Use GlobalArticle directly as we've hardened it in types/index.ts
type Article = GlobalArticle;

export default function ArticlesPage() {
  const t = useTranslations('Articles');
  const common = useTranslations('Common');
  const locale = useLocale();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // Filters
  const [status, setStatus] = useState('');
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [selectedAuthorIds, setSelectedAuthorIds] = useState<string[]>([]);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [tagSearch, setTagSearch] = useState('');
  const [catSearch, setCatSearch] = useState('');
  const [authSearch, setAuthSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get('search') || '';
  const [search, setSearch] = useState<string>(urlSearch);
  const debouncedSearch = useDebounce<string>(search, 500);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState('1');

  useEffect(() => {
    setPageInput(currentPage.toString());
  }, [currentPage]);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  useEffect(() => {
    setSearch(urlSearch);
  }, [urlSearch]);

  const [categories, setCategories] = useState<{id: string; name: string; color: string}[]>([]);
  const [tags, setTags] = useState<{id: string; name: string}[]>([]);
  const [authors, setAuthors] = useState<{id: string; name: string}[]>([]);
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number | undefined> = {};
      if (status) params.status = status;
      if (selectedCategoryIds.length > 0) params.categoryId = selectedCategoryIds.join(',');
      if (selectedAuthorIds.length > 0) params.authorRefId = selectedAuthorIds.join(',');
      if (selectedTagIds.length > 0) params.tags = selectedTagIds.join(',');
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;
      if (debouncedSearch) params.search = debouncedSearch;
      if (sortBy) params.sortBy = sortBy;
      if (sortOrder) params.sortOrder = sortOrder;

      params.page = currentPage;
      params.limit = itemsPerPage;

      const response = await api.get('/articles', { params });
      setArticles(response.data.items as Article[]);
      setTotalItems(response.data.total || response.data.items.length);
    } catch (err: unknown) {
      console.error('Failed to fetch articles', err);
    } finally {
        setLoading(false);
      }
    }, [status, selectedCategoryIds, selectedAuthorIds, selectedTagIds, debouncedSearch, dateFrom, dateTo, currentPage, sortBy, sortOrder]);

    useEffect(() => {
        fetchArticles();
    }, [fetchArticles]);

    useEffect(() => {
        api.get('/categories').then(res => setCategories(res.data)).catch(() => {});
        api.get('/tags').then(res => setTags(res.data)).catch(() => {});
        api.get('/authors').then(res => setAuthors(res.data)).catch(() => {});
    }, []);

  const handleDelete = async (id: string, title: string) => {
    if (window.confirm(t('deleteConfirm', { title }))) {
      try {
        await api.delete(`/articles/${id}`);
        fetchArticles(); // Refresh list
      } catch (err: unknown) {
        if ((err as { response?: { status?: number } }).response?.status === 404) {
          // Already deleted/missing, just refresh
          fetchArticles();
          return;
        }
        console.error('Failed to delete article');
        alert(t('deleteError'));
      }
    }
  };

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    // Phase 1: Quick Publish Warning for incomplete articles
    if (newStatus === 'PUBLISHED') {
      const article = articles.find(a => a.id === id);
      const isIncomplete = !article?.categoryId || !article?.tags || article.tags.length === 0;
      
      if (isIncomplete) {
        if (!window.confirm(t('quickPublishWarning'))) {
          return;
        }
      }
    }

    try {
      await api.patch(`/articles/${id}`, { status: newStatus });
      if (newStatus === 'PUBLISHED') {
        showToast(t('quickPublishSuccess'), 'success');
      } else {
        showToast(common('success'), 'success');
      }
      fetchArticles(); // Refresh list
    } catch {
      showToast(common('error'), 'error');
    }
  };

  const handleCopyLink = (id: string) => {
    const article = articles.find(a => a.id === id);
    const slug = article?.slug || id;
    const url = `${window.location.origin}/${locale}/articles/${slug}`;
    navigator.clipboard.writeText(url);
    showToast(t('copyLinkSuccess'), 'success');
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(t('deleteConfirm', { title: `${selectedIds.length} items` }))) return;
    const count = selectedIds.length;
    try {
      await api.delete('/articles/bulk', { data: { ids: selectedIds } });
      showToast(t('bulkDeleteSuccess', { count }), 'success');
      setSelectedIds([]);
      fetchArticles();
    } catch {
      showToast(common('error'), 'error');
    }
  };

  const handleBulkApprove = async () => {
    const count = selectedIds.length;
    try {
      await api.patch('/articles/bulk/status', { ids: selectedIds, status: 'PUBLISHED' });
      showToast(t('bulkApproveSuccess', { count }), 'success');
      setSelectedIds([]);
      fetchArticles();
    } catch {
      showToast(common('error'), 'error');
    }
  };

  const handleBulkUnpublish = async () => {
    const count = selectedIds.length;
    try {
      await api.patch('/articles/bulk/status', { ids: selectedIds, status: 'DRAFT' });
      showToast(t('bulkUnpublishSuccess', { count }), 'success');
      setSelectedIds([]);
      fetchArticles();
    } catch {
      showToast(common('error'), 'error');
    }
  };

  const handleBulkCategoryChange = async (categoryId: string) => {
    if (!categoryId) return;
    const count = selectedIds.length;
    try {
      await api.patch('/articles/bulk/status', { ids: selectedIds, categoryId });
      showToast(t('bulkUpdateSuccess', { count }), 'success');
      setSelectedIds([]);
      fetchArticles();
    } catch {
      showToast(common('error'), 'error');
    }
  };

  const handleBulkAuthorChange = async (authorRefId: string) => {
    if (!authorRefId) return;
    const count = selectedIds.length;
    try {
      await api.patch('/articles/bulk/status', { ids: selectedIds, authorRefId });
      showToast(t('bulkUpdateSuccess', { count }), 'success');
      setSelectedIds([]);
      fetchArticles();
    } catch {
      showToast(common('error'), 'error');
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    setSelectedIds(selectedIds.length === articles.length ? [] : articles.map(a => a.id));
  };

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(field);
      setSortOrder('DESC');
    }
  };

  const toggleTag = (id: string) => {
    setSelectedTagIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleCategory = (id: string) => {
    setSelectedCategoryIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleAuthor = (id: string) => {
    setSelectedAuthorIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  return (
    <div className={`max-w-7xl mx-auto space-y-8 ${locale === 'ar' ? 'text-right' : 'text-left'}`} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
       {/* Page Content Header with Filters - STICKY */}
       <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-md shadow-sm -mx-4 px-4 py-4 rounded-b-2xl transition-all">
         <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
           <div className="flex gap-3 w-full md:w-auto">
             <Link
               href="/dashboard/articles/new"
               target="_blank"
               rel="noopener noreferrer"
               className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-blue-500/20 transition-all font-bold group active:scale-95"
             >
               <Plus size={18} />
               <span>{t('newArticle')}</span>
             </Link>
           </div>
           <div className="flex gap-3 w-full md:w-auto">
             <select
               value={status}
               onChange={(e) => setStatus(e.target.value)}
               className="bg-card border border-border shadow-sm rounded-xl py-3 px-4 text-sm font-bold focus:outline-none focus:border-primary/50 transition-all cursor-pointer"
             >
               <option value="">{t('statuses.all')}</option>
               <option value="DRAFT">{t('statuses.draft')}</option>
               <option value="PENDING_REVIEW">{t('statuses.pending')}</option>
               <option value="APPROVED">{t('statuses.approved')}</option>
               <option value="REJECTED">{t('statuses.rejected')}</option>
               <option value="PUBLISHED">{t('statuses.published')}</option>
             </select>
             <select
               value={selectedCategoryIds[0] || ''}
               onChange={(e) => setSelectedCategoryIds(e.target.value ? [e.target.value] : [])}
               className="hidden md:block bg-card border border-border shadow-sm rounded-xl py-3 px-4 text-sm font-bold focus:outline-none focus:border-primary/50 transition-all cursor-pointer"
             >
                <option value="">{t('filters.category')}</option>
               {categories.map(cat => (
                 <option key={cat.id} value={cat.id}>{cat.name}</option>
               ))}
             </select>
             <button
               onClick={() => setShowFilters(!showFilters)}
               className={cn(
                 "p-3 rounded-xl transition-all flex items-center gap-2 border",
                 showFilters
                   ? "bg-primary text-white border-primary shadow-lg"
                   : "bg-card border-border hover:bg-muted text-muted-foreground hover:text-foreground"
               )}
             >
               <Filter size={20} />
               <span className="text-sm font-bold hidden md:inline">{t('advancedFilter')}</span>
             </button>
           </div>
         </div>
       </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-6 bg-card border border-border shadow-[var(--card-shadow-hover)] rounded-2xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

              {/* Category Filter */}
              <div className="space-y-3 lg:col-span-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">{t('filters.category')}</label>
                  {selectedCategoryIds.length > 0 && (
                    <button onClick={() => setSelectedCategoryIds([])} className="text-[10px] text-primary hover:underline font-bold">
                      {t('clearFilters')}
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 p-4 bg-black/20 border border-white/5 rounded-2xl min-h-[100px] content-start">
                  <div className="w-full mb-2">
                    <input 
                      type="text"
                      placeholder={t('searchHint')}
                      value={catSearch}
                      onChange={(e) => setCatSearch(e.target.value)}
                      className="w-full bg-muted border border-border rounded-xl px-4 py-2 text-xs focus:border-primary/50 outline-none font-bold"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 max-h-[150px] overflow-y-auto w-full scrollbar-hide">
                    {categories.filter(c => c.name.toLowerCase().includes(catSearch.toLowerCase()) || selectedCategoryIds.includes(c.id)).map(cat => (
                      <button
                        key={cat.id}
                        onClick={() => toggleCategory(cat.id)}
                        className={cn(
                          "text-[11px] font-bold px-3 py-1.5 rounded-xl border transition-all flex items-center gap-2",
                          selectedCategoryIds.includes(cat.id)
                            ? "bg-primary text-white border-primary"
                            : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10"
                        )}
                      >
                         <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                        {cat.name}
                        {selectedCategoryIds.includes(cat.id) && <X size={12} />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Tag Filter */}
              <div className="space-y-3 lg:col-span-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-1">
                    <Hash size={12}/>{t('filters.tag')}
                  </label>
                  {selectedTagIds.length > 0 && (
                    <button onClick={() => setSelectedTagIds([])} className="text-[10px] text-primary hover:underline font-bold">
                      {t('clearFilters')}
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 p-4 bg-black/20 border border-white/5 rounded-2xl min-h-[100px] content-start">
                  <div className="w-full mb-4">
                    <input 
                      type="text"
                      placeholder={t('searchHint')}
                      value={tagSearch}
                      onChange={(e) => setTagSearch(e.target.value)}
                      className="w-full bg-muted border border-border rounded-xl px-4 py-2 text-xs focus:border-primary/50 outline-none font-bold mb-3"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 max-h-[150px] overflow-y-auto w-full scrollbar-thin scrollbar-thumb-primary/20">
                    {tags.filter(t => t.name.toLowerCase().includes(tagSearch.toLowerCase()) || selectedTagIds.includes(t.id)).map(tag => (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => toggleTag(tag.id)}
                        className={cn(
                          "text-[11px] font-bold px-3 py-1.5 rounded-xl border transition-all flex items-center gap-2",
                          selectedTagIds.includes(tag.id)
                            ? "bg-primary text-white border-primary shadow-lg shadow-primary/20"
                            : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10 hover:border-white/10"
                        )}
                      >
                        {tag.name}
                        {selectedTagIds.includes(tag.id) && <X size={12} />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Date Range Group */}
              <div className="space-y-3 lg:col-span-2 grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <CalendarClock size={16} className="text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]"/> {t('filters.dateFrom')}
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={e => setDateFrom(e.target.value)}
                      className="w-full bg-black/20 border border-white/5 rounded-xl py-2.5 px-4 text-sm focus:border-primary/50 outline-none font-bold transition-all text-foreground"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <CalendarClock size={16} className="text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]"/> {t('filters.dateTo')}
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={dateTo}
                      onChange={e => setDateTo(e.target.value)}
                      className="w-full bg-black/20 border border-white/5 rounded-xl py-2.5 px-4 text-sm focus:border-primary/50 outline-none font-bold transition-all text-foreground"
                    />
                  </div>
                </div>
              </div>

              {/* Author Filter */}
              <div className="space-y-3 lg:col-span-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">{t('filters.author')}</label>
                  {selectedAuthorIds.length > 0 && (
                    <button onClick={() => setSelectedAuthorIds([])} className="text-[10px] text-primary hover:underline font-bold">
                      {t('clearFilters')}
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 p-4 bg-black/20 border border-white/5 rounded-2xl min-h-[100px] content-start">
                  <div className="w-full mb-2">
                    <input 
                      type="text"
                      placeholder={t('searchHint')}
                      value={authSearch}
                      onChange={(e) => setAuthSearch(e.target.value)}
                      className="w-full bg-muted border border-border rounded-xl px-4 py-2 text-xs focus:border-primary/50 outline-none font-bold"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 max-h-[150px] overflow-y-auto w-full scrollbar-hide">
                    {authors.filter(a => a.name.toLowerCase().includes(authSearch.toLowerCase()) || selectedAuthorIds.includes(a.id)).map(auth => (
                      <button
                        key={auth.id}
                        onClick={() => toggleAuthor(auth.id)}
                        className={cn(
                          "text-[11px] font-bold px-3 py-1.5 rounded-xl border transition-all flex items-center gap-2",
                          selectedAuthorIds.includes(auth.id)
                            ? "bg-primary text-white border-primary"
                            : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10"
                        )}
                      >
                        {auth.name}
                        {selectedAuthorIds.includes(auth.id) && <X size={12} />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className={`lg:col-span-4 flex ${locale === 'ar' ? 'justify-end' : 'justify-start'}`}>
                <button
                  onClick={() => {
                    setStatus(''); setSelectedCategoryIds([]); setSelectedAuthorIds([]); setSelectedTagIds([]); setDateFrom(''); setDateTo('');
                  }}
                  className="text-xs text-muted-foreground hover:text-white flex items-center gap-1 font-bold"
                >
                  <X size={14} /> {t('clearFilters')}
                </button>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedIds.length > 0 && (
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 bg-[#1e293b] border border-primary/50 rounded-2xl p-4 shadow-2xl flex items-center gap-6"
          >
            <span className="text-sm font-bold text-primary ml-2">
              {selectedIds.length} {t('filters.all')}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleBulkApprove}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl hover:bg-emerald-500/30 transition-all text-sm font-bold"
              >
                <CheckCircle size={16} /> {t('actions.bulkApprove')}
              </button>
              <button
                onClick={handleBulkUnpublish}
                className="flex items-center gap-2 px-4 py-2 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-xl hover:bg-amber-500/30 transition-all text-sm font-bold"
              >
                <X size={16} /> {t('actions.bulkUnpublish')}
              </button>
              
              {/* Category Change Dropdown */}
              <div className="relative group/category">
                <select 
                  onChange={(e) => handleBulkCategoryChange(e.target.value)}
                  className="bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-xl px-4 py-2 text-sm font-bold outline-none cursor-pointer hover:bg-indigo-500/30 transition-all appearance-none"
                  value=""
                >
                  <option value="" disabled>{t('filters.category')}</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Author Change Dropdown */}
              <div className="relative group/author">
                <select 
                  onChange={(e) => handleBulkAuthorChange(e.target.value)}
                  className="bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded-xl px-4 py-2 text-sm font-bold outline-none cursor-pointer hover:bg-purple-500/30 transition-all appearance-none"
                  value=""
                >
                  <option value="" disabled>{t('filters.author')}</option>
                  {authors.map(auth => (
                    <option key={auth.id} value={auth.id}>{auth.name}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleBulkDelete}
                className="flex items-center gap-2 px-4 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl hover:bg-red-500/30 transition-all text-sm font-bold"
              >
                <Trash2 size={16} /> {t('actions.bulkDelete')}
              </button>
              <div className="w-px h-6 bg-white/10 mx-2" />
              <button
                onClick={() => setSelectedIds([])}
                className="p-2 hover:bg-white/10 rounded-xl text-muted-foreground transition-all"
              >
                <X size={20} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
        {loading ? (
          <div className="h-64 flex items-center justify-center">
            <Loader2 className="animate-spin text-primary" size={40} />
          </div>
        ) : articles.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-muted-foreground space-y-4">
            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center">
              <FileText size={32} />
            </div>
            <p>{t('noArticles')}</p>
          </div>
        ) : (
          <>
          <>
            {/* Desktop Table View */}
            <div className="hidden lg:block card-flexible">
              <table className={`w-full min-w-[1000px] ${locale === 'ar' ? 'text-right' : 'text-left'} border-collapse`}>
                <thead>
                  <tr className="border-b border-border bg-muted">
                    <th className="px-6 py-4 w-10">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded border-border bg-card text-primary focus:ring-primary"
                        checked={selectedIds.length === articles.length && articles.length > 0}
                        onChange={toggleSelectAll}
                      />
                    </th>
                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-muted-foreground w-20">{t('table.image')}</th>
                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-muted-foreground min-w-[300px] cursor-pointer hover:text-primary transition-colors" onClick={() => handleSort('title')}>
                      <div className="flex items-center gap-1">
                        {t('table.title')}
                        {sortBy === 'title' && (sortOrder === 'ASC' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}
                      </div>
                    </th>
                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-muted-foreground">{t('table.category')}</th>
                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-muted-foreground">{t('table.author')}</th>
                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-muted-foreground cursor-pointer hover:text-primary transition-colors" onClick={() => handleSort('status')}>
                      <div className="flex items-center gap-1">
                        {t('table.status')}
                        {sortBy === 'status' && (sortOrder === 'ASC' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}
                      </div>
                    </th>
                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-muted-foreground text-center cursor-pointer hover:text-primary transition-colors" onClick={() => handleSort('views')}>
                      <div className="flex items-center justify-center gap-1">
                        {t('table.views')}
                        {sortBy === 'views' && (sortOrder === 'ASC' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}
                      </div>
                    </th>
                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-muted-foreground cursor-pointer hover:text-primary transition-colors" onClick={() => handleSort('createdAt')}>
                      <div className="flex items-center gap-1">
                        {t('table.date')}
                        {sortBy === 'createdAt' && (sortOrder === 'ASC' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}
                      </div>
                    </th>
                    <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-muted-foreground text-center">{t('table.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {articles.map((article: Article) => {
                    const roleName = typeof user?.role === 'object' ? user.role?.name : user?.role;
                    const canEdit = (roleName === 'ADMIN' || roleName === 'CHIEF_EDITOR' || roleName === 'EDITOR' || user?.id === article.author?.id) ?? false;
                    const canDelete = (roleName === 'ADMIN' || roleName === 'CHIEF_EDITOR' || roleName === 'EDITOR') ?? false;

                    return (
                    <tr key={article.id} className={cn("hover:bg-muted transition-colors group", selectedIds.includes(article.id) && "bg-primary/5")}>
                      <td className="px-6 py-4">
                        <input
                          type="checkbox"
                          className="w-4 h-4 rounded border-border bg-card text-primary focus:ring-primary"
                          checked={selectedIds.includes(article.id)}
                          onChange={() => toggleSelect(article.id)}
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="relative w-12 h-12 rounded-lg bg-muted border border-border overflow-hidden flex items-center justify-center shadow-inner">
                          {article.featuredImage ? (
                            <Image
                              src={article.featuredImage}
                              alt={article.title}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <ImageIcon className="text-muted-foreground/30" size={20} />
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Link 
                          href={`/dashboard/articles/${article.id}/edit`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-black text-base text-foreground hover:text-primary transition-colors block break-words leading-tight"
                        >
                          {article.title}
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        {article.category ? (
                          <button
                            onClick={() => setSelectedCategoryIds(article.category?.id ? [article.category.id] : [])}
                            className="text-[10px] font-bold px-2.5 py-1 rounded-full transition-all hover:ring-2 hover:ring-offset-2 hover:ring-offset-background group/cat"
                            style={{ backgroundColor: `${article.category.color}20`, color: article.category.color } as React.CSSProperties}
                          >
                            <span className="group-hover/cat:scale-110 block transition-transform">{article.category.name}</span>
                          </button>
                        ) : (
                          <span className="text-[10px] text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {article.authorRef ? (
                          <Link href={`/${locale}/dashboard/authors/${article.authorRef.id}`} className="hover:text-primary transition-colors font-bold">
                            {article.authorRef.name}
                          </Link>
                        ) : (
                          <span>{article.author?.fullName || '—'}</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge 
                          status={article.status} 
                          isScheduled={!!article.scheduledFor} 
                          scheduledAt={article.scheduledFor ? formatTime(article.scheduledFor) : undefined} 
                        />
                      </td>
                      <td className="px-6 py-4 text-sm text-center font-black text-emerald-500">
                        {formatNumber(article.views)}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {formatDate(article.createdAt)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <Link 
                            href={`/dashboard/articles/${article.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 hover:bg-primary/10 rounded-lg text-muted-foreground hover:text-primary transition-all"
                            title={t('actions.view')}
                          >
                            <Eye size={18} />
                          </Link>
                          <Link 
                            href={`/dashboard/articles/${article.id}/performance`}
                            className="p-2 hover:bg-indigo-500/10 rounded-lg text-muted-foreground hover:text-indigo-500 transition-all"
                            title={t('actions.performance') || 'الأداء'}
                          >
                            <BarChart2 size={18} />
                          </Link>
                          {canEdit && (
                            <button 
                              onClick={() => handleCopyLink(article.id)}
                              className="p-2 hover:bg-primary/10 rounded-lg text-muted-foreground hover:text-primary transition-all"
                              title={t('actions.copyLink')}
                            >
                              <Copy size={18} />
                            </button>
                          )}
                          {(article.status === 'PENDING_REVIEW' || article.status === 'APPROVED' || article.status === 'DRAFT' || article.status === 'REJECTED') && canEdit && (
                            <button 
                              onClick={() => handleStatusUpdate(article.id, 'PUBLISHED')}
                              className="p-2 hover:bg-emerald-500/10 rounded-lg text-muted-foreground hover:text-emerald-500 transition-all flex items-center justify-center animate-pulse-subtle"
                              title={t('actions.quickPublish')}
                            >
                              <CheckCircle2 size={18} />
                            </button>
                          )}
                          {article.status === 'PUBLISHED' && canEdit && (
                            <button 
                              onClick={() => handleStatusUpdate(article.id, 'DRAFT')}
                              className="p-2 hover:bg-amber-500/10 rounded-lg text-muted-foreground hover:text-amber-500 transition-all flex items-center justify-center"
                              title={t('actions.quickDraft') || 'نقل لمسودة'}
                            >
                              <X size={18} />
                            </button>
                          )}
                          {article.status === 'PUBLISHED' && (
                            <div 
                              className="px-3 py-1.5 bg-emerald-500/10 text-emerald-500 rounded-lg text-[10px] font-black cursor-default whitespace-nowrap border border-emerald-500/20"
                              title={t('statuses.published')}
                            >
                              {t('statuses.published')}
                            </div>
                          )}
                          {canEdit && (
                            <Link 
                              href={`/dashboard/articles/${article.id}/edit`}
                              target="_blank"
                              className="p-2 hover:bg-primary/10 rounded-lg text-muted-foreground hover:text-primary transition-all"
                              title={t('actions.edit')}
                            >
                              <Edit3 size={18} />
                            </Link>
                          )}
                          {canDelete && (
                            <button 
                              onClick={() => handleDelete(article.id, article.title)}
                              className="p-2 hover:bg-red-500/10 rounded-lg text-muted-foreground hover:text-red-500 transition-all"
                              title={t('actions.delete')}
                            >
                              <Trash2 size={18} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                </tbody>
              </table>
            </div>

            {/* Mobile/Tablet Card View */}
            <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-6">
              {articles.map((article: Article) => {
                const roleName = typeof user?.role === 'object' ? user.role?.name : user?.role;
                const canEdit = (roleName === 'ADMIN' || roleName === 'CHIEF_EDITOR' || roleName === 'EDITOR' || user?.id === article.author?.id) ?? false;
                const canDelete = (roleName === 'ADMIN' || roleName === 'CHIEF_EDITOR' || roleName === 'EDITOR') ?? false;

                return (
                  <ArticleCard 
                    key={article.id}
                    article={article}
                    onDelete={handleDelete}
                    onStatusUpdate={handleStatusUpdate}
                    onCopyLink={handleCopyLink}
                    canEdit={canEdit}
                    canDelete={canDelete}
                    isSelected={selectedIds.includes(article.id)}
                    onToggleSelect={toggleSelect}
                  />
                )
              })}
            </div>
          </>

          {/* International Standard Pagination */}
          {totalItems > itemsPerPage && (
            <div className="flex flex-col md:flex-row items-center justify-center gap-6 pt-12 pb-8 border-t border-border/50">
              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(1)}
                  className="p-3 rounded-xl border border-border bg-card text-muted-foreground hover:text-primary hover:border-primary/50 transition-all disabled:opacity-30 disabled:cursor-not-allowed hidden sm:flex"
                >
                  <motion.div whileHover={{ x: locale === 'ar' ? 2 : -2 }}>
                    <ChevronsLeft size={20} />
                  </motion.div>
                </button>
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="p-3 rounded-xl border border-border bg-card text-muted-foreground hover:text-primary hover:border-primary/50 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <ChevronLeft size={20} />
                  <span className="text-xs font-bold hidden md:inline">{common('prev')}</span>
                </button>
              </div>

              <div className="flex items-center gap-3 bg-muted/50 p-2 rounded-2xl border border-border">
                <span className="text-xs font-bold text-muted-foreground px-2">{t('table.page')}</span>
                <input 
                  type="text"
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  onBlur={() => {
                    const page = parseInt(pageInput);
                    if (!isNaN(page) && page > 0 && page <= Math.ceil(totalItems / itemsPerPage)) {
                      setCurrentPage(page);
                    } else {
                      setPageInput(currentPage.toString());
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const page = parseInt(pageInput);
                      if (!isNaN(page) && page > 0 && page <= Math.ceil(totalItems / itemsPerPage)) {
                        setCurrentPage(page);
                      }
                    }
                  }}
                  className="w-12 h-10 bg-card border border-border rounded-xl text-center text-sm font-black focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none transition-all"
                />
                <span className="text-xs font-bold text-muted-foreground px-2">
                  {locale === 'ar' ? 'من' : 'of'} {Math.ceil(totalItems / itemsPerPage)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === Math.ceil(totalItems / itemsPerPage)}
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  className="p-3 rounded-xl border border-border bg-card text-muted-foreground hover:text-primary hover:border-primary/50 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <span className="text-xs font-bold hidden md:inline">{common('next')}</span>
                  <ChevronRight size={20} />
                </button>
                <button
                  disabled={currentPage === Math.ceil(totalItems / itemsPerPage)}
                  onClick={() => setCurrentPage(Math.ceil(totalItems / itemsPerPage))}
                  className="p-3 rounded-xl border border-border bg-card text-muted-foreground hover:text-primary hover:border-primary/50 transition-all disabled:opacity-30 disabled:cursor-not-allowed hidden sm:flex"
                >
                  <motion.div whileHover={{ x: locale === 'ar' ? -2 : 2 }}>
                    <ChevronsRight size={20} />
                  </motion.div>
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
