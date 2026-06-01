export type Effort = "small" | "medium" | "large";
export type Priority = "low" | "medium" | "high";
export type TaskType = "deep-work" | "admin" | "communication" | "creative" | "errand" | "misc";
export type BlockStatus = "pending" | "active" | "completed" | "skipped";

export interface Task {
  id: string;
  title: string;
  notes?: string;
  effort: Effort;
  priority: Priority;
  type: TaskType;
  deadline?: string;
}

interface BaseBlock {
  id: string;
  durationMinutes: number;
  status: BlockStatus;
  reminder: string;
}

export interface WorkBlock extends BaseBlock {
  kind: "work";
  taskId: string;
  title: string;
  taskType: TaskType;
  part: number;
  totalParts: number;
}

export interface BreakBlock extends BaseBlock {
  kind: "break";
  title: string;
  breakType: "short" | "long";
}

export type PlanBlock = WorkBlock | BreakBlock;

export interface DayPlan {
  id: string;
  date: string;
  createdAt: string;
  availableMinutes: number;
  blocks: PlanBlock[];
  currentBlockIndex: number;
}

export interface PlannerInput {
  availableMinutes: number;
  tasks: Task[];
  settings: AppSettings;
}

export interface TimerState {
  status: "idle" | "running" | "paused";
  blockId?: string;
  remainingSeconds: number;
  lastTickAt?: number;
}

export interface AppSettings {
  pomodoroMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakEvery: number;
  ribbonVisible: boolean;
  aiApiKey?: string;
  aiBaseUrl?: string;
  aiModel?: string;
}

export interface PersistedState {
  tasks: Task[];
  plan?: DayPlan;
  timer: TimerState;
  settings: AppSettings;
}
