"use client";

import { Search } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import React from 'react';

import { useUI } from '@/context/UIContext';
import { cn } from '@/lib/utils';

export default function UniversalSearch() {
  const t = useTranslations('Header.search');
  const locale = useLocale();
  const { toggleSearch } = useUI();

  return (
    <div className="relative w-full mx-auto group">
      <button
        onClick={toggleSearch}
        className={cn(
          "relative flex items-center gap-4 px-6 h-14 w-full rounded-[24px] transition-all duration-300 border shadow-sm",
          "bg-muted/40 border-border/50 hover:bg-white dark:hover:bg-slate-800/80 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 hover:scale-[1.01]"
        )}
      >
        <div className={cn(
          "w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 shrink-0",
          "bg-slate-100 dark:bg-slate-800 text-muted-foreground -rotate-12 group-hover:rotate-0 group-hover:bg-primary group-hover:text-white"
        )}>
          <Search size={20} />
        </div>
        
        <span className="flex-1 text-left rtl:text-right text-lg font-bold text-muted-foreground/60 select-none">
          {t('placeholder') || (locale === 'ar' ? 'ابحث في نكس برس... (⌘K)' : 'Search NexPress... (⌘K)')}
        </span>
        
        <div className={cn(
          "hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted/80 border border-border/50 text-[11px] font-black pointer-events-none select-none text-muted-foreground/60 shadow-inner group-hover:border-primary/20 transition-colors",
          locale === 'ar' ? 'mr-auto' : 'ml-auto'
        )}>
          <span className="opacity-40 text-sm">⌘</span>
          <span>K</span>
        </div>
      </button>
    </div>
  );
}
