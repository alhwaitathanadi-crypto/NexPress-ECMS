'use client';

import { useTranslations, useLocale } from 'next-intl';
import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell, 
  LabelList
} from 'recharts';

import { useWidgetData } from '@/hooks/useWidgetData';
import { WIDGET_PLACEHOLDERS } from '@/constants/widgetPlaceholders';

import WidgetSkeleton from '../WidgetSkeleton';

interface BarPoint {
  name: string;
  count: number;
  color: string;
}

interface RawCategoryData {
  name: string;
  count: string | number;
}

interface TooltipPayloadEntry {
  color: string;
  value: number | string;
  name?: string;
  payload: BarPoint;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (!active || !payload?.length || !payload[0]) return null;
  const data = payload[0].payload;
  return (
    <div className="glass-tooltip px-4 py-3 font-sans bg-white/80 dark:bg-slate-900/80 backdrop-blur border border-border shadow-xl rounded-xl">
      <p className="text-xs text-muted-foreground mb-1">{data.name || label}</p>
      {payload.map((entry, idx) => (
        <p key={idx} className="text-sm font-black" style={{ color: entry.color }}>
          {entry.value}
        </p>
      ))}
    </div>
  );
};

const BarChartWidget: React.FC = () => {
  const t = useTranslations('Dashboard');
  const locale = useLocale();

  const { data, loading, error, refetch } = useWidgetData<BarPoint[]>({
    endpoint: '/articles/stats/charts',
    placeholderData: WIDGET_PLACEHOLDERS.list as any,
    transform: (raw: unknown) => {
      const typedRaw = raw as { articlesByCategory?: RawCategoryData[] };
      return (typedRaw?.articlesByCategory || []).map((d) => ({ 
        name: d.name, 
        count: typeof d.count === 'string' ? parseInt(d.count, 10) : (d.count as number), 
        color: '#10b981' 
      }));
    }
  });

  if (loading) return <WidgetSkeleton />;

  const chartData = data || [];

  return (
    <div className="h-full flex flex-col p-4 pt-0">
      <div className="flex-1 min-h-0" dir="ltr">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} interval={0} />
              <YAxis 
                stroke="#94a3b8" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false} 
                allowDecimals={false} 
                orientation={locale === 'ar' ? 'right' : 'left'} 
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" radius={[10, 10, 0, 0]} barSize={40} minPointSize={4}>
                {chartData.map((_entry, index) => (
                  <Cell key={`bar-${index}`} fill={chartData[index]?.color ?? '#8b5cf6'} />
                ))}
                <LabelList 
                  dataKey="count" 
                  position="top" 
                  style={{ fill: 'var(--muted-foreground)', fontSize: 11, fontWeight: 'var(--font-bold)' }} 
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground text-sm italic opacity-50 font-sans">
            {t('charts.noDataSimple')}
          </div>
        )}
      </div>
    </div>
  );
};

export default BarChartWidget;
