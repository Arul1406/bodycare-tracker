import { addDays, diffDays, weekStart } from "./dates";
import type { CheckIn, UsageLog } from "./store";

export function uniqueDays(logs: UsageLog[]): Set<string> { return new Set(logs.map((l) => l.date)); }

export function usesInLastDays(logs: UsageLog[], today: string, days: number): number {
  return logs.filter((l) => { const d = diffDays(today, l.date); return d >= 0 && d < days; }).length;
}

/** Consecutive days with at least one log, ending today (or yesterday if today isn't logged yet). */
export function currentStreak(logs: UsageLog[], today: string): number {
  const days = uniqueDays(logs);
  let cursor = days.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (days.has(cursor)) { n++; cursor = addDays(cursor, -1); }
  return n;
}

/** Of the days the user planned in their routine over the window, how many had a log. */
export function adherence(logs: UsageLog[], planned: number[], today: string, windowDays = 28) {
  const days = uniqueDays(logs);
  let plannedCount = 0, done = 0;
  for (let i = 0; i < windowDays; i++) {
    const key = addDays(today, -i);
    const wd = new Date(key + "T00:00:00").getDay();
    if (planned.includes(wd)) { plannedCount++; if (days.has(key)) done++; }
  }
  return { planned: plannedCount, done, pct: plannedCount ? Math.round((done / plannedCount) * 100) : null };
}

export function weeklyCounts(logs: UsageLog[], today: string, weeks = 8) {
  const current = weekStart(today);
  return Array.from({ length: weeks }, (_, i) => {
    const start = addDays(current, -7 * (weeks - 1 - i));
    const count = logs.filter((l) => { const d = diffDays(l.date, start); return d >= 0 && d < 7; }).length;
    return { weekOf: start, count };
  });
}

export function areaCounts(logs: UsageLog[]): { area: string; count: number }[] {
  const m = new Map<string, number>();
  logs.forEach((l) => l.areas.forEach((a) => m.set(a, (m.get(a) ?? 0) + 1)));
  return [...m.entries()].map(([area, count]) => ({ area, count })).sort((a, b) => b.count - a.count);
}

export const METRICS = [
  { key: "smoothness", label: "Smoothness" },
  { key: "clarity", label: "Clearer-looking skin" },
  { key: "comfort", label: "Comfort" },
  { key: "satisfaction", label: "Satisfaction" },
] as const;

export function checkinTrend(checkins: CheckIn[]) {
  const sorted = [...checkins].sort((a, b) => (a.weekOf < b.weekOf ? -1 : 1));
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  if (!first || !last || sorted.length < 2) return null;
  return METRICS.map((m) => ({ ...m, first: first[m.key], latest: last[m.key], change: last[m.key] - first[m.key] }));
}