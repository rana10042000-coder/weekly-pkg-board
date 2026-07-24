import { useState } from "react";
import { MessageSquareText, Trash2 } from "lucide-react";
import type { DayKey, Task } from "@/types";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";

export function TaskRow({
  task,
  highlighted,
  onToggle,
  onTextChange,
  onNoteChange,
  onDelete,
}: {
  task: Task;
  highlighted?: boolean;
  onToggle: () => void;
  onTextChange: (text: string) => void;
  onNoteChange: (note: string) => void;
  onDelete: () => void;
}) {
  const [noteOpen, setNoteOpen] = useState(Boolean(task.note));
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.text);

  function commitText() {
    setEditing(false);
    const trimmed = draft.trim();
    if (trimmed && trimmed !== task.text) onTextChange(trimmed);
    else setDraft(task.text);
  }

  return (
    <li className={cn("group rounded-lg px-1.5 py-1", highlighted && "bg-[var(--rose)]/10")}>
      <div className="flex items-start gap-2">
        <input
          type="checkbox"
          className="stamp-check mt-0.5"
          checked={task.completed}
          onChange={onToggle}
          aria-label={task.completed ? `Mark "${task.text}" incomplete` : `Mark "${task.text}" complete`}
        />
        <div className="min-w-0 flex-1">
          {editing ? (
            <input
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commitText}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitText();
                if (e.key === "Escape") {
                  setDraft(task.text);
                  setEditing(false);
                }
              }}
              className="w-full rounded border border-[var(--rose)] bg-[var(--surface)] px-1.5 py-0.5 text-sm"
            />
          ) : (
            <button
              onClick={() => setEditing(true)}
              className={cn(
                "block w-full truncate text-left text-sm leading-snug",
                task.completed ? "text-[var(--ink-soft)] line-through" : "text-[var(--ink)]"
              )}
              title="Click to edit"
            >
              {task.text}
            </button>
          )}
          {noteOpen && (
            <Textarea
              value={task.note}
              onChange={(e) => onNoteChange(e.target.value)}
              placeholder="Add a note…"
              rows={2}
              className="mt-1.5 text-xs"
            />
          )}
        </div>
        <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
          <button
            onClick={() => setNoteOpen((v) => !v)}
            aria-label="Toggle note"
            className={cn(
              "rounded p-1 hover:bg-[var(--sand)]",
              (noteOpen || task.note) ? "text-[var(--rose)]" : "text-[var(--ink-soft)]"
            )}
          >
            <MessageSquareText size={14} />
          </button>
          <button onClick={onDelete} aria-label="Delete task" className="rounded p-1 text-[var(--ink-soft)] hover:bg-[var(--sand)] hover:text-[var(--danger)]">
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </li>
  );
}

export type { DayKey };
