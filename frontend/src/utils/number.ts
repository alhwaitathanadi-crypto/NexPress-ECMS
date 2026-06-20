export function formatNumber(num: number | undefined | null) {
  if (num === undefined || num === null) return '0';
  return num.toLocaleString('en-US');
}
