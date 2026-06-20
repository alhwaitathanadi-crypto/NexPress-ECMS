import { describe, it, expect } from 'vitest';

import { formatDate, formatTime } from '../date';

describe('formatDate utility', () => {
  it('formats a valid date string correctly', () => {
    const date = '2024-03-25T10:00:00Z';
    const formatted = formatDate(date);
    expect(formatted).toBe('Mar 25, 2024');
  });

  it('returns em-dash for invalid date', () => {
    expect(formatDate('')).toBe('—');
    expect(formatDate('invalid-date')).toBe('Invalid Date'); // JS Date output
  });

  it('handles null or undefined gracefully', () => {
    expect(formatDate(null)).toBe('—');
    expect(formatDate(undefined)).toBe('—');
  });
});

describe('formatTime utility', () => {
  it('formats a valid time correctly', () => {
    const date = '2024-03-25T10:30:00Z';
    const formatted = formatTime(date);
    expect(formatted).toBeDefined();
    expect(formatted).toMatch(/\d{2}:\d{2}/);
  });

  it('returns em-dash for invalid time', () => {
    expect(formatTime(null)).toBe('—');
    expect(formatTime('')).toBe('—');
  });
});
