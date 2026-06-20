'use client';

import { useTranslations, useLocale } from 'next-intl';
import React from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';

import { useWidgetData } from '@/hooks/useWidgetData';
import { formatDate } from '@/utils/date';
import { WIDGET_PLACEHOLDERS } from '@/constants/widgetPlaceholders';

import WidgetSkeleton from '../WidgetSkeleton';

interface ChartPoint {
  date: string;
  count: number;
}

interface RawChartData {
  date: string;
  count: string | number;
}

interface TooltipPayloadEntry {
  color: string;
  value: number | string;
  name?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-tooltip px-4 py-3 font-sans bg-white/80 dark:bg-slate-900/80 backdrop-blur border border-border shadow-xl rounded-xl">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      {payload.map((entry, idx) => (
        <p key={idx} className="text-sm font-black" style={{ color: entry.color }}>
          {entry.value}
        </p>
      ))}
    </div>
  );
};

const AreaChartWidget: React.FC = () => {
  const t = useTranslations('Dashboard');
  const locale = useLocale();

  const { data, loading, refetch } = useWidgetData<ChartPoint[]>({
    endpoint: '/articles/stats/charts',
    placeholderData: WIDGET_PLACEHOLDERS.chart.datasets as any,
    transform: (raw: unknown) => {
      const typedRaw = raw as { articlesByDay?: RawChartData[] };
      return (typedRaw?.articlesByDay || []).map((d) => ({ 
        date: formatDate(d.date), 
        count: typeof d.count === 'string' ? parseInt(d.count, 10) : (d.count as number)
      }));
    }
  });

  if (loading) return <WidgetSkeleton />;

  const chartData = data || [];

  return (
    <div className="h-full flex flex-col p-4">
      <div className="flex-1 min-h-0" dir="ltr">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis 
                stroke="#94a3b8" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false} 
                allowDecimals={false} 
                orientation={locale === 'ar' ? 'right' : 'left'} 
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="count"
                stroke="#6366f1"
                strokeWidth={3}
                fill="url(#areaGradient)"
                dot={{ r: 4, fill: '#6366f1', strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#6366f1', stroke: '#fff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground text-sm font-sans italic opacity-50">
            {t('charts.noData')}
          </div>
        )}
      </div>
    </div>
  );
};

export default AreaChartWidget;
