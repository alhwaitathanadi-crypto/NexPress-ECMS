"use client";

import { motion } from 'framer-motion';
import { Clock, Eye, User, Share2, Facebook, Link2, ArrowRight, Star, MessageCircle, Bell } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { useEffect, useState } from 'react';

import { AdPlacement } from '@/components/ads/AdPlacement';
import Paywall from '@/components/articles/Paywall';
import PublicComments from '@/components/articles/PublicComments';
import RecommendedSection from '@/components/articles/RecommendedSection';
import ThemeToggle from '@/components/layout/ThemeToggle';
import NewsletterSubscription from '@/components/public/NewsletterSubscription';
import { XIcon } from '@/components/ui/XIcon';
import { cn } from '@/lib/utils';
import api from '@/services/api';



interface Article {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  featuredImage?: string;
  publishedAt?: string;
  views?: number;
  author?: { fullName: string; id: string };
  authorRef?: { id: string; name: string };
  category?: { id: string; name: string; color: string };
  tags?: { name: string }[];
  metaTags?: { focusKeyword?: string; description?: string };
  isPremium?: boolean;
  isGated?: boolean;
}

function ReadingProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);
    };
    window.addEventListener('scroll', update);
    return () => window.removeEventListener('scroll', update);
  }, []);
  return <div className="fixed top-0 left-0 h-1 bg-primary z-50 transition-all" style={{ width: `${progress}%` }} />;
}

