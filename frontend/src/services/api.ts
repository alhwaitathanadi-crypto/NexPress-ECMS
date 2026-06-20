import axios from 'axios';
import Cookies from 'js-cookie';

import { API_URL, STORAGE_KEYS, ROUTES } from '@/constants';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 15000,
});

if (typeof window !== 'undefined') {
  // Intentionally quiet for production
}

// Request interceptor for adding JWT
api.interceptors.request.use((config) => {
  const token = Cookies.get(STORAGE_KEYS.ACCESS_TOKEN);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const siteId = Cookies.get(STORAGE_KEYS.ACTIVE_SITE_ID);
  if (siteId && siteId !== 'null' && siteId !== 'undefined' && siteId !== '') {
    config.headers['x-site-id'] = siteId;
  } else {
    // Ensure the header is not sent if siteId is invalid/missing
    delete config.headers['x-site-id'];
  }

  return config;
});

// Unified API error class
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public data?: unknown,
    public endpoint?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Response interceptor for handling errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 1. Handle Network/Connection Errors (where there is no response)
    if (!error.response) {
      if (error.message === 'canceled' || axios.isCancel(error)) {
        return Promise.reject(error);
      }
      console.error('[API] Network error:', error.message);
      throw new ApiError(0, 'Network error — تعذر الاتصال بالخادم', null, error.config?.url);
    }

    const { status, data } = error.response;
    const endpoint = error.config?.url;

    // Standardized message extraction
    const message = 
      data?.message || 
      data?.error || 
      error.message ||
      'Unexpected server error';

    // 2. Handle Authentication Errors (401)
    if (status === 401) {
      const refreshToken = Cookies.get('refresh_token');
      const isRefreshing = error.config._retry;

      if (refreshToken && !isRefreshing) {
        error.config._retry = true;
        return api.post('/auth/refresh', { refresh_token: refreshToken })
          .then((res) => {
            // access_token is now HttpOnly, so the browser handles it automatically on retry
            return api(error.config);
          })
          .catch((refreshError) => {
            console.error('[API] Refresh token failed:', refreshError.message);
            cleanupAuth();
            redirectToLogin();
            return Promise.reject(refreshError);
          });
      } else {
        cleanupAuth();
        redirectToLogin();
      }
    }

    // Helper functions (could be defined outside or inside)
    function cleanupAuth() {
      Cookies.remove(STORAGE_KEYS.ACCESS_TOKEN);
      Cookies.remove('refresh_token');
      localStorage.removeItem(STORAGE_KEYS.USER);
    }

    function redirectToLogin() {
      if (typeof window !== 'undefined' && !window.location.pathname.includes(ROUTES.LOGIN)) {
        console.warn('[API] Unauthorized access, redirecting to login...');
        const locale = window.location.pathname.split('/')[1] || 'en';
        window.location.href = `/${locale}${ROUTES.LOGIN}?expired=true`;
      }
    }

    // 3. Handle Forbidden Errors (403)
    if (status === 403) {
      if (message === 'MFA verification required') {
        const locale = window.location.pathname.split('/')[1] || 'en';
        const targetPath = `/${locale}/auth/2fa/verify`;
        
        if (!window.location.pathname.includes('/auth/2fa/verify')) {
          window.location.href = targetPath;
        }
      } else {
        console.error('[API] Forbidden: You do not have permission for this action.');
      }
    }

    // 4. Handle Server Errors (500+)
    if (status >= 500) {
      console.error('[API] Critical Server Error:', message, data);
    }

    // Always throw ApiError for non-2xx statuses
    throw new ApiError(status, message, data, endpoint);
  }
);

export default api;
