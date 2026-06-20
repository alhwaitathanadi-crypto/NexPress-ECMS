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
  Cell
} from 'recharts';

import { useWidgetData } from '@/hooks/useWidgetData';

import WidgetSkeleton from '../WidgetSkeleton';

interface EngagementPoint {
  name: string;
  count: number;
}

interface RawEngagementData {
  name: string;
  count: string | number;
}

interface TooltipPayloadEntry {
  color: string;
  value: number | string;
  name?: string;
  dataKey?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (!active || !payload?.length || !payload[0]) return null;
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

const EngagementWidget: React.FC = () => {
  const t = useTranslations('Dashboard');
  const locale = useLocale();

  const { data, loading, error, refetch } = useWidgetData<EngagementPoint[]>({
    endpoint: '/articles/stats/charts',
    transform: (raw: unknown) => {
      const typedRaw = raw as { engagementBySource?: RawEngagementData[] };
      return (typedRaw?.engagementBySource || []).map((d) => ({ 
        name: d.name, 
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
            <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
              <XAxis type="number" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} hide />
              <YAxis 
                dataKey="name" 
                type="category" 
                stroke="#94a3b8" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false} 
                width={80}
                orientation={locale === 'ar' ? 'right' : 'left'} 
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" radius={[0, 10, 10, 0]} barSize={20}>
                {chartData.map((_entry, index) => (
                  <Cell key={`bar-${index}`} fill={index % 2 === 0 ? '#6366f1' : '#818cf8'} />
                ))}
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

export default EngagementWidget;
