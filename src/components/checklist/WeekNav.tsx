import { ChevronLeft, ChevronRight, CalendarDays, SquarePlus } from "lucide-react";
import type { AppState } from "@/types";
import { weekRangeLabel } from "@/lib/dates";
import { thisWeekId, sortedWeekIds } from "@/lib/weekOps";
import { Button } from "@/components/ui/button";

export function WeekNav({
  state,
  onPrev,
  onNext,
  onJumpToWeek,
  onThisWeek,
  onStartNewWeek,
}: {
  state: AppState;
  onPrev: () => void;
  onNext: () => void;
  onJumpToWeek: (weekId: string) => void;
  onThisWeek: () => void;
  onStartNewWeek: () => void;
}) {
  const week = state.weeks[state.currentWeekId];
  const isCurrentWeek = state.currentWeekId === thisWeekId();
  const weekIds = sortedWeekIds(state);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center rounded-lg border border-[var(--sand-strong)]">
        <button
          onClick={onPrev}
          aria-label="Previous week"
          className="flex h-9 w-9 items-center justify-center rounded-l-lg text-[var(--ink-soft)] hover:bg-[var(--sand)]"
        >
          <ChevronLeft size={16} />
        </button>
        <div className="flex h-9 items-center gap-1.5 border-x border-[var(--sand-strong)] px-3">
          <CalendarDays size={14} className="text-[var(--ink-soft)]" />
          <span className="whitespace-nowrap font-mono text-xs text-[var(--ink)]">
            {week ? weekRangeLabel(week.startDate, week.endDate) : "—"}
          </span>
        </div>
        <button
          onClick={onNext}
          aria-label="Next week"
          className="flex h-9 w-9 items-center justify-center rounded-r-lg text-[var(--ink-soft)] hover:bg-[var(--sand)]"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {!isCurrentWeek && (
        <Button variant="outline" size="sm" onClick={onThisWeek}>
          This week
        </Button>
      )}

      <select
        value={state.currentWeekId}
        onChange={(e) => onJumpToWeek(e.target.value)}
        className="h-9 rounded-lg border border-[var(--sand-strong)] bg-[var(--surface)] px-2 text-xs text-[var(--ink)]"
        aria-label="Jump to a saved week"
      >
        {weekIds.map((id) => (
          <option key={id} value={id}>
            {weekRangeLabel(state.weeks[id].startDate, state.weeks[id].endDate)}
            {state.weeks[id].archived ? " (archived)" : ""}
          </option>
        ))}
      </select>

      <Button size="sm" onClick={onStartNewWeek} className="ml-auto">
        <SquarePlus size={14} /> Start new week
      </Button>
    </div>
  );
}
