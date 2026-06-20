'use client';

import { motion } from 'framer-motion';
import { Target, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { useMemo } from 'react';

import { normalizeArabic } from '@/utils/arabic-utils';

interface KeywordDensityWidgetProps {
  content: string;
  focusKeyword: string;
}

export default function KeywordDensityWidget({ content, focusKeyword }: KeywordDensityWidgetProps) {
  const stats = useMemo(() => {
    if (!focusKeyword || !content) return { count: 0, density: 0, status: 'neutral' };

    const cleanContent = normalizeArabic(content.replace(/<[^>]*>/g, ''));
    const cleanKeyword = normalizeArabic(focusKeyword);
    
    // Escaping regex but keeping it Arabic-safe
    const escapedKeyword = cleanKeyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedKeyword})`, 'gi');
    const matches = cleanContent.match(regex);
    const count = matches ? matches.length : 0;
    
    const words = cleanContent.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const density = wordCount > 0 ? (count / wordCount) * 100 : 0;

    let status: 'low' | 'good' | 'high' | 'neutral' = 'good';
    if (density === 0) status = 'neutral';
    else if (density < 0.5) status = 'low';
    else if (density > 3) status = 'high';

    return { count, density: parseFloat(density.toFixed(2)), status, wordCount };
  }, [content, focusKeyword]);

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'high':
        return { 
          color: 'text-red-500', 
          bg: 'bg-red-500/10', 
          border: 'border-red-500/20',
          icon: <AlertTriangle size={14} />,
          label: 'حشو نصوص (مرتفع جداً)' 
        };
      case 'low':
        return { 
          color: 'text-amber-500', 
          bg: 'bg-amber-500/10', 
          border: 'border-amber-500/20',
          icon: <Info size={14} />,
          label: 'منخفض (تحتاج لزيادة التركيز)' 
        };
      case 'good':
        return { 
          color: 'text-emerald-500', 
          bg: 'bg-emerald-500/10', 
          border: 'border-emerald-500/20',
          icon: <CheckCircle2 size={14} />,
          label: 'مثالي' 
        };
      default:
        return { 
          color: 'text-muted-foreground', 
          bg: 'bg-white/5', 
          border: 'border-white/10',
          icon: <Target size={14} />,
          label: 'أدخل كلمة مفتاحية للتحليل' 
        };
    }
  };

  const config = getStatusConfig(stats.status);

  return (
    <div className="space-y-4">
      <div className={`p-4 rounded-2xl border ${config.border} ${config.bg} transition-all duration-500 shadow-sm`}>
        <div className="flex items-center justify-between mb-3">
          <div className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest ${config.color}`}>
            {config.icon}
            <span>كثافة الكلمات</span>
          </div>
          <span className={`text-xs font-black ${config.color}`}>{stats.density}%</span>
        </div>

        <div className="relative h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(stats.density * 25, 100)}%` }}
            className={`absolute inset-y-0 left-0 rounded-full ${stats.status === 'high' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : stats.status === 'good' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-amber-500'}`}
          />
        </div>

        <p className={`mt-3 text-[11px] font-bold ${config.color} flex items-center gap-1.5`}>
           {config.label}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl">
           <span className="text-[9px] font-black text-muted-foreground uppercase block mb-1">العدد</span>
           <span className="text-sm font-black text-white">{stats.count}</span>
        </div>
        <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl">
           <span className="text-[9px] font-black text-muted-foreground uppercase block mb-1">الكلمة</span>
           <span className="text-sm font-black text-primary truncate max-w-full">
             {focusKeyword || '—'}
           </span>
        </div>
      </div>
    </div>
  );
}
