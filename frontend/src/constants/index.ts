
const getApiUrl = () => {
  if (process.env.NODE_ENV === 'development') {
    return '/api'; // Use Next.js rewrites proxy to avoid all CORS/Cookie issues
  }
  if (process.env.NEXT_PUBLIC_API_URL) return process.env.NEXT_PUBLIC_API_URL;
  return '/api';
};

export const API_URL = getApiUrl();

export const WS_URL = process.env.NEXT_PUBLIC_WS_URL || (typeof window !== 'undefined' && window.location.hostname !== 'localhost' ? 'wss://news-api-09e3.onrender.com' : 'ws://localhost:3001');

export const APP_NAME = 'News Dashboard AI';

export const STORAGE_KEYS = {
  THEME: 'theme',
  ACCESS_TOKEN: 'access_token',
  ACTIVE_SITE_ID: 'active_site_id',
  USER: 'user',
};

export const DEFAULT_SITE_ID = 'default-site';

export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  ARTICLES: '/dashboard/articles',
  TASKS: '/dashboard/tasks',
};
