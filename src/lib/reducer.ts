import type { AppState, DayKey, ThemeMode, WeekData } from "@/types";
import { generateId } from "@/lib/id";
import { ensureWeek } from "@/lib/weekOps";
import { buildDefaultDays, buildEmptyDays } from "@/data/defaultTemplate";

export type Action =
  | { type: "SET_STATE"; state: AppState }
  | { type: "SET_CURRENT_WEEK"; weekId: string }
  | { type: "TOGGLE_TASK"; weekId: string; day: DayKey; categoryId: string; taskId: string }
  | { type: "UPDATE_TASK_TEXT"; weekId: string; day: DayKey; categoryId: string; taskId: string; text: string }
  | { type: "UPDATE_TASK_NOTE"; weekId: string; day: DayKey; categoryId: string; taskId: string; note: string }
  | { type: "ADD_TASK"; weekId: string; day: DayKey; categoryId: string; text: string }
  | { type: "DELETE_TASK"; weekId: string; day: DayKey; categoryId: string; taskId: string }
  | { type: "ADD_CATEGORY"; weekId: string; day: DayKey; name: string }
  | { type: "RENAME_CATEGORY"; weekId: string; day: DayKey; categoryId: string; name: string }
  | { type: "DELETE_CATEGORY"; weekId: string; day: DayKey; categoryId: string }
  | { type: "TOGGLE_CATEGORY_COLLAPSE"; weekId: string; day: DayKey; categoryId: string }
  | { type: "SET_WEEK_NOTES"; weekId: string; notes: string }
  | { type: "START_NEW_WEEK"; weekId: string; useTemplate: boolean }
  | { type: "SET_THEME"; theme: ThemeMode }
  | { type: "SET_TEAM_NAME"; teamName: string }
  | { type: "MERGE_WEEKS"; weeks: WeekData[] }
  | { type: "REPLACE_WEEK"; week: WeekData }
  | { type: "SET_WEEK_ARCHIVED"; weekId: string; archived: boolean }
  | { type: "DELETE_WEEK"; weekId: string };

function touchWeek(state: AppState, weekId: string, mutate: (week: WeekData) => WeekData): AppState {
  const week = state.weeks[weekId];
  if (!week) return state;
  const updated = { ...mutate(week), updatedAt: new Date().toISOString() };
  return { ...state, weeks: { ...state.weeks, [weekId]: updated } };
}

