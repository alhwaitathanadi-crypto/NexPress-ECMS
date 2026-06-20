"use client";

import { motion } from 'framer-motion';
import { 
  Eye, 
  Copy, 
  CheckCircle2, 
  Trash2, 
  ImageIcon, 
  User, 
  Calendar,
  MoreVertical
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { useState } from 'react';

import StatusBadge from '@/components/articles/StatusBadge';
import { cn } from '@/lib/utils';
import { Article } from '@/types/article.types';
import { formatDate, formatTime } from '@/utils/date';
import { formatNumber } from '@/utils/number';

interface ArticleCardProps {
  article: Article;
  onDelete: (id: string, title: string) => void;
  onStatusUpdate: (id: string, newStatus: string) => void;
  onCopyLink: (id: string) => void;
  canEdit: boolean;
  canDelete: boolean;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
}

export default function ArticleCard({
  article,
  onDelete,
  onStatusUpdate,
  onCopyLink,
  canEdit,
  canDelete,
  isSelected,
  onToggleSelect
}: ArticleCardProps) {
  const t = useTranslations('Articles');
  const locale = useLocale();
  const [showActions, setShowActions] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "relative bg-card border rounded-2xl overflow-hidden transition-all duration-300 group",
        isSelected ? "border-primary ring-1 ring-primary/20 bg-primary/5 shadow-lg" : "border-border hover:border-border/80 shadow-sm"
      )}
    >
      {/* Selection Checkbox (Top Left) */}
      <div className="absolute top-3 left-3 z-10">
        <input
          type="checkbox"
          className="w-5 h-5 rounded-lg border-white/20 bg-black/40 text-primary focus:ring-primary backdrop-blur-md transition-all cursor-pointer"
          checked={isSelected}
          onChange={() => onToggleSelect(article.id)}
        />
      </div>

      <div className="flex flex-col h-full">
        {/* Featured Image */}
        <div className="relative aspect-video w-full overflow-hidden bg-muted">
          {article.featuredImage ? (
            <Image
              src={article.featuredImage}
              alt={article.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground/30">
              <ImageIcon size={40} />
            </div>
          )}
          
          {/* Status Badge (Top Right) Overlay */}
          <div className="absolute top-3 right-3">
            <StatusBadge 
              status={article.status} 
              variant="high-contrast"
              isScheduled={!!article.scheduledFor} 
              scheduledAt={article.scheduledFor ? formatTime(article.scheduledFor) : undefined} 
            />
          </div>

          {/* Views Overlay (Bottom Right) */}
          <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg text-[10px] font-black text-emerald-400 border border-white/10 flex items-center gap-1">
            <Eye size={12} /> {formatNumber(article.views)}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex-1 flex flex-col gap-3">
          <div className="flex justify-between items-start gap-2">
            {article.category && (
              <span 
                className="text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider"
                style={{ backgroundColor: `${article.category.color}20`, color: article.category.color }}
              >
                {article.category.name}
              </span>
            )}
            <span className="text-[10px] text-muted-foreground font-medium flex items-center gap-1">
              <Calendar size={10} /> {formatDate(article.createdAt)}
            </span>
          </div>

          <Link
            href={`/dashboard/articles/${article.id}/edit`}
            className="font-black text-lg leading-tight hover:text-primary transition-colors line-clamp-2"
          >
            {article.title}
          </Link>

          <div className="flex items-center gap-2 mt-auto pt-2 border-t border-border/50">
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <User size={12} />
            </div>
            <span className="text-[11px] font-bold text-muted-foreground truncate">
              {article.authorRef?.name || article.author?.fullName || '—'}
            </span>
            
            <button 
              onClick={() => setShowActions(!showActions)}
              className="ml-auto p-1.5 hover:bg-muted rounded-lg transition-all text-muted-foreground"
            >
              <MoreVertical size={16} />
            </button>
          </div>
        </div>

        {/* Quick Actions Drawer/Panel */}
        <div className={cn(
          "bg-muted/80 backdrop-blur-md border-t border-border/50 p-3 grid grid-cols-4 gap-2 transition-all duration-300",
          showActions ? "min-h-[50px] opacity-100 translate-y-0" : "h-0 opacity-0 translate-y-full overflow-hidden p-0"
        )}>
           <Link 
            href={`/dashboard/articles/${article.id}`}
            target="_blank"
            className="flex flex-col items-center justify-center gap-1 p-2 rounded-xl hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all"
          >
            <Eye size={18} />
            <span className="text-[9px] font-black uppercase tracking-tighter">{t('actions.view')}</span>
          </Link>

          {canEdit && (
            <button 
              onClick={() => onCopyLink(article.id)}
              className="flex flex-col items-center justify-center gap-1 p-2 rounded-xl hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all"
            >
              <Copy size={18} />
              <span className="text-[9px] font-black uppercase tracking-tighter">{t('actions.copyLink')}</span>
            </button>
          )}

          {(article.status === 'PENDING_REVIEW' || article.status === 'APPROVED' || article.status === 'DRAFT') && canEdit && (
            <button 
              onClick={() => onStatusUpdate(article.id, 'PUBLISHED')}
              className="flex flex-col items-center justify-center gap-1 p-2 rounded-xl hover:bg-emerald-500/10 text-muted-foreground hover:text-emerald-500 transition-all"
            >
              <CheckCircle2 size={18} />
              <span className="text-[9px] font-black uppercase tracking-tighter">{t('actions.quickPublish')}</span>
            </button>
          )}

          {canDelete && (
            <button 
              onClick={() => onDelete(article.id, article.title)}
              className="flex flex-col items-center justify-center gap-1 p-2 rounded-xl hover:bg-red-500/10 text-muted-foreground hover:text-red-500 transition-all"
            >
              <Trash2 size={18} />
              <span className="text-[9px] font-black uppercase tracking-tighter">{t('actions.delete')}</span>
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
