import { useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import type { Category } from "@/types";
import { cn } from "@/lib/utils";
import { TaskRow } from "@/components/checklist/TaskRow";

export function CategorySection({
  category,
  searchTerm,
  onToggleCollapse,
  onRename,
  onDeleteCategory,
  onToggleTask,
  onTaskTextChange,
  onTaskNoteChange,
  onDeleteTask,
  onAddTask,
}: {
  category: Category;
  searchTerm: string;
  onToggleCollapse: () => void;
  onRename: (name: string) => void;
  onDeleteCategory: () => void;
  onToggleTask: (taskId: string) => void;
  onTaskTextChange: (taskId: string, text: string) => void;
  onTaskNoteChange: (taskId: string, note: string) => void;
  onDeleteTask: (taskId: string) => void;
  onAddTask: (text: string) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const [renaming, setRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState(category.name);

  const total = category.tasks.length;
  const done = category.tasks.filter((t) => t.completed).length;

  const tasks = searchTerm
    ? category.tasks.filter((t) => t.text.toLowerCase().includes(searchTerm.toLowerCase()))
    : category.tasks;

  if (searchTerm && tasks.length === 0) return null;

  function submitAdd() {
    const trimmed = draft.trim();
    if (trimmed) onAddTask(trimmed);
    setDraft("");
    setAdding(false);
  }

  function submitRename() {
    const trimmed = nameDraft.trim();
    if (trimmed) onRename(trimmed);
    else setNameDraft(category.name);
    setRenaming(false);
  }

  return (
    <div className="border-t border-[var(--sand)] pt-2 first:border-t-0 first:pt-0">
      <div className="group flex items-center gap-1.5 px-1.5">
        <button
          onClick={onToggleCollapse}
          className="flex flex-1 items-center gap-1.5 py-1 text-left"
          aria-expanded={!category.collapsed}
        >
          <ChevronDown
            size={14}
            className={cn("shrink-0 text-[var(--ink-soft)] transition-transform", category.collapsed && "-rotate-90")}
          />
          {renaming ? (
            <input
              autoFocus
              value={nameDraft}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setNameDraft(e.target.value)}
              onBlur={submitRename}
              onKeyDown={(e) => e.key === "Enter" && submitRename()}
              className="rounded border border-[var(--rose)] bg-[var(--surface)] px-1 py-0.5 text-[11px] font-semibold uppercase tracking-wide"
            />
          ) : (
            <span
              onDoubleClick={(e) => {
                e.stopPropagation();
                setRenaming(true);
              }}
              className="text-[11px] font-semibold uppercase tracking-wide text-[var(--rose-strong)]"
            >
              {category.name}
            </span>
          )}
          <span className="font-mono text-[10px] text-[var(--ink-soft)]">
            {done}/{total}
          </span>
        </button>
        <button
          onClick={onDeleteCategory}
          aria-label={`Delete ${category.name} category`}
          className="rounded p-1 text-[var(--ink-soft)] opacity-0 hover:bg-[var(--sand)] hover:text-[var(--danger)] group-hover:opacity-100"
        >
          <Trash2 size={13} />
        </button>
      </div>

      {!category.collapsed && (
        <>
          <ul className="space-y-0.5 pb-1">
            {tasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                highlighted={Boolean(searchTerm) && task.text.toLowerCase().includes(searchTerm.toLowerCase())}
                onToggle={() => onToggleTask(task.id)}
                onTextChange={(text) => onTaskTextChange(task.id, text)}
                onNoteChange={(note) => onTaskNoteChange(task.id, note)}
                onDelete={() => onDeleteTask(task.id)}
              />
            ))}
          </ul>
          <div className="px-1.5 pb-1.5">
            {adding ? (
              <input
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={submitAdd}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submitAdd();
                  if (e.key === "Escape") {
                    setDraft("");
                    setAdding(false);
                  }
                }}
                placeholder="New task…"
                className="w-full rounded border border-[var(--sand-strong)] bg-[var(--surface)] px-2 py-1 text-sm"
              />
            ) : (
              <button
                onClick={() => setAdding(true)}
                className="flex items-center gap-1 rounded px-1.5 py-1 text-xs text-[var(--ink-soft)] hover:bg-[var(--sand)] hover:text-[var(--ink)]"
              >
                <Plus size={12} /> Add task
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
