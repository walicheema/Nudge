import { describe, expect, it } from "vitest";
import { initialState } from "../app/defaults";
import type { PersistedState } from "../types";
import { restoreStoredState } from "./localStorage";

describe("restoreStoredState", () => {
  it("keeps completed and skipped blocks when restoring today's plan", () => {
    const state: PersistedState = {
      ...initialState,
      plan: {
        id: "today",
        date: "2026-06-01",
        createdAt: "2026-06-01T12:00:00.000Z",
        availableMinutes: 30,
        currentBlockIndex: 2,
        blocks: [
          { id: "one", kind: "break", title: "One", breakType: "short", durationMinutes: 5, reminder: "", status: "completed" },
          { id: "two", kind: "break", title: "Two", breakType: "short", durationMinutes: 5, reminder: "", status: "skipped" },
        ],
      },
    };
    const restored = restoreStoredState(state, initialState, "2026-06-01");
    expect(restored.plan?.blocks.map((block) => block.status)).toEqual(["completed", "skipped"]);
  });

  it("drops yesterday's plan while retaining settings and task drafts", () => {
    const yesterday: PersistedState = {
      ...initialState,
      tasks: [{ id: "draft", title: "Draft", effort: "small", priority: "low", type: "misc" }],
      plan: { id: "old", date: "2026-05-31", createdAt: "", availableMinutes: 30, currentBlockIndex: 0, blocks: [] },
    };
    const restored = restoreStoredState(yesterday, initialState, "2026-06-01");
    expect(restored.plan).toBeUndefined();
    expect(restored.tasks).toHaveLength(1);
  });
});
