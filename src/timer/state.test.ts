import { describe, expect, it } from "vitest";
import { defaultSettings } from "../app/defaults";
import type { DayPlan, PersistedState } from "../types";
import { applyElapsedTime } from "./state";

const plan = (): DayPlan => ({
  id: "plan",
  date: "2026-06-01",
  createdAt: "2026-06-01T12:00:00.000Z",
  availableMinutes: 60,
  currentBlockIndex: 0,
  blocks: [
    {
      id: "work-1",
      kind: "work",
      taskId: "task-1",
      title: "Read chapter",
      taskType: "deep-work",
      part: 1,
      totalParts: 2,
      durationMinutes: 25,
      reminder: "Focus on the first part.",
      status: "pending",
    },
    {
      id: "break-1",
      kind: "break",
      title: "Short break",
      breakType: "short",
      durationMinutes: 5,
      reminder: "Take a breath.",
      status: "pending",
    },
  ],
});

const state = (remainingSeconds: number, lastTickAt: number): PersistedState => ({
  tasks: [],
  settings: defaultSettings,
  plan: plan(),
  timer: { status: "running", blockId: "work-1", remainingSeconds, lastTickAt },
});

describe("applyElapsedTime", () => {
  it("subtracts time elapsed while the app was closed", () => {
    const restored = applyElapsedTime(state(1_500, 10_000), 20_000);
    expect(restored.timer.remainingSeconds).toBe(1_490);
    expect(restored.timer.lastTickAt).toBe(20_000);
  });

  it("advances blocks when elapsed time crosses the current block boundary", () => {
    const restored = applyElapsedTime(state(3, 10_000), 15_000);
    expect(restored.plan?.blocks[0].status).toBe("completed");
    expect(restored.plan?.currentBlockIndex).toBe(1);
    expect(restored.timer.blockId).toBe("break-1");
    expect(restored.timer.remainingSeconds).toBe(298);
  });

  it("does not subtract elapsed time from a paused timer", () => {
    const paused = state(1_500, 10_000);
    paused.timer.status = "paused";
    expect(applyElapsedTime(paused, 20_000).timer.remainingSeconds).toBe(1_500);
  });
});
