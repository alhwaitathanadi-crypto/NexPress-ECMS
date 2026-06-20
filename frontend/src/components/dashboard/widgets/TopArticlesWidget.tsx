'use client';

import { motion } from 'framer-motion';
import { Eye, User, Clock, FileText } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import React from 'react';

import StatusBadge from '@/components/articles/StatusBadge';
import { useWidgetData } from '@/hooks/useWidgetData';
import { Article } from '@/types';
import { formatDate } from '@/utils/date';
import { formatNumber } from '@/utils/number';

import WidgetSkeleton from '../WidgetSkeleton';

const TopArticlesWidget: React.FC = () => {
  const t = useTranslations('Dashboard');
  const common = useTranslations('Common');
  const locale = useLocale();
  const router = useRouter();

  const { data, loading, error, refetch } = useWidgetData<Article[]>({
    endpoint: '/articles/stats/top',
    params: { limit: 5 }
  });

  if (loading) return <WidgetSkeleton />;

  const articles = data || [];

  return (
    <div className="h-full flex flex-col p-4 pt-0">
      <div className="flex-1 space-y-4 overflow-y-auto custom-scrollbar">
        {articles.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-8 opacity-50 italic font-sans text-sm">
            <FileText size={48} className="opacity-10 mb-2" />
            <p>{t('charts.noDataSimple') || 'No data available'}</p>
          </div>
        ) : articles.map((article: Article, i: number) => (
          <motion.div
            key={article.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="group block"
          >
            <div 
              onClick={() => router.push(`/${locale}/dashboard/articles/${article.id}/edit`)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  router.push(`/${locale}/dashboard/articles/${article.id}/edit`);
                }
              }}
              role="link"
              tabIndex={0}
              className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-all border border-transparent hover:border-white/5 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <div className="relative">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500 font-bold text-sm font-sans">
                  #{i + 1}
                </div>
              </div>
              
              <div className="flex-1 min-w-0">
                <h4 
                  className="font-bold text-sm truncate group-hover:text-primary transition-colors"
                  title={article.title}
                >
                  {article.title}
                </h4>
                <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground whitespace-nowrap overflow-hidden">
                  <span className="flex items-center gap-1 font-bold">
                    <User size={10} className="text-primary/50" />
                    {article.authorRef ? (
                      <Link 
                        href={`/${locale}/dashboard/authors/${article.authorRef.id}`} 
                        className="hover:text-primary transition-colors hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {article.authorRef.name}
                      </Link>
                    ) : (
                      <span>{common('admin')}</span>
                    )}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={10} />
                    {formatDate(article.createdAt || '')}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <div className="flex items-center gap-1 text-primary font-black font-sans text-xs">
                  <Eye size={12} />
                  <span>{formatNumber(article.views || 0)}</span>
                </div>
                {article.status && (
                  <div className="scale-[0.7] origin-right">
                    <StatusBadge status={article.status} />
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default TopArticlesWidget;
