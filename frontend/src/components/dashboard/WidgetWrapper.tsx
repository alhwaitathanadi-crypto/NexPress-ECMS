'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { 
  ArrowUp, 
  ArrowDown, 
  ChevronUp, 
  ChevronDown, 
  X, 
  GripVertical,
  LucideIcon 
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import React, { ReactNode, memo, useCallback } from 'react';

import WidgetErrorBoundary from '@/components/common/WidgetErrorBoundary';
import { cn } from '@/lib/utils';

interface WidgetWrapperProps {
  id: string;
  title: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  children: ReactNode;
  onRemove: (id: string) => void;
  onToggleCollapse: (id: string) => void;
  onMove: (id: string, direction: 'up' | 'down') => void;
  isCollapsed: boolean;
  className?: string;
  showDragHandle?: boolean;
}

const WidgetWrapper: React.FC<WidgetWrapperProps> = memo(({
  id,
  title,
  icon: Icon,
  iconBg,
  iconColor,
  children,
  onRemove,
  onToggleCollapse,
  onMove,
  isCollapsed,
  className,
  showDragHandle = true,
}) => {
  const locale = useLocale();
  const t = useTranslations('Dashboard');

  const handleMoveUp = useCallback(() => onMove(id, 'up'), [id, onMove]);
  const handleMoveDown = useCallback(() => onMove(id, 'down'), [id, onMove]);
  const handleToggle = useCallback(() => onToggleCollapse(id), [id, onToggleCollapse]);
  const handleRemove = useCallback(() => onRemove(id), [id, onRemove]);

  return (
    <div 
      className={cn(
        "card-flexible animate-fade-in-up group relative flex flex-col h-full", 
        className
      )} 
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      data-widget-id={id}
      role="region"
      aria-label={t(`widgets.${title}`) || title}
    >
      <div className={cn(
        "flex items-center justify-between",
        isCollapsed ? "p-xl" : "p-xl mb-0"
      )}>
        <h2 className="flex items-center gap-3">
          <div className={cn("p-2 rounded-lg transition-transform group-hover:scale-110", iconBg)}>
            <Icon size={18} className={iconColor} />
          </div>
          <span className="text-sm font-black tracking-tight">
            {t(`widgets.${title}`) || title}
          </span>
        </h2>
        
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={handleMoveUp}
            aria-label="Move widget up"
            title="Move up"
            className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowUp size={12} />
          </button>
          <button 
            onClick={handleMoveDown}
            aria-label="Move widget down"
            title="Move down"
            className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowDown size={12} />
          </button>
          <button 
            onClick={handleToggle}
            aria-label={isCollapsed ? "Expand widget" : "Collapse widget"}
            title={isCollapsed ? "Expand" : "Collapse"}
            className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-primary transition-colors"
          >
             {isCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </button>
          <button 
            onClick={handleRemove}
            aria-label="Remove widget"
            title="Remove"
            className="p-1 hover:bg-destructive/10 rounded text-muted-foreground hover:text-destructive transition-colors"
          >
             <X size={12} />
          </button>
          {showDragHandle && (
            <div 
              className="drag-handle cursor-grab active:cursor-grabbing p-1 hover:bg-muted/50 rounded"
              aria-label="Drag to reorder"
            >
              <GripVertical size={14} className="text-muted-foreground/30" />
            </div>
          )}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.04, 0.62, 0.23, 0.98] }}
            className="flex-1 min-h-0 overflow-hidden"
          >
             <WidgetErrorBoundary widgetName={t(`widgets.${title}`) || title}>
               <div className="h-full">
                 {children}
               </div>
             </WidgetErrorBoundary>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

WidgetWrapper.displayName = 'WidgetWrapper';

export default WidgetWrapper;
