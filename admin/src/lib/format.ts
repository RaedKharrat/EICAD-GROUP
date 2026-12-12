import type { InquiryStatus, ProjectPhaseStatus, ProjectServiceType } from './types';

export const SERVICE_LABELS: Record<ProjectServiceType, string> = {
  architecture: 'Architecture',
  interior: 'Interior design',
  construction: 'Construction',
  renovation: 'Renovation',
};

export const PHASE_LABELS: Record<ProjectPhaseStatus, string> = {
  en_etude: 'In design',
  encours: 'Under construction',
  terminer: 'Completed',
};

export const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'New',
  in_progress: 'In progress',
  replied: 'Replied',
  archived: 'Archived',
};

export const serviceLabel = (key: string) => SERVICE_LABELS[key as ProjectServiceType] ?? key;
export const phaseLabel = (key: string) => PHASE_LABELS[key as ProjectPhaseStatus] ?? key;

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return '';
  const diff = (new Date(iso).getTime() - Date.now()) / 1000;
  const abs = Math.abs(diff);
  if (abs < 60) return 'just now';
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
  if (abs < 86400 * 7) return rtf.format(Math.round(diff / 86400), 'day');
  return formatDate(iso);
}

export function formatDate(iso: string | null | undefined, withTime = false): string {
  if (!iso) return '';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(new Date(iso));
}

export const formatNumber = (n: number) => new Intl.NumberFormat('en').format(n);

/** Percentage change, or null when there's no baseline. */
export function delta(current: number, previous: number): number | null {
  if (!previous) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export function formatPhone(digits: string): string {
  if (!digits) return '';
  if (digits.startsWith('216') && digits.length === 11) return `+216 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  if (digits.startsWith('1') && digits.length === 11) return `+1 ${digits.slice(1, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  return `+${digits}`;
}
