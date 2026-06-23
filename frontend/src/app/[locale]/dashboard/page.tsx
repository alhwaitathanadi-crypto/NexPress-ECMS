"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, PlusCircle, ChevronDown, RotateCcw } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useTranslations, useLocale } from 'next-intl';
import { useEffect, useState, useMemo } from 'react';
import type { Layout, ResponsiveLayouts } from 'react-grid-layout';
import { Responsive, WidthProvider } from 'react-grid-layout/legacy';
import { useDebouncedCallback } from 'use-debounce';
import { ErrorBoundary } from 'react-error-boundary';

import WidgetSkeleton from '@/components/dashboard/WidgetSkeleton';
import WidgetWrapper from '@/components/dashboard/WidgetWrapper';
import WidgetErrorBoundary from '@/components/common/WidgetErrorBoundary';
import { WIDGET_REGISTRY } from '@/config/widget-config';
import { safeGetStorage, safeSetStorage, safeRemoveStorage } from '@/lib/storage';
import { cn } from '@/lib/utils';
import { LayoutsSchema } from '@/lib/validation';

// Standardized Dashboard Meta-Components

const ResponsiveGridLayout
 = WidthProvider(Responsive) as any;

// --- Types ---

interface BaseWidgetProps {
  id?: string;
  className?: string;
}

// --- Lazy-loaded Widgets ---

const AreaChartWidget = dynamic(() => import('@/components/dashboard/widgets/AreaChartWidget'), { loading: () => <WidgetSkeleton /> });
const PieChartWidget = dynamic(() => import('@/components/dashboard/widgets/PieChartWidget'), { loading: () => <WidgetSkeleton /> });
const BarChartWidget = dynamic(() => import('@/components/dashboard/widgets/BarChartWidget'), { loading: () => <WidgetSkeleton /> });
const HeatmapWidget = dynamic(() => import('@/components/dashboard/widgets/HeatmapWidget'), { loading: () => <WidgetSkeleton /> });
const ProductivityWidget = dynamic(() => import('@/components/dashboard/widgets/ProductivityWidget'), { loading: () => <WidgetSkeleton /> });
const EngagementWidget = dynamic(() => import('@/components/dashboard/widgets/EngagementWidget'), { loading: () => <WidgetSkeleton /> });
const RecentArticlesWidget = dynamic(() => import('@/components/dashboard/widgets/RecentArticlesWidget'), { loading: () => <WidgetSkeleton /> });
const StatsGrid = dynamic(() => import('@/components/dashboard/widgets/StatsGridV2'), { loading: () => <div className="h-32 bg-card/20 animate-pulse rounded-3xl" /> });
const SocialMediaWidget = dynamic(() => import('@/components/dashboard/widgets/SocialMediaWidget'), { loading: () => <WidgetSkeleton /> });
const TopArticlesWidget = dynamic(() => import('@/components/dashboard/widgets/TopArticlesWidget'), { loading: () => <WidgetSkeleton /> });
const TrendingNowWidget = dynamic(() => import('@/components/dashboard/widgets/TrendingNowWidget'), { loading: () => <WidgetSkeleton /> });
const MyTasksWidget = dynamic(() => import('@/components/dashboard/MyTasksWidget'), { loading: () => <WidgetSkeleton /> });

// Component Map for dynamic rendering
const WIDGET_COMPONENTS: Record<string, React.ComponentType<BaseWidgetProps>> = {
  'AREA_CHART': AreaChartWidget,
  'PIE_CHART': PieChartWidget,
  'BAR_CHART': BarChartWidget,
  'HEATMAP': HeatmapWidget,
  'PRODUCTIVITY': ProductivityWidget,
  'ENGAGEMENT': EngagementWidget,
  'RECENT_ARTICLES': RecentArticlesWidget,
  'STATS_GRID': StatsGrid,
  'SOCIAL_MEDIA': SocialMediaWidget,
  'TOP_ARTICLES': TopArticlesWidget,
  'TRENDING': TrendingNowWidget,
  'MY_TASKS': MyTasksWidget,
};

