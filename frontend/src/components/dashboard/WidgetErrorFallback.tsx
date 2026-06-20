'use client';

import { AlertCircle, RefreshCcw } from 'lucide-react';
import React from 'react';

interface WidgetErrorFallbackProps {
  error?: Error | string;
  onRetry?: () => void;
}

const WidgetErrorFallback: React.FC<WidgetErrorFallbackProps> = ({ error, onRetry }) => {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-4 animate-in fade-in zoom-in duration-300">
      <div className="p-4 bg-destructive/10 text-destructive rounded-full">
        <AlertCircle size={32} />
      </div>
      <div className="space-y-2">
        <h3 className="text-lg font-bold text-foreground">
          {typeof error === 'string' ? error : (error?.message || 'Failed to load widget')}
        </h3>
        <p className="text-sm text-muted-foreground max-w-[200px] mx-auto">
          Something went wrong while fetching data for this widget.
        </p>
      </div>
      {onRetry && (
        <button 
          onClick={onRetry}
          className="flex items-center gap-2 px-4 py-2 bg-muted hover:bg-muted/80 rounded-xl text-xs font-bold transition-all active:scale-95"
        >
          <RefreshCcw size={14} />
          <span>Retry</span>
        </button>
      )}
    </div>
  );
};

export default WidgetErrorFallback;
