export type AdPlacement = 
  | 'HEADER' 
  | 'SIDEBAR' 
  | 'IN_ARTICLE' 
  | 'FOOTER' 
  | 'BETWEEN_RELATED' 
  | 'STICKY_MOBILE';

export type AdType = 'IMAGE' | 'HTML' | 'NETWORK';

export type PricingModel = 'CPM' | 'CPC' | 'FLAT';

export interface AdCampaign {
  id: string;
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  budget: number;
  totalRevenue: number;
  isActive: boolean;
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'EXPIRED';
  createdAt: string;
  updatedAt: string;
}

export interface AdCreative {
  id: string;
  name: string;
  type: AdType;
  content: string;
  targetUrl?: string;
  placement: AdPlacement;
  pricingModel: PricingModel;
  pricePerUnit: number;
  campaignId: string;
  campaign?: AdCampaign;
  isActive: boolean;
  impressions: number;
  clicks: number;
  priority: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdStats {
  overview: {
    totalImpressions: number;
    totalClicks: number;
    avgCtr: number;
    totalRevenue: number;
  };
  chartData: Array<{
    date: string;
    impressions: number;
    revenue: number;
  }>;
}
