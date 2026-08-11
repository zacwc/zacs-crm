// Small design system. Cleaning-brand palette: fresh blue + aqua, generous
// whitespace, rounded cards. Keep colors here so restyling is one file.

export const colors = {
  bg: '#F4F7FB',
  surface: '#FFFFFF',
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  accent: '#0EA5E9',
  text: '#0F172A',
  textMuted: '#64748B',
  border: '#E2E8F0',
  success: '#16A34A',
  warning: '#D97706',
  danger: '#DC2626',
  // status colors
  quoted: '#8B5CF6',
  scheduled: '#2563EB',
  completed: '#0EA5E9',
  invoiced: '#D97706',
  paid: '#16A34A',
  cancelled: '#94A3B8',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

export const statusColor = (status: string): string => {
  const map: Record<string, string> = {
    quoted: colors.quoted,
    scheduled: colors.scheduled,
    completed: colors.completed,
    invoiced: colors.invoiced,
    paid: colors.paid,
    cancelled: colors.cancelled,
  };
  return map[status] ?? colors.textMuted;
};
