import type { AppState, WeekData } from "@/types";
import { weekIdFor, shiftWeek } from "@/lib/dates";
import { buildDefaultDays, buildEmptyDays } from "@/data/defaultTemplate";
import { addDays, parseISO, format } from "date-fns";

export function buildWeek(weekId: string, useTemplate: boolean): WeekData {
  const monday = parseISO(weekId);
  const friday = addDays(monday, 4);
  const now = new Date().toISOString();
  return {
    id: weekId,
    startDate: weekId,
    endDate: format(friday, "yyyy-MM-dd"),
    days: useTemplate ? buildDefaultDays() : buildEmptyDays(),
    notes: "",
    createdAt: now,
    updatedAt: now,
    archived: false,
  };
}

/** Ensures a week exists in state (creating from template if missing) and returns updated state + id. */
export function ensureWeek(state: AppState, weekId: string): AppState {
  if (state.weeks[weekId]) return state;
  return {
    ...state,
    weeks: {
      ...state.weeks,
      [weekId]: buildWeek(weekId, true),
    },
  };
}

export function nextWeekId(currentWeekId: string): string {
  return shiftWeek(currentWeekId, 1);
}

export function prevWeekId(currentWeekId: string): string {
  return shiftWeek(currentWeekId, -1);
}

export function thisWeekId(): string {
  return weekIdFor(new Date());
}

export function sortedWeekIds(state: AppState): string[] {
  return Object.keys(state.weeks).sort((a, b) => (a < b ? 1 : -1));
}
