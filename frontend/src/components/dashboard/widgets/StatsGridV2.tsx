'use client';

import { FileText, Users, Eye, TrendingUp, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import React from 'react';

import { useWidgetData } from '@/hooks/useWidgetData';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/number';
import { WIDGET_PLACEHOLDERS } from '@/constants/widgetPlaceholders';


interface StatsData {
  totalArticles: number;
  totalUsers: number;
  viewsToday: number;
  pendingArticles: number;
}

const StatsGridV2: React.FC = () => {
  const t = useTranslations('Dashboard');
  const locale = useLocale();

  const { data, loading, error, refetch } = useWidgetData<StatsData>({
    endpoint: '/articles/stats',
    placeholderData: {
      totalArticles: 0,
      totalUsers: 0,
      viewsToday: 0,
      pendingArticles: 0
    } as StatsData,
  });

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-32 bg-card/50 rounded-3xl animate-pulse border border-border" />
        ))}
      </div>
    );
  }


  const statsData = (data as StatsData) || { totalArticles: 0, totalUsers: 0, viewsToday: 0, pendingArticles: 0 };

  const stats = [
    { 
      id: 'stats-articles', 
      name: t('totalArticles'), 
      value: formatNumber(statsData.totalArticles), 
      icon: FileText, 
      color: 'text-blue-500', 
      bg: 'bg-blue-500/10', 
      border: 'border-t-blue-500', 
      href: '/dashboard/articles' 
    },
    { 
      id: 'stats-views', 
      name: t('viewsToday'), 
      value: formatNumber(statsData.viewsToday), 
      icon: Eye, 
      icon2: TrendingUp, 
      color: 'text-emerald-500', 
      bg: 'bg-emerald-500/10', 
      border: 'border-t-emerald-500', 
      href: '/dashboard/analytics' 
    },
    { 
      id: 'stats-users', 
      name: t('activeEditors'), 
      value: formatNumber(statsData.totalUsers), 
      icon: Users, 
      color: 'text-sky-500', 
      bg: 'bg-sky-500/10', 
      border: 'border-t-sky-500', 
      href: '/dashboard/users' 
    },
    { 
      id: 'stats-pending', 
      name: t('pendingReview'), 
      value: formatNumber(statsData.pendingArticles), 
      icon: CheckCircle, 
      color: 'text-amber-500', 
      bg: 'bg-amber-500/10', 
      border: 'border-t-amber-500', 
      href: '/dashboard/articles?status=PENDING_REVIEW' 
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat) => (
        <Link key={stat.id} href={`/${locale}${stat.href}`}>
          <div className={cn(
            "bg-card rounded-3xl border border-border shadow-sm h-full relative overflow-hidden transition-all hover:shadow-md hover:-translate-y-1 group",
            "border-t-4",
            stat.border
          )}>
            <div className="flex flex-col h-full p-6 pb-5">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-6">
                  <div className={cn(stat.bg, stat.color, "p-4 rounded-2xl shadow-sm group-hover:scale-110 transition-transform flex shrink-0")}>
                    <stat.icon size={28} />
                  </div>
                  <div className="flex flex-col justify-center">
                    <div className="flex items-baseline gap-3">
                      <p 
                        className="font-black font-sans leading-none shrink-0 m-0 p-0"
                        style={{ 
                          fontSize: '54px',
                          color: stat.id === 'stats-articles' ? '#3b82f6' : 
                                 stat.id === 'stats-views' ? '#10b981' :
                                 stat.id === 'stats-users' ? '#0ea5e9' :
                                 '#f59e0b'
                        }}
                      >
                        {stat.value}
                      </p>
                      <h3 className="text-muted-foreground text-[10px] font-bold uppercase tracking-[0.2em] whitespace-nowrap opacity-70">
                        {stat.name}
                      </h3>
                    </div>
                  </div>
                </div>
                {stat.icon2 && <stat.icon2 size={24} className={cn(stat.color, "opacity-20")} />}
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
};

export default StatsGridV2;
