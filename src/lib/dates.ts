// All "today" logic uses Asia/Kolkata (UTC+5:30, no daylight saving).
const IST_OFFSET_MS = 5.5 * 3600 * 1000;

/** Current date in Asia/Kolkata, as a Date whose UTC fields hold the IST wall-clock values. */
export const nowIST = (now: Date = new Date()) => new Date(now.getTime() + IST_OFFSET_MS);
export const currentMonthIST = (now?: Date) => nowIST(now).getUTCMonth(); // 0-11

/** Whole years completed between a birth date and today (IST). */
export function ageInYears(birth: Date, now?: Date): number {
  const n = nowIST(now);
  let age = n.getUTCFullYear() - birth.getUTCFullYear();
  const beforeBirthday =
    n.getUTCMonth() < birth.getUTCMonth() ||
    (n.getUTCMonth() === birth.getUTCMonth() && n.getUTCDate() < birth.getUTCDate());
  if (beforeBirthday) age -= 1;
  return age;
}

/** Same day one month later (clamped to month end). */
export function addOneMonth(d: Date): Date {
  const r = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1));
  const last = new Date(Date.UTC(r.getUTCFullYear(), r.getUTCMonth() + 1, 0)).getUTCDate();
  r.setUTCDate(Math.min(d.getUTCDate(), last));
  return r;
}

/** Start (as a real instant) of the IST day that is `daysAgo` days before today. */
export function startOfDayIST(daysAgo = 0, now?: Date): Date {
  const n = nowIST(now);
  return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() - daysAgo) - IST_OFFSET_MS);
}
