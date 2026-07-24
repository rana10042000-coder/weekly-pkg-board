import type { AppState } from "@/types";
import { weekIdFor } from "@/lib/dates";
import { buildDefaultDays } from "@/data/defaultTemplate";

const STORAGE_KEY = "weekly-board:state:v1";
export const STATE_VERSION = 1;

/**
 * DataRepository is an async-first abstraction so the localStorage
 * implementation can be swapped for a Supabase/Firebase-backed one
 * later without touching any component or hook code.
 */
export interface DataRepository {
  loadState(): Promise<AppState | null>;
  saveState(state: AppState): Promise<void>;
  clearState(): Promise<void>;
}

export class LocalStorageRepository implements DataRepository {
  async loadState(): Promise<AppState | null> {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AppState;
      if (!parsed || typeof parsed !== "object" || !parsed.weeks) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  async saveState(state: AppState): Promise<void> {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  async clearState(): Promise<void> {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}

export const repository: DataRepository = new LocalStorageRepository();

export function createInitialState(): AppState {
  const now = new Date();
  const weekId = weekIdFor(now);
  const monday = new Date(weekId);
  const friday = new Date(monday);
  friday.setDate(monday.getDate() + 4);

  return {
    version: STATE_VERSION,
    currentWeekId: weekId,
    settings: {
      theme: "system",
      teamName: "Packaging Graphic Team",
    },
    weeks: {
      [weekId]: {
        id: weekId,
        startDate: weekId,
        endDate: friday.toISOString().slice(0, 10),
        days: buildDefaultDays(),
        notes: "",
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        archived: false,
      },
    },
  };
}
