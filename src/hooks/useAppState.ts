import { useCallback, useEffect, useRef, useState } from "react";
import type { AppState } from "@/types";
import { appReducer, type Action } from "@/lib/reducer";
import { repository, createInitialState } from "@/lib/repository";

const MAX_HISTORY = 60;
const SAVE_DEBOUNCE_MS = 350;

export function useAppState() {
  const [state, setState] = useState<AppState>(() => createInitialState());
  const [loaded, setLoaded] = useState(false);
  const historyStack = useRef<AppState[]>([]);
  const historyIndex = useRef(-1);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipHistoryPush = useRef(false);

  // Load persisted state on mount.
  useEffect(() => {
    let cancelled = false;
    repository.loadState().then((loadedState) => {
      if (cancelled) return;
      const initial = loadedState ?? createInitialState();
      setState(initial);
      historyStack.current = [initial];
      historyIndex.current = 0;
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Debounced autosave.
  useEffect(() => {
    if (!loaded) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      repository.saveState(state);
    }, SAVE_DEBOUNCE_MS);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [state, loaded]);

  const pushHistory = useCallback((next: AppState) => {
    const stack = historyStack.current.slice(0, historyIndex.current + 1);
    stack.push(next);
    if (stack.length > MAX_HISTORY) stack.shift();
    historyStack.current = stack;
    historyIndex.current = stack.length - 1;
  }, []);

  const dispatch = useCallback(
    (action: Action) => {
      setState((prev) => {
        const next = appReducer(prev, action);
        if (next !== prev && !skipHistoryPush.current) {
          pushHistory(next);
        }
        return next;
      });
    },
    [pushHistory]
  );

  const undo = useCallback(() => {
    if (historyIndex.current <= 0) return;
    historyIndex.current -= 1;
    const target = historyStack.current[historyIndex.current];
    skipHistoryPush.current = true;
    setState(target);
    skipHistoryPush.current = false;
  }, []);

  const redo = useCallback(() => {
    if (historyIndex.current >= historyStack.current.length - 1) return;
    historyIndex.current += 1;
    const target = historyStack.current[historyIndex.current];
    skipHistoryPush.current = true;
    setState(target);
    skipHistoryPush.current = false;
  }, []);

  const replaceState = useCallback((next: AppState) => {
    setState(next);
    pushHistory(next);
  }, [pushHistory]);

  return {
    state,
    loaded,
    dispatch,
    undo,
    redo,
    canUndo: historyIndex.current > 0,
    canRedo: historyIndex.current < historyStack.current.length - 1,
    replaceState,
  };
}
