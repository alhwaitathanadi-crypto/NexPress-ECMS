"use client";

import { CalendarClock } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';
import { formatDate } from '@/utils/date';

type ArticleStatus = 'PUBLISHED' | 'APPROVED' | 'DRAFT' | 'PENDING_REVIEW' | 'REJECTED';

type BadgeVariant = 'default' | 'high-contrast';

interface StatusBadgeProps {
  status: ArticleStatus | string;
  isScheduled?: boolean;
  scheduledAt?: string;
  variant?: BadgeVariant;
  className?: string;
}

export default function StatusBadge({ 
  status, 
  isScheduled, 
  scheduledAt, 
  variant = 'default',
  className 
}: StatusBadgeProps) {
  const t = useTranslations('Articles');

  const isHighContrast = variant === 'high-contrast';

  const STATUS_CONFIG: Record<string, { styles: string; label: string }> = {
    PUBLISHED: {
      styles: isHighContrast 
        ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm shadow-emerald-500/20' 
        : 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
      label: t('statuses.published')
    },
    APPROVED: {
      styles: isHighContrast
        ? 'bg-teal-600 text-white border-teal-700 shadow-sm shadow-teal-500/20'
        : 'bg-teal-500/10 text-teal-600 border-teal-500/20',
      label: t('statuses.approved')
    },
    DRAFT: {
      styles: isHighContrast
        ? 'bg-amber-600 text-white border-amber-700 shadow-sm shadow-amber-500/20'
        : 'bg-amber-500/10 text-amber-600 border-amber-500/20',
      label: t('statuses.draft')
    },
    PENDING_REVIEW: {
      styles: isHighContrast
        ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm shadow-indigo-500/20'
        : 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20',
      label: t('statuses.pending')
    },
    REJECTED: {
      styles: isHighContrast
        ? 'bg-red-600 text-white border-red-700 shadow-sm shadow-red-500/20'
        : 'bg-red-500/10 text-red-600 border-red-500/20',
      label: t('statuses.rejected')
    }
  };

  const currentConfig = (isScheduled && status !== 'PUBLISHED')
    ? { 
        styles: isHighContrast 
          ? 'bg-blue-600 text-white border-blue-700 shadow-sm shadow-blue-500/20'
          : 'bg-blue-500/10 text-blue-600 border-blue-500/20', 
        label: t('statuses.scheduled') 
      }
    : STATUS_CONFIG[status] || { 
        styles: isHighContrast
          ? 'bg-slate-700 text-white border-slate-800'
          : 'bg-slate-500/10 text-slate-600 border-slate-500/20', 
        label: status 
      };

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <span className={cn(
        "px-2.5 py-1 rounded-md text-[10px] font-black border transition-all duration-300 arabic-kerning",
        currentConfig.styles
      )}>
        {currentConfig.label}
      </span>
      {isScheduled && status !== 'PUBLISHED' && scheduledAt && (
        <span className="flex items-center gap-1 text-[9px] text-blue-600 mt-1 font-bold animate-pulse">
          <CalendarClock size={10} /> 
          {formatDate(scheduledAt)}
        </span>
      )}
    </div>
  );
}
