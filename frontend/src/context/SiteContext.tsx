"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

import { DEFAULT_SITE_ID } from '@/constants';
import siteService from '@/services/site.service';
import { Site } from '@/types';

interface SiteContextType {
  site: Site | null;
  loading: boolean;
  refreshSite: () => Promise<void>;
  updateBranding: (data: any) => Promise<void>;
}

const SiteContext = createContext<SiteContextType | undefined>(undefined);

export function SiteProvider({ children, siteId = DEFAULT_SITE_ID }: { children: ReactNode; siteId?: string }) {
  const [site, setSite] = useState<Site | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSite = async () => {
    try {
      const data = await siteService.getById(siteId);
      setSite(data);
    } catch (error) {
      console.error('Failed to fetch site context', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSite();
  }, [siteId]);

  const updateBranding = async (data: any) => {
    if (!site) return;
    try {
      const updated = await siteService.updateBranding(site.id, data);
      setSite(updated);
    } catch (error) {
      console.error('Failed to update branding', error);
      throw error;
    }
  };

  return (
    <SiteContext.Provider value={{ site, loading, refreshSite: fetchSite, updateBranding }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const context = useContext(SiteContext);
  if (context === undefined) {
    throw new Error('useSite must be used within a SiteProvider');
  }
  return context;
}
