"use client";

import React from 'react';

import { useSite } from '@/context/SiteContext';
import { cn } from '@/lib/utils';

interface BrandingLogoProps {
  className?: string;
  hideName?: boolean;
}

export function BrandingLogo({ className, hideName = false }: BrandingLogoProps) {
  const { site, loading } = useSite();

  if (loading || !site) {
    return (
      <div className={cn("flex items-center gap-3 animate-pulse", className)}>
        <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800" />
        {!hideName && <div className="h-6 w-24 bg-slate-200 dark:bg-slate-800 rounded-lg" />}
      </div>
    );
  }

  const { logo, name } = site;

  // 1. Custom Logo Hierarchy
  if (logo) {
    return (
      <div className={cn("flex items-center", className)}>
         <img src={logo} alt={name || 'Logo'} className="h-10 w-auto object-contain max-w-[140px]" />
      </div>
    );
  }

  // 2. Fallback: Site Name (Text) + Mini Icon NexPress
  return (
    <div className={cn("flex items-center gap-3 group shrink-0", className)}>
      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-indigo-600 flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform" aria-hidden="true">
        <span className="text-white font-black text-xl">{name ? name.charAt(0).toUpperCase() : 'N'}</span>
      </div>
      {!hideName && (
        <span className="text-xl font-black tracking-tight text-foreground hidden sm:block">
           {name || 'NexPress'}
        </span>
      )}
    </div>
  );
}
