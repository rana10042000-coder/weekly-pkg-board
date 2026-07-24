export type DayKey = "monday" | "tuesday" | "wednesday" | "thursday" | "friday";

export const DAY_KEYS: DayKey[] = ["monday", "tuesday", "wednesday", "thursday", "friday"];

export const DAY_LABELS: Record<DayKey, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
};

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  note: string;
  completedAt: string | null; // ISO timestamp
  lastModifiedAt: string; // ISO timestamp
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  collapsed: boolean;
  tasks: Task[];
}

export interface DayPlan {
  key: DayKey;
  categories: Category[];
}

export interface WeekData {
  id: string; // Monday date, e.g. "2026-07-20"
  startDate: string; // ISO date of Monday
  endDate: string; // ISO date of Friday
  days: Record<DayKey, DayPlan>;
  notes: string;
  createdAt: string;
  updatedAt: string;
  archived: boolean;
}

export type ThemeMode = "light" | "dark" | "system";

export interface AppSettings {
  theme: ThemeMode;
  teamName: string;
}

export interface AppState {
  version: number;
  weeks: Record<string, WeekData>;
  currentWeekId: string;
  settings: AppSettings;
}

export interface WeekStats {
  totalTasks: number;
  completedTasks: number;
  remainingTasks: number;
  completionPct: number;
  tasksCompletedToday: number;
  tasksCompletedThisWeek: number;
  perDay: Record<DayKey, { total: number; completed: number; pct: number }>;
  mostProductiveDay: DayKey | null;
  leastProductiveDay: DayKey | null;
  averageDailyCompletion: number;
}

export interface OverallStats {
  weeklyStreak: number;
  archivedWeeksCount: number;
  totalWeeksTracked: number;
}
