// Display helpers. Derived values (number of days, age labels) are computed here, never stored in content.

const DAY_MS = 24 * 60 * 60 * 1000;

// Frontmatter dates like 2025-09-18 are parsed as UTC midnight. Format them in UTC too: otherwise a
// build machine in a negative-offset timezone would show the previous day.
const dayMonth = new Intl.DateTimeFormat("he-IL", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});
const dayMonthYear = new Intl.DateTimeFormat("he-IL", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** Inclusive day count: Sep 18 -> Oct 19 = 32 days. */
export function dayCount(start: Date, end: Date): number {
  return Math.round((end.getTime() - start.getTime()) / DAY_MS) + 1;
}

export function formatDate(d: Date): string {
  return dayMonthYear.format(d);
}

/** "18–20 בספטמבר" style range; a single date when end is missing or equal. */
export function formatRange(start: Date, end?: Date): string {
  if (!end || end.getTime() === start.getTime()) return dayMonth.format(start);
  return dayMonth.formatRange(start, end);
}

/** 5 -> "5 חודשים", 42 -> "3.5 שנים", 24 -> "2 שנים". */
export function formatAge(months: number): string {
  if (months < 12) return months === 1 ? "חודש" : `${months} חודשים`;
  const years = Math.round((months / 12) * 2) / 2; // nearest half-year
  return years === 1 ? "שנה" : `${years} שנים`;
}

export const transportLabel: Record<string, string> = {
  rv: "קרוואן",
  car: "רכב",
  public: "תחבורה ציבורית",
  mixed: "משולב",
};
