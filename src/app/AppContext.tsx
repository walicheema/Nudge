import { emit, listen } from "@tauri-apps/api/event";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { notify } from "../notifications";
import { generatePlan } from "../planner";
import { publishRibbonState, setRibbonVisible } from "../ribbon/window";
import { loadState, saveState } from "../storage/localStorage";
import { advanceBlock, applyElapsedTime, currentBlock } from "../timer/state";
import type { AppSettings, PersistedState, Task } from "../types";
import { initialState } from "./defaults";

interface AppValue extends PersistedState {
  addTask(task: Task): void;
  updateTask(task: Task): void;
  removeTask(id: string): void;
  updateSettings(settings: Partial<AppSettings>): void;
  generate(availableMinutes: number): Promise<void>;
  regenerate(): Promise<void>;
  start(): void;
  pause(): void;
  complete(): void;
  skip(): void;
  reorder(from: number, to: number): void;
  renameBlock(index: number, title: string): void;
}

const AppContext = createContext<AppValue | undefined>(undefined);
const isTauri = () => "__TAURI_INTERNALS__" in window;
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState(() => loadState(initialState));

  useEffect(() => {
    saveState(state);
    void publishRibbonState(state);
  }, [state]);

  useEffect(() => {
    void setRibbonVisible(state.settings.ribbonVisible);
  }, []);

  useEffect(() => {
    if (!isTauri()) return;
    let disposed = false;
    let removeListener: (() => void) | undefined;
    void listen<string>("focus-ribbon-action", ({ payload }) => {
      if (payload === "start") start();
      if (payload === "pause") pause();
      if (payload === "done") complete();
      if (payload === "skip") skip();
      if (payload === "hide") updateSettings({ ribbonVisible: false });
    }).then((unlisten) => disposed ? unlisten() : removeListener = unlisten);
    return () => { disposed = true; removeListener?.(); };
  }, []);

  useEffect(() => {
    if (state.timer.status !== "running") return;
    const interval = window.setInterval(() => {
      setState((existing) => {
        if (existing.timer.status !== "running") return existing;
        const ticked = applyElapsedTime(existing);
        if (ticked.timer.blockId === existing.timer.blockId) return ticked;
        const finished = currentBlock(existing.plan);
        const upcoming = currentBlock(ticked.plan);
        void notify(
          upcoming ? (finished?.kind === "break" ? "Break complete" : "Small win") : "Day plan complete",
          upcoming ? `Switch over to ${upcoming.title}.` : "You made it through today's plan.",
        );
        return ticked;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [state.timer.status]);

  const addTask = useCallback((task: Task) => setState((value) => ({ ...value, tasks: [...value.tasks, task] })), []);
  const updateTask = useCallback(
    (task: Task) => setState((value) => ({ ...value, tasks: value.tasks.map((item) => (item.id === task.id ? task : item)) })),
    [],
  );
  const removeTask = useCallback(
    (id: string) => setState((value) => ({ ...value, tasks: value.tasks.filter((item) => item.id !== id) })),
    [],
  );
  const updateSettings = useCallback((settings: Partial<AppSettings>) => {
    setState((value) => ({ ...value, settings: { ...value.settings, ...settings } }));
    if (settings.ribbonVisible !== undefined) void setRibbonVisible(settings.ribbonVisible);
  }, []);
  const generate = useCallback(async (availableMinutes: number) => {
    const plan = await generatePlan({ availableMinutes, tasks: state.tasks, settings: state.settings });
    setState((value) => ({ ...value, plan, timer: { status: "idle", remainingSeconds: (plan.blocks[0]?.durationMinutes ?? 0) * 60 } }));
  }, [state.tasks, state.settings]);
  const regenerate = useCallback(async () => {
    if (!state.plan) return;
    const unfinishedTaskIds = new Set(state.plan.blocks.flatMap((block) => block.kind === "work" && block.status !== "completed" ? [block.taskId] : []));
    const tasks = state.tasks.filter((task) => unfinishedTaskIds.has(task.id));
    const elapsed = state.plan.blocks.filter((block) => block.status === "completed" || block.status === "skipped").reduce((total, block) => total + block.durationMinutes, 0);
    const availableMinutes = Math.max(state.settings.pomodoroMinutes, state.plan.availableMinutes - elapsed);
    const plan = await generatePlan({ availableMinutes, tasks, settings: state.settings });
    setState((value) => ({ ...value, plan, timer: { status: "idle", remainingSeconds: (plan.blocks[0]?.durationMinutes ?? 0) * 60 } }));
  }, [state.plan, state.settings, state.tasks]);
  const start = useCallback(() => setState((value) => {
    const block = currentBlock(value.plan);
    if (!block) return value;
    return { ...value, timer: { status: "running", blockId: block.id, remainingSeconds: value.timer.blockId === block.id && value.timer.remainingSeconds ? value.timer.remainingSeconds : block.durationMinutes * 60, lastTickAt: Date.now() } };
  }), []);
  const pause = useCallback(() => setState((value) => {
    const ticked = applyElapsedTime(value);
    return { ...ticked, timer: { ...ticked.timer, status: "paused", lastTickAt: undefined } };
  }), []);
  const complete = useCallback(() => setState((value) => advanceBlock(applyElapsedTime(value), "completed")), []);
  const skip = useCallback(() => setState((value) => advanceBlock(applyElapsedTime(value), "skipped")), []);
  const reorder = useCallback((from: number, to: number) => setState((value) => {
    if (!value.plan || to < 0 || to >= value.plan.blocks.length) return value;
    const blocks = [...value.plan.blocks];
    const [moved] = blocks.splice(from, 1);
    blocks.splice(to, 0, moved);
    return { ...value, plan: { ...value.plan, blocks } };
  }), []);
  const renameBlock = useCallback((index: number, title: string) => setState((value) => {
    if (!value.plan) return value;
    const blocks = value.plan.blocks.map((block, blockIndex) => blockIndex === index ? { ...block, title } : block);
    return { ...value, plan: { ...value.plan, blocks } };
  }), []);

  const context = useMemo(() => ({ ...state, addTask, updateTask, removeTask, updateSettings, generate, regenerate, start, pause, complete, skip, reorder, renameBlock }), [state, addTask, updateTask, removeTask, updateSettings, generate, regenerate, start, pause, complete, skip, reorder, renameBlock]);
  return <AppContext.Provider value={context}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
}

export async function sendRibbonAction(action: string) {
  if (isTauri()) await emit("focus-ribbon-action", action);
}
