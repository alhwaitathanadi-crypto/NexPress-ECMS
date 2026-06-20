'use client';

import { WifiOff, Home, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';

/**
 * OfflinePage: Displayed when the PWA is unable to fetch content and the cache is empty.
 * Features a premium design consistent with the News Dashboard.
 */
export default function OfflinePage() {
  const common = useTranslations('Common');
  const locale = useLocale();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-background animate-fade-in">
      {/* Visual Indicator */}
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-primary/10 blur-3xl rounded-full scale-150 animate-pulse" />
        <div className="relative p-8 bg-card border border-border rounded-3xl shadow-2xl">
          <WifiOff size={64} className="text-primary animate-bounce-subtle" />
        </div>
      </div>

      {/* Content */}
      <div className="max-w-md space-y-4">
        <h1 className="text-4xl font-black tracking-tighter text-foreground">
          {common('offlineTitle') || 'You are offline'}
        </h1>
        <p className="text-muted-foreground font-medium leading-relaxed">
          {common('offlineDescription') || 'It looks like you have lost your connection. We will keep your work safe and sync it as soon as you are back online.'}
        </p>
      </div>

      {/* Actions */}
      <div className="mt-12 flex flex-col sm:flex-row gap-4">
        <button 
          onClick={() => window.location.reload()}
          className="flex items-center gap-2 px-8 py-3 bg-primary text-primary-foreground rounded-2xl font-black text-sm transition-all hover:scale-105 active:scale-95 shadow-xl shadow-primary/20"
        >
          <RefreshCw size={18} />
          <span>{common('retry') || 'Try Again'}</span>
        </button>
        
        <Link 
          href={`/${locale}/dashboard`}
          className="flex items-center gap-2 px-8 py-3 bg-muted text-muted-foreground rounded-2xl font-black text-sm transition-all hover:bg-muted/80"
        >
          <Home size={18} />
          <span>{common('dashboard') || 'Go to Dashboard'}</span>
        </Link>
      </div>

      {/* Persistence Note */}
      <div className="mt-16 p-6 bg-card/50 border border-border/50 rounded-2xl max-w-sm backdrop-blur-sm">
        <p className="text-xs text-muted-foreground italic leading-loose">
          🛡️ <span className="font-bold">Pro-Tip:</span> Your changes are protected by our local persistence engine. Feel free to continue editing, and we will sync automatically.
        </p>
      </div>
    </div>
  );
}
