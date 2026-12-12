import { describe, it, expect } from "vitest";
import { adherence, currentStreak, usesInLastDays, checkinTrend, weeklyCounts } from "../lib/insights";
import type { UsageLog, CheckIn } from "../lib/store";

const log = (date: string): UsageLog => ({ id: date, date, time: "08:00", areas: ["Back"], notes: "" });
const ck = (weekOf: string, v: number): CheckIn => ({ id: weekOf, weekOf, smoothness: v, clarity: v, comfort: v, satisfaction: v, notes: "" });

describe("insights from logs", () => {
  it("counts streak ending today or yesterday", () => {
    expect(currentStreak([log("2026-12-12"), log("2026-12-11"), log("2026-12-09")], "2026-12-12")).toBe(2);
    expect(currentStreak([log("2026-12-11"), log("2026-12-10")], "2026-12-12")).toBe(2);
    expect(currentStreak([log("2026-12-09")], "2026-12-12")).toBe(0);
  });
  it("counts uses in a window", () => {
    expect(usesInLastDays([log("2026-12-12"), log("2026-12-06"), log("2026-12-05")], "2026-12-12", 7)).toBe(2);
  });
  it("adherence only counts the user's planned days", () => {
    // 2026-12-12 is a Saturday (6). Plan: Saturdays only, 14-day window => 2 planned days.
    const r = adherence([log("2026-12-12"), log("2026-12-10")], [6], "2026-12-12", 14);
    expect(r).toEqual({ planned: 2, done: 1, pct: 50 });
    expect(adherence([], [], "2026-12-12").pct).toBeNull();
  });
  it("weekly counts bucket by Monday week", () => {
    const w = weeklyCounts([log("2026-12-07"), log("2026-12-12"), log("2026-12-06")], "2026-12-12", 2);
    expect(w).toEqual([{ weekOf: "2026-11-30", count: 1 }, { weekOf: "2026-12-07", count: 2 }]);
  });
  it("trend needs two check-ins", () => {
    expect(checkinTrend([ck("2026-12-07", 3)])).toBeNull();
    expect(checkinTrend([ck("2026-12-07", 4), ck("2026-11-30", 2)])?.[0]?.change).toBe(2);
  });
});