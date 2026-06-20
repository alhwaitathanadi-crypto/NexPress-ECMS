'use client';

import { useTranslations } from 'next-intl';
import React from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

import { useWidgetData } from '@/hooks/useWidgetData';
import { WIDGET_PLACEHOLDERS } from '@/constants/widgetPlaceholders';

import WidgetSkeleton from '../WidgetSkeleton';

const STATUS_COLORS: Record<string, string> = {
  'PUBLISHED': '#10b981',
  'DRAFT': '#94a3b8',
  'PENDING_REVIEW': '#f59e0b',
  'SCHEDULED': '#6366f1',
  'REJECTED': '#ef4444'
};

interface PiePoint {
  name: string;
  value: number;
  color: string;
}

interface RawStatusData {
  status: string;
  count: string | number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ 
    value: number | string; 
    name: string; 
    color: string; 
    payload: { color?: string; name?: string };
    fill?: string;
  }>;
  unit?: string;
}

const CustomTooltip = ({ active, payload, unit }: CustomTooltipProps) => {
  if (!active || !payload?.length || !payload[0]) return null;
  return (
    <div className="glass-tooltip px-4 py-3 font-sans bg-white/80 dark:bg-slate-900/80 backdrop-blur border border-border shadow-xl rounded-xl">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: payload[0].payload.color || payload[0].color || payload[0].fill }} />
        <p className="text-xs text-muted-foreground">{payload[0].name}</p>
      </div>
      <p className="text-sm font-black mt-1">
        {payload[0].value} {unit || ''}
      </p>
    </div>
  );
};

const PieChartWidget: React.FC = () => {
  const t = useTranslations('Dashboard');

  const { data, loading, error, refetch } = useWidgetData<PiePoint[]>({
    endpoint: '/articles/stats/charts',
    placeholderData: WIDGET_PLACEHOLDERS.list as any,
    transform: (raw: unknown) => {
      const typedRaw = raw as { articlesByStatus?: RawStatusData[] };
      return (typedRaw?.articlesByStatus || []).map((d) => ({ 
        name: d.status, 
        value: typeof d.count === 'string' ? parseInt(d.count, 10) : (d.count as number),
        color: STATUS_COLORS[d.status] || '#6366f1'
      }));
    }
  });

  if (loading) return <WidgetSkeleton />;

  const chartData = data || [];

  return (
    <div className="h-full flex flex-col justify-center p-4 pt-0">
      <div className="flex-1 flex flex-col justify-center" dir="ltr">
        {chartData.length > 0 ? (
          <>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie 
                    data={chartData} 
                    cx="50%" 
                    cy="50%" 
                    innerRadius={60} 
                    outerRadius={80} 
                    paddingAngle={4} 
                    dataKey="value" 
                    stroke="none"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip unit={t('units.article')} />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-6">
              {chartData.map((item, i) => (
                <div key={i} className="flex items-center gap-2 p-2 rounded-xl bg-muted/30 border border-border/50">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-xs font-bold truncate flex-1">{item.name}</span>
                  <span className="text-xs font-extrabold font-sans opacity-60">{item.value}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground text-xs italic opacity-50">
            {t('charts.noDataSimple')}
          </div>
        )}
      </div>
    </div>
  );
};

export default PieChartWidget;
