import type { AppState, DayKey, WeekData, WeekStats, OverallStats } from "@/types";
import { DAY_KEYS } from "@/types";
import { isDateToday, dayDateForWeek, toISODate } from "@/lib/dates";

export function computeWeekStats(week: WeekData): WeekStats {
  let totalTasks = 0;
  let completedTasks = 0;
  let tasksCompletedToday = 0;
  const perDay: WeekStats["perDay"] = {} as WeekStats["perDay"];

  for (const dayKey of DAY_KEYS) {
    const day = week.days[dayKey];
    let dayTotal = 0;
    let dayCompleted = 0;
    for (const cat of day.categories) {
      for (const task of cat.tasks) {
        dayTotal++;
        totalTasks++;
        if (task.completed) {
          dayCompleted++;
          completedTasks++;
          if (task.completedAt && isDateToday(task.completedAt.slice(0, 10))) {
            tasksCompletedToday++;
          }
        }
      }
    }
    perDay[dayKey] = {
      total: dayTotal,
      completed: dayCompleted,
      pct: dayTotal === 0 ? 0 : Math.round((dayCompleted / dayTotal) * 100),
    };
  }

  const eligibleDays = DAY_KEYS.filter((k) => perDay[k].total > 0);
  let mostProductiveDay: DayKey | null = null;
  let leastProductiveDay: DayKey | null = null;
  if (eligibleDays.length > 0) {
    mostProductiveDay = eligibleDays.reduce((best, k) =>
      perDay[k].pct > perDay[best].pct ? k : best
    , eligibleDays[0]);
    leastProductiveDay = eligibleDays.reduce((worst, k) =>
      perDay[k].pct < perDay[worst].pct ? k : worst
    , eligibleDays[0]);
  }

  const averageDailyCompletion =
    eligibleDays.length === 0
      ? 0
      : Math.round(
          eligibleDays.reduce((sum, k) => sum + perDay[k].pct, 0) / eligibleDays.length
        );

  return {
    totalTasks,
    completedTasks,
    remainingTasks: totalTasks - completedTasks,
    completionPct: totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100),
    tasksCompletedToday,
    tasksCompletedThisWeek: completedTasks,
    perDay,
    mostProductiveDay,
    leastProductiveDay,
    averageDailyCompletion,
  };
}

/** A week "counts" toward a streak if it has at least one completed task, or is fully complete. */
export function computeOverallStats(state: AppState, streakThresholdPct = 50): OverallStats {
  const weekIds = Object.keys(state.weeks).sort((a, b) => (a < b ? 1 : -1));
  const archivedWeeksCount = weekIds.filter((id) => state.weeks[id].archived).length;

  let streak = 0;
  for (const id of weekIds) {
    const week = state.weeks[id];
    const s = computeWeekStats(week);
    if (s.totalTasks === 0) continue;
    if (s.completionPct >= streakThresholdPct) {
      streak++;
    } else {
      break;
    }
  }

  return {
    weeklyStreak: streak,
    archivedWeeksCount,
    totalWeeksTracked: weekIds.length,
  };
}

export function dayLabelDate(week: WeekData, dayKey: DayKey): string {
  return toISODate(dayDateForWeek(week.startDate, dayKey));
}
