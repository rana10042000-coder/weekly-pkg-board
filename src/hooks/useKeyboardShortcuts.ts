import { useEffect } from "react";

export interface ShortcutHandlers {
  onUndo: () => void;
  onRedo: () => void;
  onSearchFocus: () => void;
  onNewWeek: () => void;
  onExport: () => void;
  onPrevWeek: () => void;
  onNextWeek: () => void;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isTyping = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      const mod = e.metaKey || e.ctrlKey;

      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        handlers.onSearchFocus();
        return;
      }
      if (isTyping) return;

      if (mod && !e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handlers.onUndo();
      } else if (mod && e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handlers.onRedo();
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handlers.onRedo();
      } else if (mod && e.key.toLowerCase() === "n") {
        e.preventDefault();
        handlers.onNewWeek();
      } else if (mod && e.key.toLowerCase() === "e") {
        e.preventDefault();
        handlers.onExport();
      } else if (e.key === "ArrowLeft" && e.altKey) {
        e.preventDefault();
        handlers.onPrevWeek();
      } else if (e.key === "ArrowRight" && e.altKey) {
        e.preventDefault();
        handlers.onNextWeek();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlers]);
}
