export interface SiteSettings {
  logoUrl?: string;
  faviconUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  fontFamily?: string;
  customCSS?: string;
  allowCustomCSS?: boolean;
  themePreset?: 'classic' | 'corporate' | 'modern' | 'dark';
  [key: string]: any;
}

export interface Site {
  id: string;
  name: string;
  domain: string;
  logo?: string;
  description?: string;
  defaultLocale: string;
  settings: SiteSettings | null;
  tenantId: string;
  plan: 'starter' | 'pro' | 'enterprise';
  limits: {
    maxUsers: number;
    maxStorageGB: number;
    aiCreditsPerMonth: number;
  };
  isActive: boolean;
  customDomain?: string;
  domainVerified: boolean;
  createdAt: string;
  updatedAt: string;
}
