import { Site } from '@/types';

import api from './api';

export interface UpdateBrandingDto {
  logo?: string;
  customDomain?: string;
  settings?: {
    primaryColor?: string;
    secondaryColor?: string;
    fontFamily?: string;
    customCSS?: string;
    themePreset?: 'classic' | 'corporate' | 'modern' | 'dark';
  };
}

export const siteService = {
  getById: async (id: string): Promise<Site> => {
    const { data } = await api.get(`/sites/${id}`);
    return data;
  },

  updateBranding: async (id: string, brandingData: UpdateBrandingDto): Promise<Site> => {
    const { data } = await api.patch(`/sites/${id}/branding`, brandingData);
    return data;
  },

  verifyDomain: async (id: string): Promise<{ verified: boolean }> => {
    const { data } = await api.post(`/sites/${id}/verify-domain`);
    return data;
  },

  lookupByDomain: async (domain: string): Promise<Site> => {
    const { data } = await api.get(`/sites/lookup`, { params: { domain } });
    return data;
  }
};

export default siteService;
