export function formatDate(date: string | Date | undefined | null) {
  if (!date) return '—';
  try {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch {
    return '—';
  }
}

export function formatTime(date: string | Date | undefined | null) {
  if (!date) return '—';
  try {
    const d = new Date(date);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '—';
  }
}
