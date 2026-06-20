import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import api from '@/services/api';

import { useWidgetData } from '../useWidgetData';

// Mock the entire api service
vi.mock('@/services/api', () => ({
  default: {
    get: vi.fn(),
  },
}));

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mockedApiGet = vi.mocked(api.get) as any;

// Helper for wrapping with QueryClientProvider
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 0,
        gcTime: 0,
      },
    },
  });
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  Wrapper.displayName = 'QueryClientWrapper';
  return Wrapper;
};

describe('useWidgetData hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('initially returns loading state', () => {
    mockedApiGet.mockReturnValue(new Promise(() => {})); 
    const { result } = renderHook(() => useWidgetData({ endpoint: '/test' }), {
      wrapper: createWrapper(),
    });
    
    expect(result.current.loading).toBe(true);
    expect(result.current.data).toBeNull();
  });

  it('returns data on successful fetch', async () => {
    const mockData = { id: 1, name: 'Test' };
    mockedApiGet.mockResolvedValueOnce({ data: mockData });

    const { result } = renderHook(() => useWidgetData({ endpoint: '/test' }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(mockData);
    expect(result.current.error).toBeNull();
  });

  it('handles API errors correctly', async () => {
    mockedApiGet.mockRejectedValueOnce(new Error('API Error'));

    const { result } = renderHook(() => useWidgetData({ endpoint: '/test' }), {
      wrapper: createWrapper(),
    });

    // We need to wait for the query to fail and settle
    await waitFor(() => {
      // In React Query v5, isLoading (aliased to loading) becomes false when the query settles (either success or error)
      // provided retry is false.
      expect(result.current.error).toBeDefined();
      expect(result.current.error).not.toBeNull();
    }, { timeout: 3000 });

    expect(result.current.loading).toBe(false);
    expect(result.current.error?.message).toBe('API Error');
    expect(result.current.data).toBeNull();
  });

  it('supports transformation function', async () => {
    const rawData = { items: [1, 2, 3] };
    mockedApiGet.mockResolvedValueOnce({ data: rawData });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const transform = (raw: any) => raw.items;
    const { result } = renderHook(() => useWidgetData({ 
      endpoint: '/test', 
      transform 
    }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.data).toEqual([1, 2, 3]);
    });
  });
});
