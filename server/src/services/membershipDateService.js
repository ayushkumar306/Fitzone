/**
 * Adds calendar months in UTC with end-of-month clamping (e.g., Jan 31 + 1 month -> Feb 28/29).
 */
export function addCalendarMonths(startDate, months) {
  const start = new Date(startDate);
  if (Number.isNaN(start.getTime())) {
    throw new Error('Invalid startDate provided to addCalendarMonths');
  }
  if (!Number.isInteger(months) || months < 1) {
    throw new Error('months must be a positive integer');
  }

  const targetYear = start.getUTCFullYear();
  const targetMonthIndex = start.getUTCMonth() + months;
  const originalDay = start.getUTCDate();

  // First day of target month, then clamp to last day of target month if needed
  const firstOfTarget = new Date(
    Date.UTC(
      targetYear,
      targetMonthIndex,
      1,
      start.getUTCHours(),
      start.getUTCMinutes(),
      start.getUTCSeconds(),
      start.getUTCMilliseconds(),
    ),
  );
  const daysInTargetMonth = new Date(
    Date.UTC(firstOfTarget.getUTCFullYear(), firstOfTarget.getUTCMonth() + 1, 0),
  ).getUTCDate();

  firstOfTarget.setUTCDate(Math.min(originalDay, daysInTargetMonth));
  return firstOfTarget;
}

/**
 * Computes cycle progress and remaining days for an active membership.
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
