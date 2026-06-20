'use client';

import { RefreshCw, Plus, Globe } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import React, { useState } from 'react';

import { useWidgetData } from '@/hooks/useWidgetData';
import api from '@/services/api';
import { Trend } from '@/types';

import WidgetSkeleton from '../WidgetSkeleton';

const TrendingNowWidget: React.FC = () => {
  const t = useTranslations('TrendingNow');
  const locale = useLocale();
  const [country, setCountry] = useState('WORLD');
  const [refreshing, setRefreshing] = useState(false);

  const { data, loading, error, refetch } = useWidgetData<Trend[]>({
    endpoint: `/trends`,
    params: { country }
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await api.post(`/trends/refresh?country=${country}`);
      refetch();
    } catch (err) {
      console.error('Refresh failed:', err);
    } finally {
      setRefreshing(false);
    }
  };

  if (loading && !refreshing) return <WidgetSkeleton />;

  const trends = data || [];

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-border/10 flex items-center justify-between">
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="bg-muted/50 border border-border rounded-xl px-3 py-1.5 text-[10px] focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer font-bold text-foreground hover:bg-muted"
        >
          <option value="WORLD">{t('countries.WORLD')}</option>
          <option value="SA">{t('countries.SA')}</option>
          <option value="EG">{t('countries.EG')}</option>
          <option value="US">{t('countries.US')}</option>
        </select>
        
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className={`p-1.5 hover:bg-primary/10 text-muted-foreground hover:text-primary rounded-lg transition-all border border-border/30 ${refreshing ? 'animate-spin text-primary' : ''}`}
        >
          <RefreshCw size={14} />
        </button>
      </div>

      <div className="divide-y divide-border/50 flex-1 overflow-y-auto custom-scrollbar">
        {trends.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground text-sm font-sans italic opacity-50 font-bold">
            {t('noTrends')}
          </div>
        ) : (
          trends.slice(0, 5).map((trend: Trend, idx: number) => (
            <div key={trend.id} className="group transition-all">
              <div className="p-4 flex items-center justify-between transition-colors hover:bg-muted/30 border-l-4 border-transparent">
                <div className="flex items-center gap-4">
                  <span className="text-[10px] font-black font-mono text-primary/40 bg-primary/5 w-6 h-6 rounded-lg flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div>
                    <h4 className="font-bold text-xs text-foreground group-hover:text-primary transition-colors">{trend.topic}</h4>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[9px] text-muted-foreground font-bold flex items-center gap-1 bg-muted/50 px-1.5 py-0.5 rounded-md border border-border/50">
                        <Globe size={10} className="text-primary/60" />
                        {trend.source.toUpperCase()}
                      </span>
                      {trend.volume !== undefined && (
                        <span className="text-[9px] text-primary/70 font-black">
                          {t('volume', { count: trend.volume.toLocaleString() })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                <button
                  className="p-1.5 hover:bg-primary/10 text-primary rounded-lg transition-all"
                  onClick={(e) => {
                    e.stopPropagation();
                    const baseUrl = locale === 'ar' ? '/ar' : '/en';
                    window.location.href = `${baseUrl}/dashboard/articles/new?title=${encodeURIComponent(trend.topic)}&tag=${encodeURIComponent(trend.topic)}`;
                  }}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TrendingNowWidget;