function ShareButtons({ title, url, campaignId }: { title: string; url: string; campaignId?: string }) {
  const t = useTranslations('Public.reader');
  const encoded = encodeURIComponent(url);
  const text = encodeURIComponent(title);
  
  const handleShareClick = (platform: string) => {
    api.post(`/analytics/share/${campaignId || 'public'}`, { platform }).catch(() => {});
    if (platform === 'whatsapp' && campaignId) {
      // old newsletter tracking compatibility
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/newsletters/track/whatsapp-share/${campaignId}`).catch(() => {});
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold flex items-center gap-2 text-muted-foreground">
          <Share2 size={16} className="text-primary" /> {t('share')}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <a href={`https://wa.me/?text=${text}%20${encoded}`} 
          onClick={() => handleShareClick('whatsapp')}
          target="_blank" rel="noopener noreferrer"
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-500 text-white hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20">
          <MessageCircle size={18} />
          <span className="font-bold">واتساب</span>
        </a>
        <a href={`https://x.com/intent/tweet?text=${text}&url=${encoded}`} 
          onClick={() => handleShareClick('twitter')}
          target="_blank" rel="noopener noreferrer"
          className="p-3 rounded-xl bg-black text-white hover:bg-gray-900 transition-all border border-white/10">
          <XIcon size={18} />
        </a>
        <a href={`https://www.facebook.com/sharer/sharer.php?u=${encoded}`} 
          onClick={() => handleShareClick('facebook')}
          target="_blank" rel="noopener noreferrer"
          className="p-3 rounded-xl bg-[#1877F2] text-white hover:bg-[#166fe5] transition-all">
          <Facebook size={18} />
        </a>
        <button onClick={() => { 
            navigator.clipboard.writeText(url); 
            handleShareClick('copy-link');
          }}
          className="p-3 rounded-xl bg-white/5 text-muted-foreground hover:bg-white/10 transition-all border border-white/5" title="نسخ الرابط">
          <Link2 size={18} />
        </button>
      </div>
    </div>
  );
}

export default function PublicArticlePage({ article, slug }: { article: Article | null; slug: string }) {
  const t = useTranslations('Public');
  const locale = useLocale();


  useEffect(() => {
    if (!article) return;
    
    // 1. Initial View Tracking (includes Real-time & UA Parsing on backend)
    api.post(`/articles/${article.id}/view`).catch(() => {});

    // 2. Engagement Tracking (Scroll Depth & Read Time)
    const visitorId = localStorage.getItem('v_id') || Math.random().toString(36).substring(2) + Date.now().toString(36);
    localStorage.setItem('v_id', visitorId);

    let lastDepth = 0;
    const thresholds = [25, 50, 75, 100];
    const trackEngage = (scrollDepth?: number, readTime?: number) => {
      api.post(`/analytics/engage/${article.id}`, { scrollDepth, readTime, visitorId }).catch(() => {});
    };

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = Math.round(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);
      
      const milestone = thresholds.find(t => progress >= t && t > lastDepth);
      if (milestone) {
        lastDepth = milestone;
        trackEngage(milestone);
      }
    };

    // Track Time on Page (every 30s)
    const timeInterval = setInterval(() => {
      if (!document.hidden) {
        trackEngage(undefined, 30);
      }
    }, 30000);

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearInterval(timeInterval);
    };
  }, [article]);



  const siteUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const articleUrl = `${siteUrl}/${locale}/articles/${slug}`;
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'process.env.NEXT_PUBLIC_API_URL';

  const [campaignId, setCampaignId] = useState<string | null>(null);

  useEffect(() => {
    // Register Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(err => console.log('SW registration stalled', err));
    }

    // Check for campaignId in URL
    const params = new URLSearchParams(window.location.search);
    setCampaignId(params.get('cid') || params.get('campaignId'));
  }, []);

  if (!article) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-foreground gap-4" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
        <p className="text-3xl">😕</p>
        <h1 className="text-2xl font-bold">{t('reader.notFound')}</h1>
        <Link href={`/${locale}/articles`} className="text-primary hover:underline">{t('reader.backToArticles')}</Link>
      </div>
    );
  }

  const readTime = Math.ceil(article.content.split(' ').length / 200);

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <ReadingProgress />

      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border transition-colors duration-300">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href={`/${locale}/articles`} className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 text-sm">
            <ArrowRight size={16} className={locale === 'en' ? 'rotate-180' : ''} /> {t('reader.allArticles')}
          </Link>
          <span className="text-white/20">/</span>
          <span className="text-sm truncate text-muted-foreground mr-auto">{article.title}</span>
          <ThemeToggle />
        </div>
      </header>

      {/* Header Ad */}
      <div className="max-w-4xl mx-auto px-4 pt-6">
        <AdPlacement placement="HEADER" siteId={article.id} />
      </div>

      {/* Featured Image */}
      {article.featuredImage && (
        <div className="w-full relative h-[300px] md:h-[450px] overflow-hidden">
          <Image
            src={`${apiBase}${article.featuredImage}`}
            alt={article.title}
            fill
            className="object-cover"
            priority
          />
        </div>
      )}

      {/* Article Content & Sidebar */}
      <main className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Category & Premium Badge */}
            <div className="flex flex-wrap items-center gap-3">
              {article.category && (
                <span className="text-xs font-bold px-3 py-1 rounded-full"
                  style={{ backgroundColor: `${article.category.color}20`, color: article.category.color }}>
                  {article.category.name}
                </span>
              )}
              {article.isPremium && (
                <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest px-2 py-1 bg-gradient-to-r from-amber-400 to-orange-500 text-black rounded">
                  <Star size={10} fill="currentColor" /> Premium
                </span>
              )}
            </div>

            {/* Title */}
            <h1 className="text-4xl md:text-5xl font-black leading-tight tracking-tight text-foreground">
              {article.title}
            </h1>

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground border-y border-border/50 py-4">
              <span className="flex items-center gap-1.5 font-bold">
                <User size={14} className="text-primary" />
                {article.authorRef ? (
                  <Link href={`/${locale}/dashboard/authors/${article.authorRef.id}`} className="hover:text-primary transition-colors underline decoration-primary/30 underline-offset-4">
                    {article.authorRef.name}
                  </Link>
                ) : (
                  article.author?.fullName || t('articles.by')
                )}
              </span>
              <span className="flex items-center gap-1.5"><Clock size={14} /> {new Date(article.publishedAt || '').toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
              <span className="flex items-center gap-1.5"><Eye size={14} />{(article.views || 0).toLocaleString()} {t('reader.views')}</span>
              <span className="flex items-center gap-1.5 text-primary font-black uppercase tracking-widest text-[10px]">⏱ {readTime} {t('reader.readTime')}</span>
            </div>

            {/* Content Injection */}
            <div className="relative">
              {(() => {
                const paragraphs = article.content.split('</p>');
                const result: React.ReactNode[] = [];
                paragraphs.forEach((p, index) => {
                  if (p.trim()) {
                    result.push(<div key={`p-${index}`} className="prose prose-lg dark:prose-invert max-w-none leading-relaxed font-serif text-foreground/90 selection:bg-primary/30 mb-8" dangerouslySetInnerHTML={{ __html: p + '</p>' }} />);
                  }
                  if (index === 2 && paragraphs.length > 5 && !article.isGated) {
                    result.push(<AdPlacement key="in-article-ad" placement="IN_ARTICLE" siteId={article.id} className="my-16" />);
                  }
                });
                return (
                  <div className={cn("relative", locale === 'ar' ? 'text-right' : 'text-left', article.isGated ? 'mask-blur-v' : '')}>
                    {result}
                  </div>
                );
              })()}
              {article.isGated && (
                <div className="absolute inset-x-0 bottom-0 pt-32 pb-10 bg-gradient-to-t from-background via-background/95 to-transparent">
                  <Paywall articleTitle={article.title} />
                </div>
              )}
            </div>

            {/* Share */}
            <div className="pt-8 border-t border-border/50">
              <ShareButtons title={article.title} url={articleUrl} campaignId={campaignId || undefined} />
            </div>

            {/* Push Alert */}
            <div className="p-8 bg-card sidebar-border rounded-3xl flex flex-col md:flex-row items-center gap-8 shadow-sm">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                <Bell className="w-10 h-10 text-primary" />
              </div>
              <div className="flex-1 text-center md:text-right">
                <h4 className="text-2xl font-black mb-1">{locale === 'ar' ? 'ابقَ في قلب الحدث' : 'Stay Alerted'}</h4>
                <p className="text-muted-foreground font-medium">{locale === 'ar' ? 'اشترك في الإشعارات الفورية لتصلك أهم الأقلام والأخبار.' : 'Get notified as soon as premium content drops.'}</p>
              </div>
              <button className="px-10 py-4 bg-primary text-primary-foreground rounded-2xl font-black shadow-xl shadow-primary/20 hover:scale-105 transition-all">
                {locale === 'ar' ? 'تفعيل' : 'Activate'}
              </button>
            </div>

            {!article.isGated && <NewsletterSubscription />}
          </motion.div>

          <div className="space-y-16 mt-20">
            <RecommendedSection type="similar" articleId={article.id} limit={4} />
            <PublicComments articleId={article.id} />
          </div>
        </div>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-10">
          <div className="sticky top-24 space-y-10">
            <AdPlacement placement="SIDEBAR" siteId={article.id} />
            <RecommendedSection type="trending" limit={5} />
            <div className="bg-primary/5 rounded-3xl p-8 border border-primary/10">
              <h3 className="text-xl font-black mb-4 text-primary">{locale === 'ar' ? 'رعاة الأسبوع' : 'Sponsors'}</h3>
              <p className="text-sm text-muted-foreground italic mb-6">{locale === 'ar' ? 'هذا المحتوى مقدم بدعم من شركائنا الموثوقين.' : 'Supported by our trusted partners.'}</p>
              <AdPlacement placement="FOOTER" siteId={article.id} className="my-0" />
            </div>
          </div>
        </aside>
      </main>

      {/* Sticky Mobile Banner */}
      <AdPlacement placement="STICKY_MOBILE" siteId={article.id} />
    </div>
  );
}

