export const NOT_AVAILABLE = 'Not Available';

export function formatNumber(n: number | null | undefined): string {
  if (n === null || n === undefined) return NOT_AVAILABLE;
  return new Intl.NumberFormat('en-US').format(n);
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return NOT_AVAILABLE;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return NOT_AVAILABLE;
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(d);
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return NOT_AVAILABLE;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return NOT_AVAILABLE;
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(d);
}

export function orNA(v: string | null | undefined): string {
  return v && v.trim() ? v : NOT_AVAILABLE;
}

export function cloneCommand(cloneUrl: string | null | undefined, fullName: string): string {
  const url = cloneUrl ?? `https://github.com/${fullName}.git`;
  return `git clone ${url}`;
}
