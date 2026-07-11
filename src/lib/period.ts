export type PeriodPreset = "this-month" | "last-month" | "this-year" | "last-year" | "all-time" | "custom";

export interface PeriodRange {
  start: string | null; // ISO yyyy-mm-dd, inclusive
  end: string | null; // ISO yyyy-mm-dd, inclusive
  label: string;
}

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const lastDayOfMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
const monthLabel = (d: Date) => d.toLocaleString("default", { month: "long", year: "numeric" });

export function resolvePeriod(preset: PeriodPreset, customStart?: string, customEnd?: string): PeriodRange {
  const now = new Date();

  if (preset === "this-month") {
    const y = now.getFullYear();
    const m = now.getMonth();
    return { start: iso(y, m, 1), end: iso(y, m, lastDayOfMonth(y, m)), label: monthLabel(now) };
  }

  if (preset === "last-month") {
    const d = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const y = d.getFullYear();
    const m = d.getMonth();
    return { start: iso(y, m, 1), end: iso(y, m, lastDayOfMonth(y, m)), label: monthLabel(d) };
  }

  if (preset === "this-year") {
    const y = now.getFullYear();
    return { start: `${y}-01-01`, end: `${y}-12-31`, label: String(y) };
  }

  if (preset === "last-year") {
    const y = now.getFullYear() - 1;
    return { start: `${y}-01-01`, end: `${y}-12-31`, label: String(y) };
  }

  if (preset === "custom") {
    return {
      start: customStart ?? null,
      end: customEnd ?? null,
      label: customStart && customEnd ? `${customStart} to ${customEnd}` : "Custom range",
    };
  }

  return { start: null, end: null, label: "All time" };
}

/** Number of whole calendar months a range spans, minimum 1 — used to average a period's total into a monthly figure. */
export function monthsBetween(start: string | null, end: string | null): number {
  if (!start || !end) return 1;
  const s = new Date(start);
  const e = new Date(end);
  const months = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth()) + 1;
  return Math.max(1, months);
}

export function inRange(dateISO: string, start: string | null, end: string | null): boolean {
  if (start && dateISO < start) return false;
  if (end && dateISO > end) return false;
  return true;
}
