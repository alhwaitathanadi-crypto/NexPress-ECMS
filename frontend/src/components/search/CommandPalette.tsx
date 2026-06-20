"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  X, 
  FileText, 
  User, 
  ArrowRight, 
  Command,
  Clock,
  TrendingUp,
  Loader2,
  ChevronRight
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import React, { useState, useEffect, useRef } from 'react';

import { cn } from '@/lib/utils';
import { searchService, SearchResults } from '@/services/search';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  isPublic?: boolean;
}

const CommandPalette = ({ isOpen, onClose, isPublic = false }: CommandPaletteProps) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [trending, setTrending] = useState<string[]>([]);
  const [recent, setRecent] = useState<any[]>([]);
  
  const router = useRouter();
  const locale = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // 1. Initial Data Fetch (Trending & Recent)
  useEffect(() => {
    // We already conditionally mount this, so it runs when opened
    setQuery('');
    setResults(null);
    setSelectedIndex(0);
    
    // Load from localStorage (Recently Viewed)
    const stored = localStorage.getItem('recently_viewed_articles');
    if (stored) setRecent(JSON.parse(stored).slice(0, 3));

    // Load Trending from API
    searchService.getTrending().then(setTrending).catch(() => {});
    
    // Robust focus mechanism for React 18
    let attempts = 0;
    const focusInterval = setInterval(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        if (document.activeElement === inputRef.current || attempts > 5) {
          clearInterval(focusInterval);
        }
      }
      attempts++;
    }, 50);

    return () => clearInterval(focusInterval);
  }, []);

  // 2. Debounced Search
  useEffect(() => {
    if (!query || query.length < 2) {
      setResults(null);
      return;
    }

    const handler = setTimeout(async () => {
      setLoading(true);
      try {
        const data = isPublic 
          ? await searchService.publicSearch(query)
          : await searchService.unifiedSearch(query);
        setResults(data);
        setSelectedIndex(0);
        
        // Track Search Analytics
        searchService.trackSearch(query, data.articles.length).catch(() => {});
      } catch (err) {
        console.error('Search failed', err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(handler);
  }, [query, isPublic]);

  // 3. Navigation Logic
  const allResults = [
    ...(results?.articles || []),
    ...(results?.authors || []),
    ...(results?.tags || [])
  ];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % allResults.length);
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + allResults.length) % allResults.length);
    }
    if (e.key === 'Enter') {
      const selected = allResults[selectedIndex];
      if (selected) handleSelect(selected);
    }
  };

  const handleSelect = (item: any) => {
    // Save to Recent
    if (item.slug) {
      const newRecent = [item, ...recent.filter(r => r.id !== item.id)].slice(0, 5);
      localStorage.setItem('recently_viewed_articles', JSON.stringify(newRecent));
    }

    const path = item.slug 
      ? `/${locale}/articles/${item.slug}`
      : item.role // User
        ? `/${locale}/dashboard/users/${item.id}`
        : `/${locale}/dashboard/articles?tag=${item.name}`; // Tag

    router.push(path);
    onClose();
  };

  // We handle AnimatePresence internally so it can cleanly unmount its modal
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[1000] flex items-start justify-center pt-20 px-4 md:pt-[10vh]">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="relative w-[95vw] md:w-full max-w-4xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-3xl rounded-[2rem] shadow-2xl border border-white/20 dark:border-white/5 overflow-hidden flex flex-col max-h-[85vh] min-w-[320px]"
          onKeyDown={handleKeyDown}
        >
          {/* Header */}
          <div className="p-6 border-b border-border/50 flex items-center gap-5 bg-slate-50/30 dark:bg-slate-800/20">
            <Search className={cn("text-primary transition-colors", loading && "animate-pulse")} size={28} />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={locale === 'ar' ? 'ابحث عن مقالات، كتّاب، وسوم...' : 'Search articles, authors, tags...'}
              className="flex-1 bg-transparent border-none outline-none text-2xl font-black placeholder:text-muted-foreground/40 placeholder:font-medium"
              autoFocus
            />
            {loading ? (
               <Loader2 className="animate-spin text-primary" size={18} />
            ) : (
              <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 border border-border text-[10px] font-black text-muted-foreground uppercase">
                <Command size={10} /> K
              </div>
            )}
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg transition-colors">
              <X size={18} className="text-muted-foreground" />
            </button>
          </div>

          {/* Results Area */}
          <div ref={resultsRef} className="flex-1 overflow-y-auto p-2 space-y-4 custom-scrollbar">
            {!results && !loading && (
              <div className="space-y-6 p-4">
                {recent.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2 px-2">
                      <Clock size={12} /> {locale === 'ar' ? 'شوهد مؤخراً' : 'Recently Viewed'}
                    </h4>
                    <div className="grid grid-cols-1 gap-1">
                      {recent.map((item, i) => (
                        <button key={i} onClick={() => handleSelect(item)} className="flex items-center gap-3 p-3 rounded-2xl hover:bg-primary/5 group text-right transition-all">
                          <FileText size={16} className="text-muted-foreground group-hover:text-primary" />
                          <span className="text-sm font-bold truncate group-hover:text-primary">{item.title}</span>
                          <ChevronRight size={14} className="mr-auto text-muted-foreground/30" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2 px-2">
                    <TrendingUp size={12} /> {locale === 'ar' ? 'عمليات بحث رائجة' : 'Trending Searches'}
                  </h4>
                  <div className="flex flex-wrap gap-2 px-2">
                    {trending.length > 0 ? trending.map((t, i) => (
                      <button key={i} onClick={() => setQuery(t)} className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-bold hover:bg-primary hover:text-white transition-all">
                        #{t}
                      </button>
                    )) : (
                      <span className="text-xs text-muted-foreground italic">No trends yet</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {results && (
              <>
                {results.articles.length > 0 && (
                  <div className="space-y-1">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-4 mb-2">
                      {locale === 'ar' ? 'المقالات' : 'Articles'}
                    </h4>
                    {results.articles.map((item, i) => (
                      <SearchResultItem 
                        key={item.id} 
                        icon={FileText} 
                        title={item.title} 
                        sub={item._formatted?.excerpt || item.excerpt}
                        isSelected={selectedIndex === i} 
                        onClick={() => handleSelect(item)}
                        highlighted
                      />
                    ))}
                  </div>
                )}

                {results.authors.length > 0 && (
                  <div className="space-y-1 mt-4">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-4 mb-2">
                      {locale === 'ar' ? 'الكتّاب' : 'Authors'}
                    </h4>
                    {results.authors.map((item, i) => (
                      <SearchResultItem 
                        key={item.id} 
                        icon={User} 
                        title={item.fullName} 
                        isSelected={selectedIndex === results.articles.length + i} 
                        onClick={() => handleSelect(item)}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            {query.length >= 2 && !loading && !allResults.length && (
              <div className="py-20 text-center space-y-4">
                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto text-3xl">😕</div>
                <p className="text-muted-foreground font-bold">
                  {locale === 'ar' ? `لا توجد نتائج لـ "${query}"` : `No results found for "${query}"`}
                </p>
              </div>
            )}
          </div>

          {/* Footer Hints */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/50 border-t border-border flex items-center justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 bg-white border border-border rounded">↓</kbd><kbd className="px-1 py-0.5 bg-white border border-border rounded">↑</kbd> {locale === 'ar' ? 'للتنقل' : 'Navigate'}</span>
              <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 bg-white border border-border rounded">↵</kbd> {locale === 'ar' ? 'للفتح' : 'Open'}</span>
            </div>
            <div className="flex items-center gap-1">
              <kbd className="px-1 py-0.5 bg-white border border-border rounded">Esc</kbd> {locale === 'ar' ? 'للإغلاق' : 'Close'}
            </div>
          </div>
        </motion.div>
      </div>
      )}
    </AnimatePresence>
  );
};

const SearchResultItem = ({ 
  icon: Icon, 
  title, 
  sub, 
  isSelected, 
  onClick, 
  highlighted = false 
}: { 
  icon: any; 
  title: string; 
  sub?: string; 
  isSelected: boolean; 
  onClick: () => void;
  highlighted?: boolean;
}) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-4 p-3 rounded-2xl text-right transition-all group",
        isSelected ? "bg-primary text-white shadow-lg shadow-primary/20 scale-[1.01]" : "hover:bg-primary/5"
      )}
    >
      <div className={cn(
        "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors",
        isSelected ? "bg-white/20" : "bg-slate-100 dark:bg-slate-800 group-hover:bg-primary/10"
      )}>
        <Icon size={18} className={isSelected ? "text-white" : "text-muted-foreground group-hover:text-primary"} />
      </div>
      <div className="flex-1 min-w-0">
        <h5 className="font-bold truncate" dangerouslySetInnerHTML={highlighted ? { __html: title } : undefined}>
          {!highlighted ? title : undefined}
        </h5>
        {sub && (
          <p className={cn(
            "text-xs truncate font-medium",
            isSelected ? "text-white/70" : "text-muted-foreground"
          )} dangerouslySetInnerHTML={highlighted ? { __html: sub } : undefined}>
            {!highlighted ? sub : undefined}
          </p>
        )}
      </div>
      <ArrowRight size={16} className={cn(
        "shrink-0 transition-transform",
        isSelected ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0",
        useLocale() === 'ar' && isSelected && "rotate-180"
      )} />
    </button>
  );
};

export default CommandPalette;
