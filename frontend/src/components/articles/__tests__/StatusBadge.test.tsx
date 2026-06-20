import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

import StatusBadge from '../StatusBadge';

// Mock next-intl
vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => {
    const translations: Record<string, string> = {
      'statuses.published': 'Published',
      'statuses.draft': 'Draft',
      'statuses.scheduled': 'Scheduled'
    };
    return translations[key] || key;
  }
}));

// Mock utils/date
vi.mock('@/utils/date', () => ({
  formatDate: (date: string) => `Formatted ${date}`
}));

describe('StatusBadge Component', () => {
  it('renders correctly with a standard status', () => {
    render(<StatusBadge status="PUBLISHED" />);
    expect(screen.getByText('Published')).toBeInTheDocument();
  });

  it('renders a fallback for unknown status', () => {
    render(<StatusBadge status="UNKNOWN" />);
    expect(screen.getByText('UNKNOWN')).toBeInTheDocument();
  });

  it('renders scheduled status and date when isScheduled is true', () => {
    render(<StatusBadge status="DRAFT" isScheduled={true} scheduledAt="2024-12-31" />);
    expect(screen.getByText('Scheduled')).toBeInTheDocument();
    expect(screen.getByText('Formatted 2024-12-31')).toBeInTheDocument();
  });

  it('prioritizes PUBLISHED status over scheduled UI', () => {
    render(<StatusBadge status="PUBLISHED" isScheduled={true} scheduledAt="2024-12-31" />);
    expect(screen.getByText('Published')).toBeInTheDocument();
    // Should NOT show scheduled date if already published
    expect(screen.queryByText('Formatted 2024-12-31')).not.toBeInTheDocument();
  });
});
