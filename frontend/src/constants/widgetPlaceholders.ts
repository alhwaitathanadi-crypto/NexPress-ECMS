/**
 * Default placeholder data for different widget types to ensure 
 * the UI remains stable during loading or error states.
 */
export const WIDGET_PLACEHOLDERS = {
  chart: {
    labels: [],
    datasets: [],
  },
  counter: {
    value: 0,
    change: 0,
    trend: 'neutral',
  },
  table: {
    rows: [],
    total: 0,
    page: 1,
  },
  list: [],
  stats_grid: {
    total: 0,
    today: 0,
    active: 0,
  },
} as const;

export type WidgetPlaceholderType = typeof WIDGET_PLACEHOLDERS;
