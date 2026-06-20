"use client";

import { motion } from 'framer-motion';
import { Clock, Eye, User, Search, Star } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { useEffect, useState } from 'react';

import ThemeToggle from '@/components/layout/ThemeToggle';
import api from '@/services/api';


interface PublicArticle {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  featuredImage?: string;
  publishedAt?: string;
  views: number;
  author?: { fullName: string };
  category?: { name: string; color: string };
  tags?: { name: string }[];
  isPremium?: boolean;
}

export default function PublicArticlesPage() {
  const t = useTranslations('Public');
  const locale = useLocale();
  const [articles, setArticles] = useState<PublicArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/articles', { params: { status: 'PUBLISHED', limit: 20 } })
      .then(res => setArticles(res.data.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = articles.filter(a =>
    a.title.toLowerCase().includes(search.toLowerCase()) ||
    a.excerpt?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <Link href="/" className="text-xl font-bold text-gradient">📰 {t('header.title')}</Link>
          <div className="relative flex-1 max-w-md">
            <Search className={`absolute ${locale === 'ar' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-muted-foreground`} size={16} />
            <input
              type="text"
              placeholder={t('header.searchPlaceholder')}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className={`w-full bg-white/5 border border-white/10 rounded-xl py-2 ${locale === 'ar' ? 'pr-9 pl-4' : 'pl-9 pr-4'} text-sm focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all font-sans`}
            />
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href={`/${locale}/login`} className="text-xs text-muted-foreground hover:text-primary transition-colors">
              {t('header.dashboardLink')}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-16 px-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/10 blur-[100px] rounded-full" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold mb-4">{t('hero.title')}</h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">{t('hero.subtitle')}</p>
      </section>

      {/* Articles Grid */}
      <main className="max-w-6xl mx-auto px-4 pb-16">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="glass-card rounded-2xl h-72 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-xl">{t('articles.noArticles')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((article, i) => (
              <motion.article
                key={article.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card rounded-2xl overflow-hidden group hover:border-primary/30 transition-all"
              >
                {/* Image */}
                <div className="h-48 bg-white/5 overflow-hidden relative">
                  {article.featuredImage ? (
                    <Image
                      src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'process.env.NEXT_PUBLIC_API_URL'}${article.featuredImage}`}
                      alt={article.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl opacity-30">📰</div>
                  )}
                  {article.category && (
                    <span
                      className={`absolute top-3 ${locale === 'ar' ? 'right-3' : 'left-3'} text-[10px] font-bold px-2.5 py-1 rounded-full backdrop-blur-md`}
                      style={{ backgroundColor: `${article.category.color}30`, color: article.category.color, border: `1px solid ${article.category.color}50` }}
                    >
                      {article.category.name}
                    </span>
                  )}
                  {article.isPremium && (
                    <span className={`absolute top-3 ${locale === 'ar' ? 'left-3' : 'right-3'} flex items-center gap-1 text-[9px] font-black uppercase tracking-tighter px-2 py-1 bg-amber-400 text-black rounded-lg shadow-lg`}>
                      <Star size={8} fill="currentColor" /> Premium
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="p-5 space-y-3">
                  <h2 className="font-bold text-lg leading-snug group-hover:text-primary transition-colors line-clamp-2">
                    <Link href={`/${locale}/articles/${article.slug}`}>{article.title}</Link>
                  </h2>
                  {article.excerpt && (
                    <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{article.excerpt}</p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t border-white/5">
                    <span className="flex items-center gap-1"><User size={12} />{article.author?.fullName || t('articles.by')}</span>
                    <span className="flex items-center gap-1"><Eye size={12} />{article.views}</span>
                    {article.publishedAt && (
                      <span className={`flex items-center gap-1 ${locale === 'ar' ? 'mr-auto' : 'ml-auto'}`}>
                        <Clock size={12} />
                        {new Date(article.publishedAt).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'short' })}
                      </span>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
