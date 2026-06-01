import type { PersistedState } from "../types";
import { applyElapsedTime } from "../timer/state";

const storageKey = "focus-ribbon-state";

export function restoreStoredState(
  parsed: PersistedState,
  fallback: PersistedState,
  date = new Date().toISOString().slice(0, 10),
): PersistedState {
  if (parsed.plan?.date !== date) return { ...fallback, settings: parsed.settings, tasks: parsed.tasks };
  return applyElapsedTime(parsed);
}

export function loadState(fallback: PersistedState): PersistedState {
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return fallback;
    const parsed = JSON.parse(saved) as PersistedState;
    return restoreStoredState(parsed, fallback);
  } catch {
    return fallback;
  }
}

export function saveState(state: PersistedState) {
  localStorage.setItem(storageKey, JSON.stringify(state));
}
