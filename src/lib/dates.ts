import { addDays, format, startOfWeek, isToday as fnsIsToday, parseISO } from "date-fns";
import type { DayKey } from "@/types";
import { DAY_KEYS } from "@/types";

export function toISODate(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

export function mondayOf(date: Date): Date {
  return startOfWeek(date, { weekStartsOn: 1 });
}

export function weekIdFor(date: Date): string {
  return toISODate(mondayOf(date));
}

export function weekRangeLabel(startISO: string, endISO: string): string {
  const s = parseISO(startISO);
  const e = parseISO(endISO);
  const sameMonth = s.getMonth() === e.getMonth();
  const left = format(s, sameMonth ? "MMM d" : "MMM d");
  const right = format(e, "MMM d, yyyy");
  return `${left} – ${right}`;
}

export function shiftWeek(weekId: string, deltaWeeks: number): string {
  const monday = parseISO(weekId);
  return toISODate(addDays(monday, deltaWeeks * 7));
}

export function dayDateForWeek(weekId: string, dayKey: DayKey): Date {
  const idx = DAY_KEYS.indexOf(dayKey);
  return addDays(parseISO(weekId), idx);
}

export function isDateToday(iso: string): boolean {
  return fnsIsToday(parseISO(iso));
}

export function currentDayKey(): DayKey | null {
  const jsDay = new Date().getDay(); // 0 Sun .. 6 Sat
  const map: Record<number, DayKey | null> = {
    0: null,
    1: "monday",
    2: "tuesday",
    3: "wednesday",
    4: "thursday",
    5: "friday",
    6: null,
  };
  return map[jsDay];
}

export function todayISODate(): string {
  return toISODate(new Date());
}
