import { LucideIcon } from 'lucide-react';
import { useLocale } from 'next-intl';
import React from 'react';

import { cn } from '@/lib/utils';


interface Action {
  label: string;
  onClick?: () => void;
  icon?: LucideIcon;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  href?: string;
  target?: string;
  className?: string;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: Action; // Support single action
  actions?: Action[]; // Support multiple actions
  children?: React.ReactNode; // Support custom content
  className?: string;
  icon?: LucideIcon;
}

export default function PageHeader({ title, subtitle, action, actions, children, className, icon: HeaderIcon }: PageHeaderProps) {
  const locale = useLocale();
  const isRtl = locale === 'ar';

  const allActions = actions || (action ? [action] : []);

  return (
    <div className={cn(
      "flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8",
      isRtl ? "text-right" : "text-left",
      className
    )}>
      <div className="space-y-1 font-sans">
        <div className="flex items-center gap-3">
          {HeaderIcon && <HeaderIcon size={28} className="text-primary" />}
          <h1 className="text-3xl font-bold tracking-tight text-foreground transition-all duration-300">
            {title}
          </h1>
        </div>
        {subtitle && (
          <p className="text-muted-foreground text-sm md:text-base leading-relaxed max-w-2xl opacity-90 transition-opacity hover:opacity-100">
            {subtitle}
          </p>
        )}
      </div>
      {(allActions.length > 0 || children) && (
        <div className="flex items-center gap-3">
          {allActions.map((act, i) => {
            const Icon = act.icon;
            const content = (
              <>
                {Icon && <Icon size={18} className={isRtl ? "ml-2" : "mr-2"} />}
                <span>{act.label}</span>
              </>
            );

            const baseStyle = "inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-bold transition-all duration-300 shadow-lg shadow-black/10 active:scale-95";
            const variants = {
              primary: "bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-primary/20",
              secondary: "bg-white/5 border border-white/10 text-foreground hover:bg-white/10",
              outline: "bg-transparent border border-primary/50 text-primary hover:bg-primary/5",
              ghost: "hover:bg-white/5 text-muted-foreground hover:text-foreground"
            };

            const buttonClassName = cn(baseStyle, variants[act.variant || 'primary'], act.className);

            if (act.href) {
              return (
                <a key={i} href={act.href} target={act.target} className={buttonClassName}>
                  {content}
                </a>
              );
            }

            return (
              <button key={i} onClick={act.onClick} className={buttonClassName}>
                {content}
              </button>
            );
          })}
          {children}
        </div>
      )}
    </div>
  );
}
