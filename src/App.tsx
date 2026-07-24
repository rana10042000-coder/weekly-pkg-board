import { useCallback, useMemo, useRef, useState } from "react";
import type { DayKey, ThemeMode } from "@/types";
import { DAY_KEYS } from "@/types";
import { useAppState } from "@/hooks/useAppState";
import { useTheme } from "@/hooks/useTheme";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { computeWeekStats, computeOverallStats, dayLabelDate } from "@/lib/stats";
import { nextWeekId, prevWeekId, thisWeekId } from "@/lib/weekOps";
import { exportWeekToExcel, downloadBlob } from "@/lib/exportExcel";
import { exportWeekToPdf } from "@/lib/exportPdf";
import { importFile, ImportValidationError } from "@/lib/importData";
import { generateId } from "@/lib/id";
import { STATE_VERSION } from "@/lib/repository";

import { Header, type ViewName } from "@/components/checklist/Header";
import { WeekNav } from "@/components/checklist/WeekNav";
import { DayColumn } from "@/components/checklist/DayColumn";
import { NotesSection } from "@/components/checklist/NotesSection";
import { StatsDashboard } from "@/components/checklist/StatsDashboard";
import { ArchiveView } from "@/components/checklist/ArchiveView";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Toast, type ToastMessage } from "@/components/ui/toast";

