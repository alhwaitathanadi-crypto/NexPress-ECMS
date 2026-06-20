'use client';

import { FileText, Users, Clock, CheckCircle2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import React from 'react';

import StatusBadge from '@/components/articles/StatusBadge';
import { useWidgetData } from '@/hooks/useWidgetData';
import { Article } from '@/types';
import { formatDate } from '@/utils/date';

import WidgetSkeleton from '../WidgetSkeleton';

const RecentArticlesWidget: React.FC = () => {
  const t = useTranslations('Dashboard');
  const common = useTranslations('Common');
  const locale = useLocale();
  const router = useRouter();

  const { data, loading, error, refetch } = useWidgetData<Article[]>({
    endpoint: '/articles',
    params: { limit: 5 },
    transform: (raw: unknown) => {
      const response = raw as { items?: Article[] };
      return response.items || [];
    }
  });

  if (loading) return <WidgetSkeleton />;

  const articles = data || [];

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto divide-y divide-border/50 custom-scrollbar">
        {articles.length === 0 ? (
          <div className="h-full flex items-center justify-center text-muted-foreground text-sm italic py-10 opacity-50 font-sans">
            {t('noArticles')}
          </div>
        ) : (
          articles.map((article: Article) => (
            <div 
              key={article.id} 
              onClick={() => router.push(`/${locale}/dashboard/articles/${article.id}/edit`)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  router.push(`/${locale}/dashboard/articles/${article.id}/edit`);
                }
              }}
              role="link"
              tabIndex={0}
              className="block group/item cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <div className="flex items-center justify-between p-5 hover:bg-muted/40 transition-all border-s-[3px] border-transparent hover:border-primary">
                <div className="flex items-center gap-6">
                  <div className="relative w-16 h-16 rounded-xl bg-card border border-border flex items-center justify-center overflow-hidden shrink-0 group-hover/item:border-primary/30 group-hover/item:shadow-lg group-hover/item:shadow-primary/5 transition-all">
                    {article.featuredImage ? (
                      <Image 
                        src={article.featuredImage} 
                        alt={article.title} 
                        fill 
                        className="object-cover group-hover/item:scale-110 transition-transform duration-500" 
                        sizes="64px"
                        quality={80}
                      />
                    ) : article.status === 'PUBLISHED' ? (
                      <div className="bg-emerald-500/10 w-full h-full flex items-center justify-center group-hover/item:bg-emerald-500/20 transition-colors">
                        <CheckCircle2 className="text-emerald-500 group-hover/item:scale-110 transition-transform" size={24} />
                      </div>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center group-hover/item:bg-primary/5 transition-colors">
                        <FileText className="text-primary/70 group-hover/item:text-primary group-hover/item:scale-110 transition-all" size={24} />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 
                      className="font-extrabold text-[15px] text-foreground mb-1.5 truncate max-w-[200px] md:max-w-md group-hover/item:text-primary transition-colors leading-tight"
                      title={article.title}
                    >
                      {article.title}
                    </h4>
                    <div className="flex items-center gap-5 text-[11px] text-muted-foreground font-bold tracking-tight">
                      <span className="flex items-center gap-2 px-2 py-0.5 bg-muted/50 rounded-md border border-border/40">
                        <Users size={12} className="text-primary/40" /> 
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
                      <span className="flex items-center gap-2">
                        <Clock size={12} className="text-primary/40" /> 
                        {formatDate(article.createdAt || '')}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div className="scale-[0.85] origin-right">
                    <StatusBadge status={article.status} />
                  </div>
                  <span className="text-[10px] font-bold text-muted-foreground opacity-60">
                    {article.views || 0} {t('units.view')}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RecentArticlesWidget;
