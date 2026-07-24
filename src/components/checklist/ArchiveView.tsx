import { useState } from "react";
import { Archive, ArchiveRestore, Download, Eye, Trash2 } from "lucide-react";
import type { AppState } from "@/types";
import { weekRangeLabel } from "@/lib/dates";
import { sortedWeekIds } from "@/lib/weekOps";
import { computeWeekStats } from "@/lib/stats";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function ArchiveView({
  state,
  onOpenWeek,
  onToggleArchived,
  onDeleteWeek,
  onExportWeek,
}: {
  state: AppState;
  onOpenWeek: (weekId: string) => void;
  onToggleArchived: (weekId: string, archived: boolean) => void;
  onDeleteWeek: (weekId: string) => void;
  onExportWeek: (weekId: string) => void;
}) {
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const weekIds = sortedWeekIds(state);

  return (
    <div className="space-y-3">
      <h2 className="font-display text-xl font-semibold text-[var(--ink)]">Archive</h2>
      <p className="text-sm text-[var(--ink-soft)]">
        Every week you've tracked, newest first. Archived weeks are kept out of the default rotation but stay fully
        searchable and exportable.
      </p>

      <div className="space-y-2">
        {weekIds.map((id) => {
          const week = state.weeks[id];
          const stats = computeWeekStats(week);
          return (
            <Card key={id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="min-w-[180px] flex-1">
                <p className="font-display text-base font-semibold text-[var(--ink)]">
                  {weekRangeLabel(week.startDate, week.endDate)}
                </p>
                <p className="font-mono text-xs text-[var(--ink-soft)]">
                  {stats.completedTasks}/{stats.totalTasks} tasks · {stats.completionPct}% complete
                  {week.archived ? " · archived" : ""}
                </p>
              </div>
              <div className="h-2 w-32 overflow-hidden rounded-full bg-[var(--sand)]">
                <div className="h-full rounded-full bg-[var(--moss)]" style={{ width: `${stats.completionPct}%` }} />
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => onOpenWeek(id)} aria-label="View week">
                  <Eye size={15} />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => onExportWeek(id)} aria-label="Export week">
                  <Download size={15} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onToggleArchived(id, !week.archived)}
                  aria-label={week.archived ? "Unarchive week" : "Archive week"}
                >
                  {week.archived ? <ArchiveRestore size={15} /> : <Archive size={15} />}
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setPendingDelete(id)} aria-label="Delete week">
                  <Trash2 size={15} className="text-[var(--danger)]" />
                </Button>
              </div>
            </Card>
          );
        })}
        {weekIds.length === 0 && (
          <p className="py-8 text-center text-sm text-[var(--ink-soft)]">No weeks saved yet.</p>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this week?"
        description="This permanently removes the week and all its tasks and notes. This can't be undone from the archive (though the in-board undo may still work if you just deleted it)."
        confirmLabel="Delete week"
        danger
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) onDeleteWeek(pendingDelete);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
