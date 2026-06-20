"use client";

import { motion } from 'framer-motion';
import { Eye, User, Star, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { useEffect, useState } from 'react';

import api from '@/services/api';


interface RecommendedArticle {
  id: string;
  title: string;
  slug: string;
  featuredImage?: string;
  publishedAt?: string;
  views: number;
  author?: { fullName: string };
  category?: { name: string; color: string };
  isPremium?: boolean;
}

interface RecommendedSectionProps {
  type: 'trending' | 'personalized' | 'similar';
  articleId?: string;
  title?: string;
  limit?: number;
}

export default function RecommendedSection({ type, articleId, title, limit = 4 }: RecommendedSectionProps) {
  const t = useTranslations('Public');
  const locale = useLocale();
  const [articles, setArticles] = useState<RecommendedArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let url = `/recommendations/${type}`;
    if (type === 'similar' && articleId) {
      url = `/recommendations/similar/${articleId}`;
    }

    api.get(url, { params: { limit } })
      .then(res => setArticles(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [type, articleId, limit]);

  if (!loading && articles.length === 0) return null;

  return (
    <section className="py-12 border-t border-white/5">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold">
          {title || (type === 'trending' ? t('recommendations.trending') : type === 'personalized' ? t('recommendations.forYou') : t('recommendations.similar'))}
        </h2>
        {type !== 'similar' && (
          <Link href={`/${locale}/articles`} className="text-primary hover:text-primary/80 transition-colors flex items-center gap-1 text-sm font-medium">
            {t('recommendations.viewAll')} <ArrowRight size={16} />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          [...Array(limit)].map((_, i) => (
            <div key={i} className="glass-card rounded-2xl h-64 animate-pulse shadow-sm" />
          ))
        ) : (
          articles.map((article, i) => (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card rounded-2xl overflow-hidden group hover:border-primary/30 transition-all flex flex-col"
            >
              {/* Image */}
              <div className="aspect-video bg-white/5 overflow-hidden relative">
                {article.featuredImage ? (
                  <Image
                    src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'process.env.NEXT_PUBLIC_API_URL'}${article.featuredImage}`}
                    alt={article.title}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl opacity-20">📰</div>
                )}
                {article.category && (
                  <span
                    className={`absolute top-2 ${locale === 'ar' ? 'right-2' : 'left-2'} text-[9px] font-bold px-2 py-0.5 rounded-full backdrop-blur-md`}
                    style={{ backgroundColor: `${article.category.color}40`, color: article.category.color, border: `1px solid ${article.category.color}60` }}
                  >
                    {article.category.name}
                  </span>
                )}
                {article.isPremium && (
                  <span className={`absolute top-2 ${locale === 'ar' ? 'left-2' : 'right-2'} p-1.5 bg-amber-400 text-black rounded-lg shadow-xl`}>
                    <Star size={10} fill="currentColor" />
                  </span>
                )}
              </div>

              {/* Content */}
              <div className="p-4 flex-1 flex flex-col">
                <h3 className="font-bold text-sm group-hover:text-primary transition-colors line-clamp-2 mb-3 leading-tight flex-1">
                  <Link href={`/${locale}/articles/${article.slug}`}>{article.title}</Link>
                </h3>
                
                <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-3 border-t border-white/5">
                  <span className="flex items-center gap-1 truncate max-w-[100px]">
                    <User size={10} /> {article.author?.fullName || 'كاتب'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye size={10} /> {article.views}
                  </span>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </section>
  );
}
