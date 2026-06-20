'use client';

import { useTranslations } from 'next-intl';
import React from 'react';
import { 
  ResponsiveContainer, 
  Tooltip, 
  XAxis, 
  YAxis, 
  ScatterChart, 
  Scatter, 
  ZAxis, 
  Cell 
} from 'recharts';

import { useWidgetData } from '@/hooks/useWidgetData';

import WidgetSkeleton from '../WidgetSkeleton';

interface HeatmapPoint {
  hour: string;
  day: string;
  value: number;
}

interface RawHeatmapData {
  hour: string;
  day: string;
  value: string | number;
}

const HeatmapWidget: React.FC = () => {
  const t = useTranslations('Dashboard');

  const { data, loading, error, refetch } = useWidgetData<HeatmapPoint[]>({
    endpoint: '/articles/stats/heatmap',
    transform: (raw: unknown) => {
      const typedRaw = raw as HeatmapPoint[] | { heatmap?: HeatmapPoint[] };
      const rawPoints = Array.isArray(typedRaw) ? typedRaw : (typedRaw?.heatmap || []);
      return rawPoints.map((d) => ({ 
        hour: d.hour, 
        day: d.day, 
        value: typeof d.value === 'string' ? parseInt(d.value, 10) : (d.value as number) 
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
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <XAxis 
                dataKey="hour" 
                name="Hour" 
                stroke="#64748b" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
                interval={3}
              />
              <YAxis 
                dataKey="day" 
                name="Day" 
                stroke="#64748b" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
              />
              <ZAxis type="number" dataKey="value" range={[40, 450]} />
              <Tooltip 
                cursor={{ strokeDasharray: '3 3', stroke: 'rgba(255,255,255,0.1)' }} 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0]?.payload as HeatmapPoint | undefined;
                    if (!d) return null;
                    return (
                      <div className="glass-tooltip px-4 py-3 rounded-2xl border border-white/10 shadow-2xl bg-slate-900/90 backdrop-blur-xl">
                        <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-1">{d.day} • {d.hour}</p>
                        <p className="text-sm font-black text-white">{d.value} {t('units.view')}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Scatter data={chartData}>
                {chartData.map((entry, index) => {
                   const intensity = Math.min(entry.value / 100, 1);
                   const colorScale = [
                      '#e0e7ff', '#c7d2fe', '#a5b4fc', '#818cf8', 
                      '#6366f1', '#4f46e5', '#4338ca', '#3730a3'
                   ];
                   const color = colorScale[Math.floor(intensity * (colorScale.length - 1))] || colorScale[0];
                   
                   return (
                    <Cell 
                        key={`cell-${index}`} 
                        fill={color} 
                        fillOpacity={0.8}
                        className="transition-all hover:scale-125 cursor-pointer shadow-lg"
                        style={{ filter: `drop-shadow(0 0 4px ${color}40)` }}
                    />
                   );
                })}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground text-xs italic opacity-50">
            {t('charts.noDataSimple')}
          </div>
        )}
      </div>
    </div>
  );
};

export default HeatmapWidget;
