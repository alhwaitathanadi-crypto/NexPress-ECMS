import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

import { useWidgetData } from '@/hooks/useWidgetData';

import RecentArticlesWidget from '../RecentArticlesWidget';

// Mock next-intl
vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
  useLocale: () => 'en'
}));

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() })
}));

// Mock useWidgetData
vi.mock('@/hooks/useWidgetData');
const mockedUseWidgetData = vi.mocked(useWidgetData);

describe('RecentArticlesWidget Component', () => {
  it('renders loading skeleton when loading', () => {
    mockedUseWidgetData.mockReturnValue({
      data: null,
      loading: true,
      error: null,
      refetch: vi.fn(),
      isRefetching: false
    });

    render(<RecentArticlesWidget />);
    // Assuming WidgetSkeleton has a test ID or can be found by class
    expect(screen.getByTestId('widget-skeleton')).toBeDefined();
  });

  it('renders noArticles message when data is empty', () => {
    mockedUseWidgetData.mockReturnValue({
      data: [],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isRefetching: false
    });

    render(<RecentArticlesWidget />);
    expect(screen.getByText('noArticles')).toBeInTheDocument();
  });

  it('renders article list when data is available', () => {
    mockedUseWidgetData.mockReturnValue({
      data: [
        { id: '1', title: 'Article 1', status: 'PUBLISHED', views: 100, createdAt: '2024-03-25' }
      ],
      loading: false,
      error: null,
      refetch: vi.fn(),
      isRefetching: false
    });

    render(<RecentArticlesWidget />);
    expect(screen.getByText('Article 1')).toBeInTheDocument();
    expect(screen.getByText('100 units.view')).toBeInTheDocument();
  });
});