// Default layout configuration
const DEFAULT_LAYOUTS: ResponsiveLayouts = {
  lg: [
    { i: 'chart-area', x: 0, y: 0, w: 8, h: 8 },
    { i: 'chart-pie', x: 8, y: 0, w: 4, h: 8 },
    { i: 'chart-bar', x: 0, y: 8, w: 6, h: 7 },
    { i: 'productivity', x: 6, y: 8, w: 6, h: 7 },
    { i: 'heatmap', x: 0, y: 15, w: 9, h: 8 },
    { i: 'top-articles', x: 9, y: 15, w: 3, h: 8 },
    { i: 'my-tasks', x: 0, y: 23, w: 6, h: 8 },
    { i: 'social-media-stats', x: 6, y: 23, w: 6, h: 8 },
    { i: 'trending', x: 0, y: 31, w: 6, h: 8 },
    { i: 'peak-engagement', x: 6, y: 31, w: 6, h: 8 },
    { i: 'recent-articles', x: 0, y: 39, w: 12, h: 10 },
  ],
  md: [
    { i: 'chart-area', x: 0, y: 0, w: 6, h: 8 },
    { i: 'chart-pie', x: 6, y: 0, w: 4, h: 8 },
    { i: 'chart-bar', x: 0, y: 8, w: 5, h: 7 },
    { i: 'productivity', x: 5, y: 8, w: 5, h: 7 },
    { i: 'heatmap', x: 0, y: 15, w: 7, h: 8 },
    { i: 'top-articles', x: 7, y: 15, w: 3, h: 8 },
    { i: 'my-tasks', x: 0, y: 23, w: 5, h: 8 },
    { i: 'social-media-stats', x: 5, y: 23, w: 5, h: 8 },
    { i: 'trending', x: 0, y: 31, w: 5, h: 8 },
    { i: 'peak-engagement', x: 5, y: 31, w: 5, h: 8 },
    { i: 'recent-articles', x: 0, y: 39, w: 10, h: 10 },
  ],
  sm: [
    { i: 'chart-area', x: 0, y: 0, w: 6, h: 8 },
    { i: 'chart-pie', x: 0, y: 8, w: 6, h: 8 },
    { i: 'chart-bar', x: 0, y: 16, w: 6, h: 8 },
    { i: 'productivity', x: 0, y: 24, w: 6, h: 8 },
    { i: 'heatmap', x: 0, y: 32, w: 6, h: 8 },
    { i: 'top-articles', x: 0, y: 40, w: 6, h: 8 },
    { i: 'my-tasks', x: 0, y: 48, w: 6, h: 8 },
    { i: 'social-media-stats', x: 0, y: 56, w: 6, h: 8 },
    { i: 'trending', x: 0, y: 64, w: 6, h: 8 },
    { i: 'peak-engagement', x: 0, y: 72, w: 6, h: 8 },
    { i: 'recent-articles', x: 0, y: 80, w: 6, h: 8 },
  ],
  xs: [
    { i: 'chart-area', x: 0, y: 0, w: 4, h: 8 },
    { i: 'chart-pie', x: 0, y: 8, w: 4, h: 8 },
    { i: 'chart-bar', x: 0, y: 16, w: 4, h: 8 },
    { i: 'productivity', x: 0, y: 24, w: 4, h: 8 },
    { i: 'heatmap', x: 0, y: 32, w: 4, h: 8 },
    { i: 'top-articles', x: 0, y: 40, w: 4, h: 8 },
    { i: 'my-tasks', x: 0, y: 48, w: 4, h: 8 },
    { i: 'social-media-stats', x: 0, y: 56, w: 4, h: 8 },
    { i: 'trending', x: 0, y: 64, w: 4, h: 8 },
    { i: 'peak-engagement', x: 0, y: 72, w: 4, h: 8 },
    { i: 'recent-articles', x: 0, y: 80, w: 4, h: 8 },
  ],
};

import { useAuth } from '@/context/AuthContext';
import { Loader2 } from 'lucide-react';
import { useRouter, Link } from '@/i18n/navigation';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push('/login');
      return;
    }

    const role = (typeof user.role === 'string' ? user.role : user.role?.name)?.toUpperCase();
    if (role === 'ADMIN') router.push('/admin/dashboard');
    else if (role === 'EDITOR') router.push('/editor/dashboard');
    else if (role === 'JOURNALIST') router.push('/journalist/dashboard');
    else router.push('/viewer/home');
  }, [user, loading, router]);

  if (loading || !user) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" size={48} /></div>;

  return null;
}

