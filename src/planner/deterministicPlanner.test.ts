import { describe, expect, it } from "vitest";
import { defaultSettings } from "../app/defaults";
import type { Task } from "../types";
import { generateDeterministicPlan } from "./deterministicPlanner";

const task = (overrides: Partial<Task>): Task => ({
  id: crypto.randomUUID(),
  title: "Study chapter",
  effort: "small",
  priority: "medium",
  type: "misc",
  ...overrides,
});

describe("generateDeterministicPlan", () => {
  it("splits large work and inserts breaks", () => {
    const plan = generateDeterministicPlan({ availableMinutes: 120, settings: defaultSettings, tasks: [task({ effort: "large" })] });
    expect(plan.blocks.filter((block) => block.kind === "work")).toHaveLength(3);
    expect(plan.blocks.filter((block) => block.kind === "break")).toHaveLength(2);
  });

  it("places high priority tasks first", () => {
    const plan = generateDeterministicPlan({
      availableMinutes: 60,
      settings: defaultSettings,
      tasks: [task({ title: "Low stakes", priority: "low" }), task({ title: "Important", priority: "high" })],
    });
    expect(plan.blocks[0].title).toBe("Important");
  });

  it("avoids consecutive deep-work blocks when another kind is available", () => {
    const plan = generateDeterministicPlan({
      availableMinutes: 180,
      settings: defaultSettings,
      tasks: [task({ title: "Essay", effort: "large", type: "deep-work", priority: "high" }), task({ title: "Email", type: "communication", priority: "low" })],
    });
    const work = plan.blocks.filter((block) => block.kind === "work");
    expect(work[1].taskType).toBe("communication");
  });

  it("does not exceed the available time", () => {
    const plan = generateDeterministicPlan({ availableMinutes: 54, settings: defaultSettings, tasks: [task({ effort: "large" })] });
    expect(plan.blocks.reduce((total, block) => total + block.durationMinutes, 0)).toBeLessThanOrEqual(54);
  });
});
