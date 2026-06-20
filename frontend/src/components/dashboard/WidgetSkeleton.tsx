'use client';

import React from 'react';

import { cn } from '@/lib/utils';

interface WidgetSkeletonProps {
  className?: string;
}

const WidgetSkeleton: React.FC<WidgetSkeletonProps> = ({ className }) => {
  return (
    <div 
      className={cn("w-full h-full flex flex-col gap-4 animate-pulse p-4", className)}
      data-testid="widget-skeleton"
    >
      {/* Header Skeleton */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-muted rounded-xl" />
          <div className="w-32 h-6 bg-muted rounded-lg" />
        </div>
        <div className="flex gap-2">
          <div className="w-6 h-6 bg-muted rounded-md" />
          <div className="w-6 h-6 bg-muted rounded-md" />
        </div>
      </div>
      
      {/* Content Skeleton */}
      <div className="flex-1 w-full bg-muted/30 rounded-2xl" />
      
      {/* Optional Footer/Stats */}
      <div className="h-4 w-1/2 bg-muted rounded-lg mx-auto" />
    </div>
  );
};

export default WidgetSkeleton;
