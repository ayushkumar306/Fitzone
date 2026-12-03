/**
 * Format a numeric amount in Indian Rupees with tabular numerals.
 */
export function formatCurrencyINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

/**
 * Format an ISO date string or Date into "DD MMM YYYY" (e.g., "01 Sep 2026").
 */
export function formatDateDDMMMYYYY(value) {
  if (!value) return '—';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Add calendar months accurately without fixed 30-day approximations.
 */
export function addCalendarMonths(startDate, months) {
  const date = new Date(startDate);
  const originalDay = date.getDate();
  date.setMonth(date.getMonth() + months);
  if (date.getDate() < originalDay) {
    date.setDate(0);
  }
  return date;
}

/**
 * Compute remaining days and clamped cycle progress percentage between two dates.
 */
export function calculateMembershipProgress(startDate, endDate, now = new Date()) {
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();
  const current = new Date(now).getTime();

  const totalDays = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
  const remainingDays = Math.max(0, Math.ceil((end - current) / (1000 * 60 * 60 * 24)));
  const elapsedDays = Math.min(totalDays, Math.max(0, totalDays - remainingDays));
  const progressPercent = Math.min(100, Math.max(0, Math.round((elapsedDays / totalDays) * 100)));

  return { totalDays, remainingDays, elapsedDays, progressPercent };
}
