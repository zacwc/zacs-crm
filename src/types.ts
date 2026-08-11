// Domain models for the window-cleaning CRM.
// Kept framework-agnostic so the same shapes work with local storage today
// and a cloud backend (e.g. Supabase) later.

export type ServiceType =
  | 'Window Cleaning'
  | 'Gutter Cleaning'
  | 'Pressure Washing'
  | 'Solar Panel Cleaning'
  | 'House Wash'
  | 'Construction Clean';

export const SERVICE_TYPES: ServiceType[] = [
  'Window Cleaning',
  'Gutter Cleaning',
  'Pressure Washing',
  'Solar Panel Cleaning',
  'House Wash',
  'Construction Clean',
];

export type CustomerType = 'Residential' | 'Commercial';

export type Recurrence =
  | 'none'
  | 'weekly'
  | 'fortnightly'
  | 'monthly'
  | 'quarterly'
  | 'biannual';

export const RECURRENCES: Recurrence[] = [
  'none',
  'weekly',
  'fortnightly',
  'monthly',
  'quarterly',
  'biannual',
];

// A job moves left-to-right through this pipeline. The order matters for the
// dashboard (what's booked vs earned) and drives the recurring-rebook logic.
export type JobStatus =
  | 'quoted'
  | 'scheduled'
  | 'completed'
  | 'invoiced'
  | 'paid'
  | 'cancelled';

export const JOB_STATUSES: JobStatus[] = [
  'quoted',
  'scheduled',
  'completed',
  'invoiced',
  'paid',
  'cancelled',
];

export interface Customer {
  id: string;
  name: string;
  type: CustomerType;
  phone: string;
  email: string;
  addressLine: string;
  suburb: string;
  notes: string;
  createdAt: string; // ISO
}

export interface Job {
  id: string;
  customerId: string;
  service: ServiceType;
  scheduledDate: string; // ISO date (yyyy-mm-dd)
  price: number; // AUD
  status: JobStatus;
  recurrence: Recurrence;
  notes: string;
  createdAt: string; // ISO
  completedAt?: string; // ISO
}

export interface CrmData {
  customers: Customer[];
  jobs: Job[];
}
