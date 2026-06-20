import { useQuery, useMutation, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';

import api from '@/services/api';
import { ApiResponse } from '@/types';

/**
 * Custom hook for GET requests using React Query
 */
export function useApiQuery<T>(
  key: unknown[],
  url: string,
  options?: Omit<UseQueryOptions<T, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery<T, Error>({
    queryKey: key,
    queryFn: async () => {
      const response = await api.get<ApiResponse<T>>(url);
      return response.data.data;
    },
    ...options,
  });
}

/**
 * Custom hook for POST/PATCH/DELETE mutations
 */
export function useApiMutation<TVariables, TData>(
  mutationFn: (variables: TVariables) => Promise<ApiResponse<TData>>,
  options?: UseMutationOptions<TData, Error, TVariables>
) {

  return useMutation<TData, Error, TVariables>({
    mutationFn: async (variables) => {
      const response = await mutationFn(variables);
      return response.data;
    },
    ...options,
  });
}

/**
 * Specialized helpers for common operations
 */
export const apiHelpers = {
  get: <T>(url: string) => api.get<ApiResponse<T>>(url).then(res => res.data.data),
  post: <T>(url: string, data: unknown) => api.post<ApiResponse<T>>(url, data).then(res => res.data.data),
  patch: <T>(url: string, data: unknown) => api.patch<ApiResponse<T>>(url, data).then(res => res.data.data),
  delete: <T>(url: string) => api.delete<ApiResponse<T>>(url).then(res => res.data.data),
};
