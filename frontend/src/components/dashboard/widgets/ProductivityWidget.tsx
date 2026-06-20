'use client';

import { useTranslations } from 'next-intl';
import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid 
} from 'recharts';

import { useWidgetData } from '@/hooks/useWidgetData';

import WidgetSkeleton from '../WidgetSkeleton';

interface ProductivityPoint {
  name: string;
  articles: number;
  views: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ 
    value: number | string; 
    name: string; 
    color: string; 
    dataKey: string;
  }>;
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-tooltip px-4 py-3 font-sans bg-white/80 dark:bg-slate-900/80 backdrop-blur border border-border shadow-xl rounded-xl">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      {payload.map((entry, idx) => (
        <p key={idx} className="text-sm font-black" style={{ color: entry.color }}>
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
};

const ProductivityWidget: React.FC = () => {
  const t = useTranslations('Dashboard');

  const { data, loading, error, refetch } = useWidgetData<ProductivityPoint[]>({
    endpoint: '/articles/stats/productivity',
  });

  if (loading) return <WidgetSkeleton />;

  const chartData = data || [];

  return (
    <div className="h-full flex flex-col p-4 pt-0">
      <div className="flex-1 min-h-0" dir="ltr">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
              <XAxis 
                dataKey="name" 
                stroke="#94a3b8" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false} 
                interval={0}
                angle={-45}
                textAnchor="end"
                height={40}
              />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="articles" 
                name={t('totalArticles')} 
                fill="#6366f1" 
                radius={[4, 4, 0, 0]} 
                barSize={20} 
              />
              <Bar 
                dataKey="views" 
                name={t('viewsToday') || 'Views'} 
                fill="#10b981" 
                radius={[4, 4, 0, 0]} 
                barSize={20} 
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground text-sm italic opacity-50 font-sans">
            {t('charts.noDataSimple')}
          </div>
        )}
      </div>
      
      <div className="mt-4 pt-4 border-t border-border/50 flex items-center justify-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-[#6366f1]" />
          <span className="text-[10px] font-bold text-muted-foreground uppercase">{t('totalArticles')}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-[#10b981]" />
          <span className="text-[10px] font-bold text-muted-foreground uppercase">{t('viewsToday')}</span>
        </div>
      </div>
    </div>
  );
};

export default ProductivityWidget;
