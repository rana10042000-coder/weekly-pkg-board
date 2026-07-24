import { useState } from "react";
import { Plus } from "lucide-react";
import { format, parseISO } from "date-fns";
import type { DayKey, DayPlan } from "@/types";
import { DAY_LABELS } from "@/types";
import { Card } from "@/components/ui/card";
import { StampRing } from "@/components/ui/stamp-ring";
import { CategorySection } from "@/components/checklist/CategorySection";
import { cn } from "@/lib/utils";

export function DayColumn({
  day,
  dateISO,
  isToday,
  stats,
  searchTerm,
  onToggleTask,
  onTaskTextChange,
  onTaskNoteChange,
  onDeleteTask,
  onAddTask,
  onToggleCollapse,
  onRenameCategory,
  onDeleteCategory,
  onAddCategory,
}: {
  day: DayPlan;
  dateISO: string;
  isToday: boolean;
  stats: { total: number; completed: number; pct: number };
  searchTerm: string;
  onToggleTask: (categoryId: string, taskId: string) => void;
  onTaskTextChange: (categoryId: string, taskId: string, text: string) => void;
  onTaskNoteChange: (categoryId: string, taskId: string, note: string) => void;
  onDeleteTask: (categoryId: string, taskId: string) => void;
  onAddTask: (categoryId: string, text: string) => void;
  onToggleCollapse: (categoryId: string) => void;
  onRenameCategory: (categoryId: string, name: string) => void;
  onDeleteCategory: (categoryId: string) => void;
  onAddCategory: (name: string) => void;
}) {
  const [addingCategory, setAddingCategory] = useState(false);
  const [draft, setDraft] = useState("");

  function submit() {
    const trimmed = draft.trim();
    if (trimmed) onAddCategory(trimmed);
    setDraft("");
    setAddingCategory(false);
  }

  return (
    <Card
      className={cn(
        "flex w-[280px] shrink-0 flex-col overflow-hidden",
        isToday && "ring-2 ring-[var(--rose)] ring-offset-2 ring-offset-[var(--paper)]"
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--sand)] px-4 py-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-[var(--ink)]">{DAY_LABELS[day.key as DayKey]}</h3>
          <p className="font-mono text-[11px] text-[var(--ink-soft)]">{format(parseISO(dateISO), "MMM d")}</p>
        </div>
        <StampRing pct={stats.pct} letter={DAY_LABELS[day.key as DayKey][0]} />
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto px-2 py-2" style={{ maxHeight: "60vh" }}>
        {day.categories.length === 0 && (
          <p className="px-2 py-4 text-center text-xs text-[var(--ink-soft)]">No categories yet.</p>
        )}
        {day.categories.map((cat) => (
          <CategorySection
            key={cat.id}
            category={cat}
            searchTerm={searchTerm}
            onToggleCollapse={() => onToggleCollapse(cat.id)}
            onRename={(name) => onRenameCategory(cat.id, name)}
            onDeleteCategory={() => onDeleteCategory(cat.id)}
            onToggleTask={(taskId) => onToggleTask(cat.id, taskId)}
            onTaskTextChange={(taskId, text) => onTaskTextChange(cat.id, taskId, text)}
            onTaskNoteChange={(taskId, note) => onTaskNoteChange(cat.id, taskId, note)}
            onDeleteTask={(taskId) => onDeleteTask(cat.id, taskId)}
            onAddTask={(text) => onAddTask(cat.id, text)}
          />
        ))}
      </div>

      <div className="border-t border-[var(--sand)] px-2 py-2">
        {addingCategory ? (
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={submit}
            onKeyDown={(e) => {
              if (e.key === "Enter") submit();
              if (e.key === "Escape") {
                setDraft("");
                setAddingCategory(false);
              }
            }}
            placeholder="New category…"
            className="w-full rounded border border-[var(--sand-strong)] bg-[var(--surface)] px-2 py-1 text-sm"
          />
        ) : (
          <button
            onClick={() => setAddingCategory(true)}
            className="flex w-full items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-medium text-[var(--ink-soft)] hover:bg-[var(--sand)] hover:text-[var(--ink)]"
          >
            <Plus size={13} /> Add category
          </button>
        )}
      </div>
    </Card>
  );
}
