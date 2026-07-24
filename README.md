# Weekly Board — Weekly Work Checklist Tracker

A digital weekly productivity tracker inspired by a paper "Weekly Work Checklist" planner. Track daily tasks by category, keep every week's data separate, see stats, export to Excel/PDF, and pick up right where you left off — all stored locally in your browser.

Built with React + Vite + TypeScript + Tailwind CSS.

## Features

- **Weekly board** — Monday–Friday columns, each with collapsible categories and checkable tasks
- **Per-task metadata** — completion timestamp, last-modified timestamp, optional note
- **Week system** — every week is stored separately by its Monday date; navigate prev/next/today or jump to any saved week
- **Start New Week** — one click, with a confirmation dialog, archives the current week and creates a fresh one from your template
- **Archive** — browse, reopen, export, unarchive, or delete any past week
- **Stats dashboard** — completion %, completed/remaining, completed today, most/least productive day, average daily completion, weekly streak, archived week count
- **Search** — filter tasks across the current week (`⌘/Ctrl K` to focus)
- **Undo / redo** — full action history (`⌘/Ctrl Z`, `⌘/Ctrl Shift Z`)
- **Light / dark / system theme**
- **Export** — Excel (.xlsx, via ExcelJS: summary + daily checklist + notes sheets) and PDF (via jsPDF)
- **Import** — JSON (full backup or single week), CSV, or Excel, with validation errors surfaced as toasts
- **Autosave** — every change is debounced and saved to `localStorage`
- **Keyboard shortcuts** — see below
- **Responsive** — desktop-first, usable on tablet and mobile (day columns become horizontally scrollable)

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `⌘/Ctrl K` | Focus search |
| `⌘/Ctrl Z` | Undo |
| `⌘/Ctrl Shift Z` (or `⌘/Ctrl Y`) | Redo |
| `⌘/Ctrl N` | Start new week (opens confirmation) |
| `⌘/Ctrl E` | Export current week to Excel |
| `Alt ←` / `Alt →` | Previous / next week |

## Getting started

```bash
npm install
npm run dev
```

Open the printed local URL (typically `http://localhost:5173`).

Other scripts:

```bash
npm run build    # type-check + production build to dist/
npm run preview  # preview the production build locally
npm run lint     # oxlint
```

## Project structure

```
src/
  types/           # Core TypeScript types (Task, Category, WeekData, AppState, ...)
  data/             # Default checklist template used for new weeks
  lib/
    repository.ts   # Storage abstraction (DataRepository interface + LocalStorageRepository)
    reducer.ts       # All state mutations as a pure reducer
    weekOps.ts        # Week id math, ensuring/creating weeks
    stats.ts          # Weekly + overall statistics calculations
    dates.ts           # Date/week helpers (date-fns based)
    exportExcel.ts       # ExcelJS-based .xlsx export
    exportPdf.ts           # jsPDF-based .pdf export
    importData.ts           # JSON/CSV/XLSX import + validation
  hooks/
    useAppState.ts    # Load/save state, dispatch, undo/redo history
    useTheme.ts        # Applies light/dark/system theme
    useKeyboardShortcuts.ts
  components/
    ui/               # Small reusable primitives (Button, Card, Dialog, Toast, ...)
    checklist/         # Feature components (DayColumn, WeekNav, StatsDashboard, ArchiveView, ...)
  App.tsx             # Wires state + views together
```

### Why it's structured this way

State mutations all flow through a single reducer (`lib/reducer.ts`) driven by a typed `Action` union, and persistence goes through a `DataRepository` interface (`lib/repository.ts`). Today the only implementation is `LocalStorageRepository`, but the interface is intentionally async (`Promise`-returning) so a future `SupabaseRepository` or `FirebaseRepository` can be dropped in without touching any component, hook, or the reducer. The `AppState` shape (weeks keyed by Monday-date id, settings, current week pointer) also maps cleanly onto a future `weeks` table with a `user_id` foreign key.

## Data model

- **AppState** — `{ weeks: Record<weekId, WeekData>, currentWeekId, settings }`
- **WeekData** — id is the ISO date of that week's Monday; contains `days` (Monday–Friday), `notes`, `archived`, timestamps
- **DayPlan** — a list of `Category` objects
- **Category** — name, collapsed state, list of `Task`
- **Task** — text, `completed`, `note`, `completedAt`, `lastModifiedAt`, `createdAt`

Everything is stored in a single `localStorage` key (`weekly-board:state:v1`) as JSON.

## Import / export formats

- **Excel export** (`.xlsx`): "Weekly Summary", "Daily Checklist" (Day, Category, Task, Completed, Completed At, Note), and "Weekly Notes" sheets.
- **PDF export** (`.pdf`): a printable per-day breakdown with a checklist table and notes.
- **Full backup** (`.json`): the entire `AppState` — every week, all settings. Importing a backup file replaces all local data (you'll get a confirmation toast after it happens).
- **Single-week import**: a JSON object shaped like `WeekData`, or a `.csv`/`.xlsx` with `Day, Category, Task, Completed, Completed At, Note` columns (matching this app's own export format) — either merges into your existing weeks by week id.
- Invalid files show an inline error toast explaining what didn't match.

## Customizing the default template

New weeks are seeded from `src/data/defaultTemplate.ts`. Edit the categories/tasks there to match your team's actual workflow — everything is also editable directly in the UI (add/rename/delete categories and tasks per day) after a week is created.

## Deploying to Netlify

1. Push this project to a Git repository (GitHub/GitLab/Bitbucket).
2. In Netlify: **Add new site → Import an existing project**, and pick the repo.
3. Build settings (already configured via `netlify.toml`, but shown here for reference):
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Deploy. `netlify.toml` also includes an SPA redirect rule (`/* → /index.html`) so client-side routing/state doesn't 404 on refresh.

Alternatively, via the Netlify CLI:

```bash
npm install -g netlify-cli
npm run build
netlify deploy --prod --dir=dist
```

## Notes & limitations

- All data lives in the browser's `localStorage`, scoped to the device/browser you're using — it does not sync across devices. Use **Export full backup (JSON)** periodically, or before clearing browser data, and **Import** it on another device/browser to move your data.
- The weekly streak stat counts consecutive weeks (most recent first) with ≥50% completion.
- Undo/redo history is kept in memory only (up to 60 steps) and resets on page reload; it does not rewrite your saved history file.
