import { useQuery } from '@tanstack/react-query';
import { useRef } from 'react';

import { useAuth } from '@/context/AuthContext';
import { useSite } from '@/context/SiteContext';
import api, { ApiError } from '@/services/api';
import { isAdmin } from '@/utils/auth';

interface UseWidgetDataOptions<T> {
  endpoint: string;
  params?: Record<string, unknown>;
  transform?: (data: unknown) => T;
  refreshInterval?: number;
  placeholderData?: T;
}

export function useWidgetData<T = unknown>({ 
  endpoint, 
  params = {}, 
  transform = (d) => d as T,
  refreshInterval,
  placeholderData
}: UseWidgetDataOptions<T>) {
  const { user } = useAuth();
  const { site } = useSite();
  const siteId = site?.id;

  // Use a ref for transform to avoid re-triggering queries if the function is inline
  const transformRef = useRef(transform);
  transformRef.current = transform;

  // Automatically append siteId if the user is not an admin
  const queryParams = {
    ...params,
    ...(!isAdmin(user) && siteId ? { siteId } : {}),
  };

  const { 
    data, 
    isLoading: loading, 
    isRefetching, 
    error, 
    refetch 
  } = useQuery<T, ApiError>({
    // Include queryParams and siteId in the key for proper cache scoping
    queryKey: [endpoint, queryParams, siteId ?? 'global'],
    queryFn: async ({ signal }) => {
      const response = await api.get(endpoint, { 
        params: queryParams,
        signal 
      });
      return transformRef.current(response.data);
    },
    refetchInterval: refreshInterval,
    placeholderData: placeholderData as T extends Function ? never : T,
    
    // Delegate error handling to the nearest ErrorBoundary
    throwOnError: true,
    
    // Smart retry logic: don't retry on critical server errors (500+)
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.status >= 500) {
        return false;
      }
      return failureCount < 2;
    },
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10000),
    staleTime: 30000,
  });

  return { 
    data: data as T | null, 
    loading: loading && !data,
    isRefetching, 
    error: error as ApiError | null, 
    refetch 
  };
}
