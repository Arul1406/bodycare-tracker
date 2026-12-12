import { useSyncExternalStore } from "react";
import { addDays, todayKey, weekStart, parseKey } from "./dates";

export const PRODUCT_NAME = "Be Bodywise 1% Salicylic Acid Body Wash";
export const AREAS = ["Back", "Chest", "Shoulders", "Arms", "Legs", "Other"] as const;
export type Area = (typeof AREAS)[number];
export const GOALS = ["Track consistency", "Smoother-feeling skin", "Note body breakouts", "Monitor comfort", "Build a routine"];

export interface UsageLog { id: string; date: string; time: string; areas: Area[]; notes: string; sample?: boolean }
export interface JournalEntry { id: string; date: string; skinFeel: number; comfort: number; notes: string; photo?: string; sample?: boolean }
export interface CheckIn { id: string; weekOf: string; smoothness: number; clarity: number; comfort: number; satisfaction: number; notes: string; sample?: boolean }
export interface Routine { days: number[]; timeOfDay: "Morning" | "Evening" | "Flexible"; steps: string[]; notes: string }
export interface Reminders { enabled: boolean; time: string; days: number[]; notify: boolean; checkInEnabled: boolean; checkInDay: number }
export interface Product { openedOn: string; sizeMl: number | null; notes: string }
export interface Profile { name: string; goals: string[] }
export interface AppData {
  version: 1;
  profile: Profile; product: Product; routine: Routine; reminders: Reminders;
  logs: UsageLog[]; journal: JournalEntry[]; checkins: CheckIn[];
}

export const STORAGE_KEY = "bodycare-tracker:v1";
export function defaultData(): AppData {
  return {
    version: 1,
    profile: { name: "", goals: [] },
    product: { openedOn: "", sizeMl: null, notes: "" },
    routine: { days: [], timeOfDay: "Flexible", steps: [], notes: "" },
    reminders: { enabled: false, time: "20:00", days: [], notify: false, checkInEnabled: false, checkInDay: 0 },
    logs: [], journal: [], checkins: [],
  };
}
const SERVER_SNAPSHOT = defaultData();

let state: AppData = SERVER_SNAPSHOT;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppData>;
      const d = defaultData();
      state = {
        ...d, ...parsed, version: 1,
        profile: { ...d.profile, ...parsed.profile },
        product: { ...d.product, ...parsed.product },
        routine: { ...d.routine, ...parsed.routine },
        reminders: { ...d.reminders, ...parsed.reminders },
        logs: parsed.logs ?? [], journal: parsed.journal ?? [], checkins: parsed.checkins ?? [],
      };
    }
  } catch {
    state = defaultData();
  }
}

export function getData(): AppData { load(); return state; }

/** Applies a change and saves it. Returns false (and keeps the old data) if the browser storage is full. */
export function update(fn: (d: AppData) => AppData): boolean {
  load();
  const next = fn(state);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    return false;
  }
  state = next;
  listeners.forEach((l) => l());
  return true;
}

export function resetAll() {
  window.localStorage.removeItem(STORAGE_KEY);
  state = defaultData();
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) { listeners.add(l); return () => listeners.delete(l); }

export function useAppData(): AppData {
  return useSyncExternalStore(subscribe, getData, () => SERVER_SNAPSHOT);
}

export function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now() + Math.random());
}

export function hasSample(d: AppData): boolean {
  return d.logs.some((x) => x.sample) || d.journal.some((x) => x.sample) || d.checkins.some((x) => x.sample);
}

export function withoutSample(d: AppData): AppData {
  return { ...d, logs: d.logs.filter((x) => !x.sample), journal: d.journal.filter((x) => !x.sample), checkins: d.checkins.filter((x) => !x.sample) };
}

/** Sample entries, all flagged sample: true, so they can be labelled and removed. */
export function withSample(d: AppData, today = todayKey()): AppData {
  const base = withoutSample(d);
  const logs: UsageLog[] = [];
  const pattern = [0, 2, 3, 5, 7, 9, 10, 12, 14, 16, 17, 19];
  pattern.forEach((back, i) => {
    logs.push({ id: newId(), date: addDays(today, -back), time: i % 2 ? "21:00" : "08:30", areas: i % 3 ? ["Back", "Shoulders"] : ["Chest"], notes: "Sample entry", sample: true });
  });
  const ws = weekStart(today);
  const checkins: CheckIn[] = [2, 1, 0].map((w, i) => ({
    id: newId(), weekOf: addDays(ws, -7 * w), smoothness: 2 + i, clarity: 2 + i, comfort: 4, satisfaction: 3 + (i > 1 ? 1 : 0), notes: "Sample check-in", sample: true,
  }));
  const journal: JournalEntry[] = [
    { id: newId(), date: addDays(today, -1), skinFeel: 4, comfort: 4, notes: "Sample note: skin felt comfortable after showering.", sample: true },
    { id: newId(), date: addDays(today, -8), skinFeel: 3, comfort: 4, notes: "Sample note: a little dry on the shoulders.", sample: true },
  ];
  return { ...base, logs: [...base.logs, ...logs], journal: [...base.journal, ...journal], checkins: [...base.checkins, ...checkins] };
}

export function sortDesc<T extends { date: string }>(xs: T[]): T[] {
  return [...xs].sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1));
}
export function isFuture(key: string): boolean { return parseKey(key).getTime() > parseKey(todayKey()).getTime(); }