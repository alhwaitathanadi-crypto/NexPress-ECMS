import { 
  BarChart3, 
  PieChart as PieChartIcon, 
  Clock, 
  Briefcase, 
  TrendingUp, 
  Activity, 
  FileText,
  Share2,
  LucideIcon
} from 'lucide-react';

export interface WidgetConfig {
  id: string;
  type: string;
  category: 'chart' | 'content' | 'social' | 'productivity' | 'analytics';
  defaultTitle: string;
  icon: LucideIcon;
  iconColor: string;
  iconBg: string;
  defaultSize: { w: number; h: number };
  minSize: { w: number; h: number };
  maxSize?: { w: number; h: number };
  permissions: string[];
  refreshInterval: number;
  isResizable?: boolean;
  isDraggable?: boolean;
}

export const WIDGET_IDS = {
  AREA_CHART: 'chart-area',
  PIE_CHART: 'chart-pie',
  BAR_CHART: 'chart-bar',
  HEATMAP: 'heatmap',
  PRODUCTIVITY: 'productivity',
  ENGAGEMENT: 'peak-engagement',
  TOP_ARTICLES: 'top-articles',
  MY_TASKS: 'my-tasks',
  TRENDING: 'trending',
  RECENT_ARTICLES: 'recent-articles',
  SOCIAL_MEDIA: 'social-media-stats',
} as const;

export type WidgetId = typeof WIDGET_IDS[keyof typeof WIDGET_IDS];

export const WIDGET_REGISTRY: Record<string, WidgetConfig> = {
  [WIDGET_IDS.AREA_CHART]: {
    id: WIDGET_IDS.AREA_CHART,
    type: 'AREA_CHART',
    category: 'chart',
    defaultTitle: 'articlesOverTime',
    icon: BarChart3,
    iconColor: 'text-primary',
    iconBg: 'bg-primary/10',
    defaultSize: { w: 8, h: 8 },
    minSize: { w: 4, h: 4 },
    permissions: ['audit_logs.view'],
    refreshInterval: 0,
  },
  [WIDGET_IDS.PIE_CHART]: {
    id: WIDGET_IDS.PIE_CHART,
    type: 'PIE_CHART',
    category: 'chart',
    defaultTitle: 'statusDistribution',
    icon: PieChartIcon,
    iconColor: 'text-primary',
    iconBg: 'bg-primary/10',
    defaultSize: { w: 4, h: 8 },
    minSize: { w: 3, h: 4 },
    permissions: ['audit_logs.view'],
    refreshInterval: 0,
  },
  [WIDGET_IDS.BAR_CHART]: {
    id: WIDGET_IDS.BAR_CHART,
    type: 'BAR_CHART',
    category: 'chart',
    defaultTitle: 'articlesByCategory',
    icon: BarChart3,
    iconColor: 'text-emerald-500',
    iconBg: 'bg-emerald-500/10',
    defaultSize: { w: 6, h: 7 },
    minSize: { w: 4, h: 4 },
    permissions: ['audit_logs.view'],
    refreshInterval: 0,
  },
  [WIDGET_IDS.HEATMAP]: {
    id: WIDGET_IDS.HEATMAP,
    type: 'HEATMAP',
    category: 'analytics',
    defaultTitle: 'editorialHeatmap',
    icon: Clock,
    iconColor: 'text-amber-500',
    iconBg: 'bg-amber-500/10',
    defaultSize: { w: 9, h: 8 },
    minSize: { w: 6, h: 6 },
    permissions: ['audit_logs.view'],
    refreshInterval: 0,
  },
  [WIDGET_IDS.PRODUCTIVITY]: {
    id: WIDGET_IDS.PRODUCTIVITY,
    type: 'PRODUCTIVITY',
    category: 'productivity',
    defaultTitle: 'editorProductivity',
    icon: Briefcase,
    iconColor: 'text-primary',
    iconBg: 'bg-primary/10',
    defaultSize: { w: 6, h: 7 },
    minSize: { w: 4, h: 4 },
    permissions: ['audit_logs.view'],
    refreshInterval: 0,
  },
  [WIDGET_IDS.ENGAGEMENT]: {
    id: WIDGET_IDS.ENGAGEMENT,
    type: 'ENGAGEMENT',
    category: 'analytics',
    defaultTitle: 'peakEngagement',
    icon: Activity,
    iconColor: 'text-pink-500',
    iconBg: 'bg-pink-500/10',
    defaultSize: { w: 6, h: 8 },
    minSize: { w: 4, h: 4 },
    permissions: ['articles.view'],
    refreshInterval: 0,
  },
  [WIDGET_IDS.TOP_ARTICLES]: {
    id: WIDGET_IDS.TOP_ARTICLES,
    type: 'TOP_ARTICLES',
    category: 'content',
    defaultTitle: 'topArticles',
    icon: TrendingUp,
    iconColor: 'text-primary',
    iconBg: 'bg-primary/10',
    defaultSize: { w: 3, h: 8 },
    minSize: { w: 2, h: 4 },
    permissions: ['articles.view'],
    refreshInterval: 0,
  },
  [WIDGET_IDS.MY_TASKS]: {
    id: WIDGET_IDS.MY_TASKS,
    type: 'MY_TASKS',
    category: 'content',
    defaultTitle: 'myTasks',
    icon: FileText,
    iconColor: 'text-primary',
    iconBg: 'bg-primary/10',
    defaultSize: { w: 6, h: 8 },
    minSize: { w: 4, h: 4 },
    permissions: ['tasks.view'],
    refreshInterval: 0,
  },
  [WIDGET_IDS.TRENDING]: {
    id: WIDGET_IDS.TRENDING,
    type: 'TRENDING',
    category: 'content',
    defaultTitle: 'trending',
    icon: TrendingUp,
    iconColor: 'text-primary',
    iconBg: 'bg-primary/10',
    defaultSize: { w: 6, h: 8 },
    minSize: { w: 4, h: 4 },
    permissions: ['articles.view'],
    refreshInterval: 0,
  },
  [WIDGET_IDS.RECENT_ARTICLES]: {
    id: WIDGET_IDS.RECENT_ARTICLES,
    type: 'RECENT_ARTICLES',
    category: 'content',
    defaultTitle: 'recentArticles',
    icon: FileText,
    iconColor: 'text-primary',
    iconBg: 'bg-primary/10',
    defaultSize: { w: 12, h: 10 },
    minSize: { w: 6, h: 6 },
    permissions: ['articles.view'],
    refreshInterval: 0,
  },
  [WIDGET_IDS.SOCIAL_MEDIA]: {
    id: WIDGET_IDS.SOCIAL_MEDIA,
    type: 'SOCIAL_MEDIA',
    category: 'social',
    defaultTitle: 'socialMediaInsights',
    icon: Share2,
    iconColor: 'text-sky-500',
    iconBg: 'bg-sky-500/10',
    defaultSize: { w: 6, h: 8 },
    minSize: { w: 4, h: 4 },
    permissions: ['articles.publish'],
    refreshInterval: 0,
  },
};

// Helper Functions
export const getWidgetsByCategory = (category: WidgetConfig['category']): WidgetConfig[] =>
  Object.values(WIDGET_REGISTRY).filter(w => w.category === category);

export const getWidgetById = (id: string): WidgetConfig | undefined =>
  WIDGET_REGISTRY[id];

export const getAllWidgetIds = (): string[] =>
  Object.keys(WIDGET_REGISTRY);

export const getAllWidgets = (): WidgetConfig[] =>
  Object.values(WIDGET_REGISTRY);
