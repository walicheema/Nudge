import type { AppSettings, PersistedState } from "../types";

export const defaultSettings: AppSettings = {
  pomodoroMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakEvery: 4,
  ribbonVisible: true,
};

export const initialState: PersistedState = {
  tasks: [],
  settings: defaultSettings,
  timer: { status: "idle", remainingSeconds: 0 },
};