export function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "SET_STATE":
      return action.state;

    case "SET_CURRENT_WEEK": {
      const next = ensureWeek(state, action.weekId);
      return { ...next, currentWeekId: action.weekId };
    }

    case "TOGGLE_TASK":
      return touchWeek(state, action.weekId, (week) => ({
        ...week,
        days: {
          ...week.days,
          [action.day]: {
            ...week.days[action.day],
            categories: week.days[action.day].categories.map((cat) =>
              cat.id !== action.categoryId
                ? cat
                : {
                    ...cat,
                    tasks: cat.tasks.map((t) => {
                      if (t.id !== action.taskId) return t;
                      const completed = !t.completed;
                      const now = new Date().toISOString();
                      return { ...t, completed, completedAt: completed ? now : null, lastModifiedAt: now };
                    }),
                  }
            ),
          },
        },
      }));

    case "UPDATE_TASK_TEXT":
      return touchWeek(state, action.weekId, (week) => ({
        ...week,
        days: {
          ...week.days,
          [action.day]: {
            ...week.days[action.day],
            categories: week.days[action.day].categories.map((cat) =>
              cat.id !== action.categoryId
                ? cat
                : {
                    ...cat,
                    tasks: cat.tasks.map((t) =>
                      t.id !== action.taskId ? t : { ...t, text: action.text, lastModifiedAt: new Date().toISOString() }
                    ),
                  }
            ),
          },
        },
      }));

    case "UPDATE_TASK_NOTE":
      return touchWeek(state, action.weekId, (week) => ({
        ...week,
        days: {
          ...week.days,
          [action.day]: {
            ...week.days[action.day],
            categories: week.days[action.day].categories.map((cat) =>
              cat.id !== action.categoryId
                ? cat
                : {
                    ...cat,
                    tasks: cat.tasks.map((t) =>
                      t.id !== action.taskId ? t : { ...t, note: action.note, lastModifiedAt: new Date().toISOString() }
                    ),
                  }
            ),
          },
        },
      }));

    case "ADD_TASK":
      return touchWeek(state, action.weekId, (week) => {
        const now = new Date().toISOString();
        return {
          ...week,
          days: {
            ...week.days,
            [action.day]: {
              ...week.days[action.day],
              categories: week.days[action.day].categories.map((cat) =>
                cat.id !== action.categoryId
                  ? cat
                  : {
                      ...cat,
                      tasks: [
                        ...cat.tasks,
                        {
                          id: generateId("task"),
                          text: action.text,
                          completed: false,
                          note: "",
                          completedAt: null,
                          lastModifiedAt: now,
                          createdAt: now,
                        },
                      ],
                    }
              ),
            },
          },
        };
      });

    case "DELETE_TASK":
      return touchWeek(state, action.weekId, (week) => ({
        ...week,
        days: {
          ...week.days,
          [action.day]: {
            ...week.days[action.day],
            categories: week.days[action.day].categories.map((cat) =>
              cat.id !== action.categoryId ? cat : { ...cat, tasks: cat.tasks.filter((t) => t.id !== action.taskId) }
            ),
          },
        },
      }));

    case "ADD_CATEGORY":
      return touchWeek(state, action.weekId, (week) => ({
        ...week,
        days: {
          ...week.days,
          [action.day]: {
            ...week.days[action.day],
            categories: [
              ...week.days[action.day].categories,
              { id: generateId("cat"), name: action.name, collapsed: false, tasks: [] },
            ],
          },
        },
      }));

    case "RENAME_CATEGORY":
      return touchWeek(state, action.weekId, (week) => ({
        ...week,
        days: {
          ...week.days,
          [action.day]: {
            ...week.days[action.day],
            categories: week.days[action.day].categories.map((cat) =>
              cat.id !== action.categoryId ? cat : { ...cat, name: action.name }
            ),
          },
        },
      }));

    case "DELETE_CATEGORY":
      return touchWeek(state, action.weekId, (week) => ({
        ...week,
        days: {
          ...week.days,
          [action.day]: {
            ...week.days[action.day],
            categories: week.days[action.day].categories.filter((c) => c.id !== action.categoryId),
          },
        },
      }));

    case "TOGGLE_CATEGORY_COLLAPSE":
      return touchWeek(state, action.weekId, (week) => ({
        ...week,
        days: {
          ...week.days,
          [action.day]: {
            ...week.days[action.day],
            categories: week.days[action.day].categories.map((cat) =>
              cat.id !== action.categoryId ? cat : { ...cat, collapsed: !cat.collapsed }
            ),
          },
        },
      }));

    case "SET_WEEK_NOTES":
      return touchWeek(state, action.weekId, (week) => ({ ...week, notes: action.notes }));

    case "START_NEW_WEEK": {
      const now = new Date().toISOString();
      // Archive current week automatically before switching, if it has content.
      return {
        ...state,
        currentWeekId: action.weekId,
        weeks: {
          ...state.weeks,
          [action.weekId]:
            state.weeks[action.weekId] ??
            (() => {
              const monday = new Date(action.weekId);
              const friday = new Date(monday);
              friday.setDate(monday.getDate() + 4);
              return {
                id: action.weekId,
                startDate: action.weekId,
                endDate: friday.toISOString().slice(0, 10),
                days: action.useTemplate ? buildDefaultDays() : buildEmptyDays(),
                notes: "",
                createdAt: now,
                updatedAt: now,
                archived: false,
              };
            })(),
        },
      };
    }

    case "SET_THEME":
      return { ...state, settings: { ...state.settings, theme: action.theme } };

    case "SET_TEAM_NAME":
      return { ...state, settings: { ...state.settings, teamName: action.teamName } };

    case "MERGE_WEEKS": {
      const weeks = { ...state.weeks };
      for (const w of action.weeks) {
        weeks[w.id] = w;
      }
      return { ...state, weeks };
    }

    case "REPLACE_WEEK":
      return { ...state, weeks: { ...state.weeks, [action.week.id]: action.week } };

    case "SET_WEEK_ARCHIVED":
      return touchWeek(state, action.weekId, (week) => ({ ...week, archived: action.archived }));

    case "DELETE_WEEK": {
      const weeks = { ...state.weeks };
      delete weeks[action.weekId];
      return { ...state, weeks };
    }

    default:
      return state;
  }
}
