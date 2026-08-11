import { Job, JobStatus, Recurrence } from './types';

// ---------- ids ----------
export const uid = (): string =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// ---------- money ----------
export const fmtMoney = (n: number): string =>
  '$' + Math.round(n).toLocaleString('en-AU');

// ---------- dates ----------
// We store scheduled dates as yyyy-mm-dd (local, no timezone surprises).
export const todayISO = (): string => toISODate(new Date());

export const toISODate = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const parseISODate = (s: string): Date => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
};

export const addDays = (s: string, days: number): string => {
  const d = parseISODate(s);
  d.setDate(d.getDate() + days);
  return toISODate(d);
};

export const addMonths = (s: string, months: number): string => {
  const d = parseISODate(s);
  d.setMonth(d.getMonth() + months);
  return toISODate(d);
};

export const fmtDayLabel = (iso: string): string => {
  const d = parseISODate(iso);
  const today = parseISODate(todayISO());
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  return d.toLocaleDateString('en-AU', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
};

// ---------- recurrence ----------
export const recurrenceIntervalDays: Record<Exclude<Recurrence, 'none'>, number> = {
  weekly: 7,
  fortnightly: 14,
  monthly: 30,
  quarterly: 91,
  biannual: 182,
};

// Compute the next scheduled date for a recurring job.
export const nextOccurrence = (fromISO: string, recurrence: Recurrence): string | null => {
  switch (recurrence) {
    case 'none':
      return null;
    case 'weekly':
      return addDays(fromISO, 7);
    case 'fortnightly':
      return addDays(fromISO, 14);
    case 'monthly':
      return addMonths(fromISO, 1);
    case 'quarterly':
      return addMonths(fromISO, 3);
    case 'biannual':
      return addMonths(fromISO, 6);
  }
};

// Normalise a recurring job's price to a monthly figure so we can sum a true
// recurring MRR across weekly/fortnightly/quarterly/etc. contracts.
export const monthlyValue = (price: number, recurrence: Recurrence): number => {
  switch (recurrence) {
    case 'none':
      return 0;
    case 'weekly':
      return (price * 52) / 12;
    case 'fortnightly':
      return (price * 26) / 12;
    case 'monthly':
      return price;
    case 'quarterly':
      return price / 3;
    case 'biannual':
      return price / 6;
  }
};

// ---------- dashboard metrics ----------
const EARNED: JobStatus[] = ['completed', 'invoiced', 'paid'];

const inMonth = (iso: string, year: number, month: number): boolean => {
  const d = parseISODate(iso);
  return d.getFullYear() === year && d.getMonth() === month;
};

export interface Metrics {
  revenueThisMonth: number; // earned work dated this month
  bookedPipeline: number; // scheduled + quoted, future value
  recurringMrr: number; // normalised monthly value of active recurring jobs
  unpaid: number; // invoiced but not paid
  jobsThisMonth: number;
  activeCustomers: number;
}

export const computeMetrics = (jobs: Job[], customerCount: number): Metrics => {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();

  let revenueThisMonth = 0;
  let bookedPipeline = 0;
  let recurringMrr = 0;
  let unpaid = 0;
  let jobsThisMonth = 0;

  // Only count each recurring "series" once for MRR: use the latest active job
  // per (customer+service+recurrence) so completing one and creating the next
  // doesn't double count.
  const seriesSeen = new Set<string>();

  for (const j of jobs) {
    if (j.status === 'cancelled') continue;

    if (EARNED.includes(j.status) && inMonth(j.scheduledDate, y, m)) {
      revenueThisMonth += j.price;
    }
    if (inMonth(j.scheduledDate, y, m)) jobsThisMonth += 1;

    if (j.status === 'quoted' || j.status === 'scheduled') {
      bookedPipeline += j.price;
    }
    if (j.status === 'invoiced') unpaid += j.price;

    if (j.recurrence !== 'none') {
      const key = `${j.customerId}|${j.service}|${j.recurrence}`;
      if (!seriesSeen.has(key)) {
        seriesSeen.add(key);
        recurringMrr += monthlyValue(j.price, j.recurrence);
      }
    }
  }

  return {
    revenueThisMonth,
    bookedPipeline,
    recurringMrr,
    unpaid,
    jobsThisMonth,
    activeCustomers: customerCount,
  };
};