export default function App() {
  const { state, loaded, dispatch, undo, redo, canUndo, canRedo, replaceState } = useAppState();
  useTheme(state.settings.theme);

  const [view, setView] = useState<ViewName>("board");
  const [searchTerm, setSearchTerm] = useState("");
  const [confirmNewWeek, setConfirmNewWeek] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const searchRef = useRef<HTMLInputElement>(null);

  const pushToast = useCallback((kind: ToastMessage["kind"], text: string) => {
    setToasts((prev) => [...prev, { id: generateId("toast"), kind, text }]);
  }, []);
  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const week = state.weeks[state.currentWeekId];
  const weekStats = useMemo(() => (week ? computeWeekStats(week) : null), [week]);
  const overallStats = useMemo(() => computeOverallStats(state), [state]);

  const goPrev = useCallback(() => dispatch({ type: "SET_CURRENT_WEEK", weekId: prevWeekId(state.currentWeekId) }), [dispatch, state.currentWeekId]);
  const goNext = useCallback(() => dispatch({ type: "SET_CURRENT_WEEK", weekId: nextWeekId(state.currentWeekId) }), [dispatch, state.currentWeekId]);
  const goToday = useCallback(() => dispatch({ type: "SET_CURRENT_WEEK", weekId: thisWeekId() }), [dispatch]);
  const jumpToWeek = useCallback((id: string) => dispatch({ type: "SET_CURRENT_WEEK", weekId: id }), [dispatch]);

  const startNewWeek = useCallback(() => {
    const oldId = state.currentWeekId;
    const newId = nextWeekId(oldId);
    dispatch({ type: "SET_WEEK_ARCHIVED", weekId: oldId, archived: true });
    dispatch({ type: "START_NEW_WEEK", weekId: newId, useTemplate: true });
    setConfirmNewWeek(false);
    pushToast("success", "Started a new week. The previous week was moved to the archive.");
  }, [dispatch, state.currentWeekId, pushToast]);

  const withWeek = (fn: (weekId: string) => void) => fn(state.currentWeekId);

  const onToggleTask = (day: DayKey, categoryId: string, taskId: string) =>
    withWeek((weekId) => dispatch({ type: "TOGGLE_TASK", weekId, day, categoryId, taskId }));
  const onTaskTextChange = (day: DayKey, categoryId: string, taskId: string, text: string) =>
    withWeek((weekId) => dispatch({ type: "UPDATE_TASK_TEXT", weekId, day, categoryId, taskId, text }));
  const onTaskNoteChange = (day: DayKey, categoryId: string, taskId: string, note: string) =>
    withWeek((weekId) => dispatch({ type: "UPDATE_TASK_NOTE", weekId, day, categoryId, taskId, note }));
  const onDeleteTask = (day: DayKey, categoryId: string, taskId: string) =>
    withWeek((weekId) => dispatch({ type: "DELETE_TASK", weekId, day, categoryId, taskId }));
  const onAddTask = (day: DayKey, categoryId: string, text: string) =>
    withWeek((weekId) => dispatch({ type: "ADD_TASK", weekId, day, categoryId, text }));
  const onToggleCollapse = (day: DayKey, categoryId: string) =>
    withWeek((weekId) => dispatch({ type: "TOGGLE_CATEGORY_COLLAPSE", weekId, day, categoryId }));
  const onRenameCategory = (day: DayKey, categoryId: string, name: string) =>
    withWeek((weekId) => dispatch({ type: "RENAME_CATEGORY", weekId, day, categoryId, name }));
  const onDeleteCategory = (day: DayKey, categoryId: string) =>
    withWeek((weekId) => dispatch({ type: "DELETE_CATEGORY", weekId, day, categoryId }));
  const onAddCategory = (day: DayKey, name: string) =>
    withWeek((weekId) => dispatch({ type: "ADD_CATEGORY", weekId, day, name }));
  const onNotesChange = (notes: string) =>
    withWeek((weekId) => dispatch({ type: "SET_WEEK_NOTES", weekId, notes }));

  const doExportExcel = useCallback(() => {
    if (!week) return;
    exportWeekToExcel(week, state.settings.teamName);
  }, [week, state.settings.teamName]);
  const doExportPdf = useCallback(() => {
    if (!week) return;
    void exportWeekToPdf(week, state.settings.teamName);
  }, [week, state.settings.teamName]);
  const doExportBackup = useCallback(() => {
    const payload = { ...state, version: STATE_VERSION };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    downloadBlob(blob, `weekly-board-backup_${new Date().toISOString().slice(0, 10)}.json`);
    pushToast("success", "Full backup exported.");
  }, [state, pushToast]);

  const doImportFile = useCallback(
    async (file: File) => {
      try {
        const result = await importFile(file, state.currentWeekId);
        if (result.kind === "full-state" && result.state) {
          replaceState({ ...result.state, version: STATE_VERSION });
          pushToast("success", "Backup restored. All weeks, notes, and settings were replaced.");
        } else if (result.weeks) {
          dispatch({ type: "MERGE_WEEKS", weeks: result.weeks });
          pushToast("success", `Imported ${result.weeks.length} week${result.weeks.length === 1 ? "" : "s"} of tasks.`);
        }
      } catch (err) {
        const message = err instanceof ImportValidationError ? err.message : "Something went wrong reading that file.";
        pushToast("error", message);
      }
    },
    [dispatch, replaceState, state.currentWeekId, pushToast]
  );

  const onOpenWeekFromArchive = (id: string) => {
    dispatch({ type: "SET_CURRENT_WEEK", weekId: id });
    setView("board");
  };
  const onToggleArchived = (id: string, archived: boolean) =>
    dispatch({ type: "SET_WEEK_ARCHIVED", weekId: id, archived });
  const onDeleteWeek = (id: string) => {
    dispatch({ type: "DELETE_WEEK", weekId: id });
    if (id === state.currentWeekId) {
      dispatch({ type: "SET_CURRENT_WEEK", weekId: thisWeekId() });
    }
  };
  const onExportWeekFromArchive = (id: string) => {
    const w = state.weeks[id];
    if (w) exportWeekToExcel(w, state.settings.teamName);
  };

  useKeyboardShortcuts({
    onUndo: undo,
    onRedo: redo,
    onSearchFocus: () => searchRef.current?.focus(),
    onNewWeek: () => setConfirmNewWeek(true),
    onExport: doExportExcel,
    onPrevWeek: goPrev,
    onNextWeek: goNext,
  });

  if (!loaded || !week || !weekStats) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--paper)] text-[var(--ink-soft)]">
        Loading your board…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--paper)]">
      <Header
        ref={searchRef}
        teamName={state.settings.teamName}
        onTeamNameChange={(v) => dispatch({ type: "SET_TEAM_NAME", teamName: v })}
        view={view}
        onViewChange={setView}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        theme={state.settings.theme}
        onThemeChange={(t: ThemeMode) => dispatch({ type: "SET_THEME", theme: t })}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        onExportExcel={doExportExcel}
        onExportPdf={doExportPdf}
        onExportBackup={doExportBackup}
        onImportFile={doImportFile}
      />

      <main className="mx-auto max-w-[1400px] space-y-5 px-4 py-5 sm:px-6">
        {view === "board" && (
          <>
            <WeekNav
              state={state}
              onPrev={goPrev}
              onNext={goNext}
              onJumpToWeek={jumpToWeek}
              onThisWeek={goToday}
              onStartNewWeek={() => setConfirmNewWeek(true)}
            />

            <div className="flex gap-4 overflow-x-auto pb-2">
              {DAY_KEYS.map((dayKey) => (
                <DayColumn
                  key={dayKey}
                  day={week.days[dayKey]}
                  dateISO={dayLabelDate(week, dayKey)}
                  isToday={dayLabelDate(week, dayKey) === new Date().toISOString().slice(0, 10)}
                  stats={weekStats.perDay[dayKey]}
                  searchTerm={searchTerm}
                  onToggleTask={(catId, taskId) => onToggleTask(dayKey, catId, taskId)}
                  onTaskTextChange={(catId, taskId, text) => onTaskTextChange(dayKey, catId, taskId, text)}
                  onTaskNoteChange={(catId, taskId, note) => onTaskNoteChange(dayKey, catId, taskId, note)}
                  onDeleteTask={(catId, taskId) => onDeleteTask(dayKey, catId, taskId)}
                  onAddTask={(catId, text) => onAddTask(dayKey, catId, text)}
                  onToggleCollapse={(catId) => onToggleCollapse(dayKey, catId)}
                  onRenameCategory={(catId, name) => onRenameCategory(dayKey, catId, name)}
                  onDeleteCategory={(catId) => onDeleteCategory(dayKey, catId)}
                  onAddCategory={(name) => onAddCategory(dayKey, name)}
                />
              ))}
            </div>

            <NotesSection notes={week.notes} onChange={onNotesChange} />
          </>
        )}

        {view === "stats" && overallStats && <StatsDashboard week={weekStats} overall={overallStats} />}

        {view === "archive" && (
          <ArchiveView
            state={state}
            onOpenWeek={onOpenWeekFromArchive}
            onToggleArchived={onToggleArchived}
            onDeleteWeek={onDeleteWeek}
            onExportWeek={onExportWeekFromArchive}
          />
        )}
      </main>

      <ConfirmDialog
        open={confirmNewWeek}
        title="Start a new week?"
        description="This archives the week you're currently viewing and creates a fresh checklist for next week from your default template. You can always find the old week in the Archive."
        confirmLabel="Start new week"
        onConfirm={startNewWeek}
        onCancel={() => setConfirmNewWeek(false)}
      />

      <div className="fixed bottom-4 right-4 z-50 flex w-80 flex-col gap-2">
        {toasts.map((t) => (
          <Toast key={t.id} message={t} onDismiss={() => dismissToast(t.id)} />
        ))}
      </div>
    </div>
  );
}
