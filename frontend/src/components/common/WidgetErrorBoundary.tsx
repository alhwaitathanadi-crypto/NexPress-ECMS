'use client';

import { useQueryErrorResetBoundary } from '@tanstack/react-query';
import React from 'react';
import { ErrorBoundary, FallbackProps } from 'react-error-boundary';

import { ApiError } from '@/services/api';

// ── Props Interface ──────────────────────────────
interface WidgetErrorBoundaryProps {
  children: React.ReactNode;
  widgetName?: string;
}

// ── Fallback Component ───────────────────────────
const WidgetFallback = ({
  error,
  resetErrorBoundary,
}: FallbackProps) => {
  const isApiError = error instanceof ApiError;
  const is500 = isApiError && error.status >= 500;
  const is404 = isApiError && error.status === 404;
  const isNetwork = isApiError && error.status === 0;
  const errorMessage = error instanceof Error ? error.message : 'Unknown error';

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-card/50 backdrop-blur-sm rounded-3xl border border-dashed border-border h-full min-h-[200px] animate-fade-in">
      <div className="w-12 h-12 bg-destructive/10 rounded-2xl flex items-center justify-center text-destructive mb-4">
        <span className="text-2xl" role="img" aria-label="warning">⚠️</span>
      </div>

      <h3 className="text-lg font-black tracking-tight mb-2">
        {is500 && 'تعذر تحميل البيانات'}
        {is404 && 'البيانات غير متوفرة'}
        {isNetwork && 'لا يوجد اتصال بالشبكة'}
        {!is500 && !is404 && !isNetwork && 'حدث خطأ غير متوقع'}
      </h3>

      <p className="text-sm text-muted-foreground max-w-[250px] mb-6 leading-relaxed">
        {is500 && 'يرجى المحاولة لاحقاً أو التواصل مع الدعم الفني'}
        {is404 && 'لم يتم العثور على البيانات المطلوبة'}
        {isNetwork && 'يرجى التحقق من اتصالك بالإنترنت'}
        {!is500 && !is404 && !isNetwork && (errorMessage || 'فشل تحميل محتوى هذا القسم')}
      </p>

      {/* Don't show retry button for non-transient 500 errors or 404s */}
      {!is500 && !is404 && (
        <button
          onClick={resetErrorBoundary}
          className="px-6 py-2 bg-primary text-primary-foreground rounded-xl text-xs font-bold shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
        >
          <span>🔄</span>
          إعادة المحاولة
        </button>
      )}
    </div>
  );
};

// ── Main Component ───────────────────────────────
export const WidgetErrorBoundary = ({
  children,
  widgetName,
}: WidgetErrorBoundaryProps) => {
  const { reset } = useQueryErrorResetBoundary();

  return (
    <ErrorBoundary
      onReset={reset}
      fallbackRender={WidgetFallback}
      onError={(error) => {
        console.error(
          `[WidgetErrorBoundary] ${widgetName ?? 'Unknown'}:`,
          error
        );
      }}
    >
      {children}
    </ErrorBoundary>
  );
};

export default WidgetErrorBoundary;
