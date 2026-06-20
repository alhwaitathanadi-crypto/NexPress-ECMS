import { Article, User, Asset, Tag } from '@/types';

import api from './api';

export interface SearchResults {
  articles: (Article & { _formatted?: any })[];
  authors: User[];
  media: Asset[];
  tags: Tag[];
}

export const searchService = {
  unifiedSearch: async (query: string, startDate?: string, endDate?: string): Promise<SearchResults> => {
    const { data } = await api.get('/search', { 
      params: { 
        q: query,
        startDate,
        endDate
      } 
    });
    return data;
  },

  publicSearch: async (query: string): Promise<SearchResults> => {
    const { data } = await api.get('/search/public', { 
      params: { q: query } 
    });
    return data;
  },

  getTrending: async (): Promise<string[]> => {
    const { data } = await api.get('/search/trending');
    return data;
  },

  trackSearch: async (query: string, resultsCount: number): Promise<void> => {
    await api.post('/search/track', { query, resultsCount });
  }
};