export function DashboardContent({ role }: { role: string }) {
  const t = useTranslations('Dashboard');
  const locale = useLocale();

  // Layout & Widget State
  const [layouts, setLayouts] = useState<ResponsiveLayouts>(() => 
    safeGetStorage<ResponsiveLayouts>(`dashboard-layout-${role.toLowerCase()}-v1`, DEFAULT_LAYOUTS, LayoutsSchema as any)
  );

  const [collapsedWidgets, setCollapsedWidgets] = useState<Set<string>>(new Set());
  const [removedWidgets, setRemovedWidgets] = useState<Set<string>>(new Set());
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedCollapsed = safeGetStorage<string[]>(`dashboard-collapsed-${role.toLowerCase()}-v1`, []);
    const savedRemoved = safeGetStorage<string[]>(`dashboard-removed-${role.toLowerCase()}-v1`, []);
    setCollapsedWidgets(new Set(savedCollapsed));
    setRemovedWidgets(new Set(savedRemoved));

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAddMenu(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [role]);

  // Handlers
  const saveLayoutDebounced = useDebouncedCallback((all: ResponsiveLayouts) => {
    setLayouts(all);
    safeSetStorage('dashboard-layout-v80', all);
  }, 500);

  const onLayoutChange = (_current: Layout[], all: ResponsiveLayouts) => {
    saveLayoutDebounced(all);
  };

  const toggleCollapse = (id: string) => {
    setCollapsedWidgets(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      safeSetStorage('dashboard-collapsed-v80', [...next]);
      return next;
    });
  };

  const removeWidget = (id: string) => {
    setRemovedWidgets(prev => {
      const next = new Set(prev);
      next.add(id);
      safeSetStorage('dashboard-removed-v80', [...next]);
      return next;
    });
  };

  const restoreWidget = (id: string) => {
    setRemovedWidgets(prev => {
      const next = new Set(prev);
      next.delete(id);
      safeSetStorage('dashboard-removed-v80', [...next]);
      return next;
    });
  };

  const resetLayout = () => {
    safeRemoveStorage('dashboard-layout-v80');
    safeRemoveStorage('dashboard-collapsed-v80');
    safeRemoveStorage('dashboard-removed-v80');
    window.location.reload();
  };

  const moveWidget = (id: string, direction: 'up' | 'down') => {
    setLayouts(prev => {
      const updated: ResponsiveLayouts = {};
      Object.keys(prev).forEach(bp => {
        const current = [...(prev[bp] || [])];
        const idx = current.findIndex(w => w.i === id);
          if (idx !== -1) {
            const item = current[idx];
            if (item) {
              const currentY = item.y ?? 0;
              current[idx] = { 
                ...item,
                y: direction === 'up' ? Math.max(0, currentY - 5) : currentY + 5 
              };
            }
          }
        updated[bp] = current;
      });
      safeSetStorage('dashboard-layout-v80', updated);
      return updated;
    });
  };

  // Memoized derive of active widgets from registry
  const { user } = useAuth();
  const activeWidgets = useMemo(() => {
    const userPermissions = new Set([
      ...(user?.permissionsOverride || []),
      ...(user?.role && typeof user.role === 'object' 
        ? user.role.permissions.map((p: any) => typeof p === 'string' ? p : p.name) 
        : [])
    ]);
    const isSuperAdmin = userPermissions.has('all');

    return Object.entries(WIDGET_REGISTRY)
      .filter(([id, config]) => {
        if (removedWidgets.has(id)) return false;
        if (isSuperAdmin) return true;
        if (!config.permissions || config.permissions.length === 0) return true;
        return config.permissions.some(p => userPermissions.has(p));
      })
      .map(([id, config]) => ({
        id,
        config,
        WidgetComponent: WIDGET_COMPONENTS[config.type] || null,
      }));
  }, [removedWidgets, user]);

  const modulatedLayouts = useMemo(() => {
    const modulated: ResponsiveLayouts = {};
    const isAr = locale === 'ar';
    Object.keys(layouts).forEach(bp => {
      const colMap: Record<string, number> = { lg: 12, md: 10, sm: 6, xs: 4, xxs: 1 };
      const totalCols = colMap[bp] || 12;
      
      modulated[bp] = (layouts[bp] || [])
        .filter(w => !removedWidgets.has(w.i))
        .map(w => (collapsedWidgets.has(w.i) ? { ...w, h: 2, minH: 2 } : w));
    });
    return modulated;
  }, [layouts, removedWidgets, collapsedWidgets]);

  if (!mounted) return null;

  return (
    <div className="space-y-8 animate-fade-in" data-page="dashboard-orchestrator">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/50">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/hub" className="p-3 bg-primary/10 rounded-2xl text-primary hover:bg-primary/20 transition-all shadow-lg shadow-primary/5 group" title="View All Features">
              <LayoutDashboard size={24} className="group-hover:scale-110 transition-transform" aria-hidden="true" />
          </Link>
          <h1 className="text-3xl font-black tracking-tighter">{t('title')} </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <button 
              onClick={() => setShowAddMenu(!showAddMenu)} 
              className={cn(
                "font-bold py-2 px-6 rounded-xl text-xs flex items-center gap-2 transition-all shadow-lg",
                removedWidgets.size > 0 
                  ? "bg-primary text-primary-foreground shadow-primary/20" 
                  : "bg-muted text-muted-foreground hover:bg-muted/80 shadow-none border border-border"
              )}
              aria-expanded={showAddMenu}
              aria-haspopup="true"
            >
              <PlusCircle size={16} />
              <span>{t('addWidget')}</span>
              <ChevronDown size={14} className={cn("transition-transform", showAddMenu && "rotate-180")} />
            </button>
            <AnimatePresence>
              {showAddMenu && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute top-full mt-2 end-0 w-64 bg-card border border-border rounded-2xl shadow-2xl z-50 p-2">
                  {removedWidgets.size > 0 ? (
                    [...removedWidgets].map(id => (
                      <button 
                        key={id} 
                        onClick={() => { restoreWidget(id); setShowAddMenu(false); }} 
                        className="w-full flex items-center gap-3 px-4 py-2 hover:bg-muted text-sm font-bold rounded-lg p-2"
                        aria-label={`${t('restore')} ${t(`widgets.${id}`) || WIDGET_REGISTRY[id]?.defaultTitle}`}
                      >
                        <PlusCircle size={14} className="text-primary" />
                        <span className="truncate">{t(`widgets.${id}`) || WIDGET_REGISTRY[id]?.defaultTitle}</span>
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-8 text-center">
                      <p className="text-xs text-muted-foreground italic font-medium">{t('noRemovedWidgets') || 'All widgets are currently active'}</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link 
            href="/dashboard/hub"
            className="flex items-center gap-2 px-6 py-2 bg-card border border-border text-foreground hover:bg-muted transition-all rounded-xl shadow-lg font-bold text-sm"
          >
            <LayoutDashboard size={18} className="text-primary" />
            <span>{t('viewAllFeatures') || 'Platform Hub'}</span>
          </Link>

          <button 
            onClick={resetLayout} 
            className="flex items-center gap-2 px-4 py-2 text-muted-foreground hover:text-primary transition-all hover:bg-muted rounded-xl border border-border/50 font-bold text-sm" 
            aria-label={t('resetLayout') || 'Reset layout'}
          >
            <RotateCcw size={18} />
            <span>{t('resetLayout')}</span>
          </button>
        </div>
      </div>

      <WidgetErrorBoundary widgetName={t('statsGrid') || 'Stats Grid'}>
        <StatsGrid />
      </WidgetErrorBoundary>

      <div dir="ltr" className="w-full">
      <ResponsiveGridLayout
        key={locale}
        className="layout"
        layouts={modulatedLayouts}
        breakpoints={{ lg: 800, md: 600, sm: 400, xs: 200, xxs: 0 }}
        cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 1 }}
        rowHeight={45}
        draggableHandle=".drag-handle"
        onLayoutChange={onLayoutChange as any}
        margin={[20, 20]}
        isDraggable={true}
        isResizable={true}
        isRtl={locale === 'ar'}
        compactType="vertical"
      >
        {activeWidgets.map(({ id, config, WidgetComponent }) => (
          <div key={id}>
            <WidgetWrapper
              id={id}
              title={id}
              icon={config.icon}
              iconBg={config.iconBg ?? 'bg-primary/10'}
              iconColor={config.iconColor ?? 'text-primary'}
              isCollapsed={collapsedWidgets.has(id)}
              onRemove={removeWidget}
              onToggleCollapse={toggleCollapse}
              onMove={moveWidget}
            >
              {WidgetComponent ? <WidgetComponent id={id} /> : <div className="p-4 text-xs italic text-muted-foreground">Widget Not Found</div>}
            </WidgetWrapper>
          </div>
        ))}
      </ResponsiveGridLayout>
    </div>
    </div>
  );
}
