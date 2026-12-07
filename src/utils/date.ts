const MONTH_SHORT_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const MONTH_FULL_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/**
 * Returns today's date as YYYY-MM-DD in local wall-clock time without UTC shift.
 */
export function todayISO(reference: Date = new Date()): string {
  const y = reference.getFullYear();
  const m = String(reference.getMonth() + 1).padStart(2, "0");
  const d = String(reference.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Normalizes a YYYY-MM or YYYY-MM-DD string to the first day of that month (YYYY-MM-01).
 */
export function toMonthStart(dateOrMonth: string): string {
  const clean = dateOrMonth.trim();
  if (/^\d{4}-\d{2}$/.test(clean)) {
    return `${clean}-01`;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
    return `${clean.slice(0, 7)}-01`;
  }
  return getCurrentMonthStart();
}

/**
 * Extracts YYYY-MM from a YYYY-MM-DD or YYYY-MM string.
 */
export function toYearMonth(dateStr: string): string {
  return dateStr.slice(0, 7);
}

export function getCurrentMonthStart(reference: Date = new Date()): string {
  const y = reference.getFullYear();
  const m = String(reference.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}-01`;
}

export function getOffsetMonthStart(monthStart: string, offsetMonths: number): string {
  const [yStr, mStr] = monthStart.split("-");
  const year = Number(yStr);
  const monthIdx = Number(mStr) - 1;
  const date = new Date(year, monthIdx + offsetMonths, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-01`;
}

export function getRecentMonthStarts(count: number, endMonthStart: string = getCurrentMonthStart()): string[] {
  const result: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    result.push(getOffsetMonthStart(endMonthStart, -i));
  }
  return result;
}

export function getMonthStartsInRange(fromDate: string, toDate: string, maxMonths = 36): string[] {
  if (!fromDate || !toDate || fromDate > toDate) return [];
  const start = toMonthStart(fromDate);
  const end = toMonthStart(toDate);
  const result: string[] = [];
  let current = start;
  while (current <= end && result.length < maxMonths) {
    result.push(current);
    current = getOffsetMonthStart(current, 1);
  }
  return result;
}

export function formatDisplayDate(dateStr: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split("-").map(Number);
  const monthName = MONTH_SHORT_NAMES[m - 1] ?? "";
  return `${String(d).padStart(2, "0")} ${monthName} ${y}`;
}

export function formatMonthLabel(monthStartOrYearMonth: string, short = false): string {
  const parts = monthStartOrYearMonth.split("-");
  const year = Number(parts[0]);
  const monthIndex = Number(parts[1]) - 1;
  const names = short ? MONTH_SHORT_NAMES : MONTH_FULL_NAMES;
  const name = names[monthIndex] ?? "";
  return short ? `${name} '${String(year).slice(2)}` : `${name} ${year}`;
}

export function isDateInRange(dateStr: string, fromDate?: string, toDate?: string): boolean {
  if (fromDate && dateStr < fromDate) return false;
  if (toDate && dateStr > toDate) return false;
  return true;
}

export function daysUntil(targetDateStr: string, referenceDateStr: string = todayISO()): number {
  const [ty, tm, td] = targetDateStr.split("-").map(Number);
  const [ry, rm, rd] = referenceDateStr.split("-").map(Number);
  const targetMs = Date.UTC(ty, tm - 1, td);
  const refMs = Date.UTC(ry, rm - 1, rd);
  return Math.ceil((targetMs - refMs) / (1000 * 60 * 60 * 24));
}

export function getMonthDateBounds(monthStart: string): { from: string; to: string } {
  const [y, m] = monthStart.split("-").map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  const ym = monthStart.slice(0, 7);
  return {
    from: `${ym}-01`,
    to: `${ym}-${String(lastDay).padStart(2, "0")}`,
  };
}
