
export interface Trend {
  id: string;
  topic: string;
  source: string;
  volume: number;
  change?: number;
  isUp?: boolean;
}

export interface DashboardStats {
  totalArticles: number;
  totalViews: number;
  activeUsers: number;
  scheduledArticles: number;
}

export interface WidgetProps {
  className?: string;
  refreshInterval?: number;
}
