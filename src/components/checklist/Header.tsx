import { forwardRef } from "react";
import { Moon, Redo2, Sun, SunMoon, Undo2 } from "lucide-react";
import type { ThemeMode } from "@/types";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/checklist/SearchBar";
import { ImportExportMenu } from "@/components/checklist/ImportExportMenu";
import { cn } from "@/lib/utils";

export type ViewName = "board" | "stats" | "archive";

const TABS: { key: ViewName; label: string }[] = [
  { key: "board", label: "Board" },
  { key: "stats", label: "Stats" },
  { key: "archive", label: "Archive" },
];

export const Header = forwardRef<
  HTMLInputElement,
  {
    teamName: string;
    onTeamNameChange: (v: string) => void;
    view: ViewName;
    onViewChange: (v: ViewName) => void;
    searchTerm: string;
    onSearchChange: (v: string) => void;
    theme: ThemeMode;
    onThemeChange: (t: ThemeMode) => void;
    canUndo: boolean;
    canRedo: boolean;
    onUndo: () => void;
    onRedo: () => void;
    onExportExcel: () => void;
    onExportPdf: () => void;
    onExportBackup: () => void;
    onImportFile: (file: File) => void;
  }
>(function Header(
  {
    teamName,
    onTeamNameChange,
    view,
    onViewChange,
    searchTerm,
    onSearchChange,
    theme,
    onThemeChange,
    canUndo,
    canRedo,
    onUndo,
    onRedo,
    onExportExcel,
    onExportPdf,
    onExportBackup,
    onImportFile,
  },
  searchRef
) {
  const nextTheme: Record<ThemeMode, ThemeMode> = { light: "dark", dark: "system", system: "light" };
  const themeIcon = theme === "light" ? <Sun size={15} /> : theme === "dark" ? <Moon size={15} /> : <SunMoon size={15} />;

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--sand)] bg-[var(--paper)]/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <img src="/stamp.svg" alt="" width={28} height={28} className="opacity-90" />
          <div className="leading-tight">
            <h1 className="font-display text-lg font-bold text-[var(--ink)]">Weekly Board</h1>
            <input
              value={teamName}
              onChange={(e) => onTeamNameChange(e.target.value)}
              className="w-40 bg-transparent font-mono text-[11px] text-[var(--ink-soft)] outline-none focus:border-b focus:border-[var(--rose)]"
              aria-label="Team name"
            />
          </div>
        </div>

        <nav className="ml-1 flex items-center gap-1 rounded-lg bg-[var(--sand)]/60 p-1" aria-label="Views">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => onViewChange(t.key)}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium",
                view === t.key ? "bg-[var(--surface)] text-[var(--ink)] shadow-sm" : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
              )}
              aria-current={view === t.key ? "page" : undefined}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <SearchBar ref={searchRef} value={searchTerm} onChange={onSearchChange} />
          <Button variant="ghost" size="icon" onClick={onUndo} disabled={!canUndo} aria-label="Undo (Ctrl+Z)">
            <Undo2 size={15} />
          </Button>
          <Button variant="ghost" size="icon" onClick={onRedo} disabled={!canRedo} aria-label="Redo (Ctrl+Shift+Z)">
            <Redo2 size={15} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onThemeChange(nextTheme[theme])}
            aria-label={`Theme: ${theme}. Click to change.`}
            title={`Theme: ${theme}`}
          >
            {themeIcon}
          </Button>
          <ImportExportMenu
            onExportExcel={onExportExcel}
            onExportPdf={onExportPdf}
            onExportBackup={onExportBackup}
            onImportFile={onImportFile}
          />
        </div>
      </div>
    </header>
  );
});
