import type { DayPlan, PlannerInput, Task, WorkBlock } from "../types";

const effortParts = { small: 1, medium: 2, large: 3 };
const priorityWeight = { low: 1, medium: 2, high: 3 };
const groupWeight = { communication: 1, admin: 1, errand: 2, misc: 3, creative: 4, "deep-work": 5 };

const uid = () => crypto.randomUUID();
const today = () => new Date().toISOString().slice(0, 10);

function urgency(task: Task) {
  if (!task.deadline) return 0;
  const minutes = new Date(task.deadline).getTime() - Date.now();
  return minutes <= 0 ? 100 : Math.max(0, 20 - minutes / 3_600_000);
}

function reminder(title: string, part: number, total: number) {
  if (total === 1) return `You only need to focus on ${title} for this block.`;
  return `Small win: focus on ${title}, part ${part} of ${total}.`;
}

export function generateDeterministicPlan({ availableMinutes, tasks, settings }: PlannerInput): DayPlan {
  const ordered = [...tasks].sort(
    (a, b) =>
      priorityWeight[b.priority] * 10 + urgency(b) - priorityWeight[a.priority] * 10 - urgency(a) ||
      groupWeight[a.type] - groupWeight[b.type],
  );
  const queue: WorkBlock[] = ordered.flatMap((task) => {
    const totalParts = effortParts[task.effort];
    return Array.from({ length: totalParts }, (_, index) => ({
      id: uid(),
      kind: "work" as const,
      taskId: task.id,
      title: task.title,
      taskType: task.type,
      part: index + 1,
      totalParts,
      durationMinutes: settings.pomodoroMinutes,
      status: "pending" as const,
      reminder: reminder(task.title, index + 1, totalParts),
    }));
  });

  const spread: WorkBlock[] = [];
  while (queue.length) {
    const previous = spread.at(-1);
    const index =
      previous?.taskType === "deep-work"
        ? queue.findIndex((block) => block.taskType !== "deep-work")
        : 0;
    spread.push(...queue.splice(index >= 0 ? index : 0, 1));
  }

  const blocks: DayPlan["blocks"] = [];
  let used = 0;
  let workCount = 0;
  for (const block of spread) {
    const breakMinutes =
      workCount > 0 && workCount % settings.longBreakEvery === 0
        ? settings.longBreakMinutes
        : settings.shortBreakMinutes;
    const required = block.durationMinutes + (workCount ? breakMinutes : 0);
    if (used + required > availableMinutes) break;
    if (workCount) {
      const isLong = workCount % settings.longBreakEvery === 0;
      blocks.push({
        id: uid(),
        kind: "break",
        title: isLong ? "Longer reset" : "Short break",
        breakType: isLong ? "long" : "short",
        durationMinutes: breakMinutes,
        status: "pending",
        reminder: isLong ? "Step away for a proper reset." : "Take a breath. Your next step is already waiting.",
      });
    }
    blocks.push(block);
    used += required;
    workCount += 1;
  }

  return {
    id: uid(),
    date: today(),
    createdAt: new Date().toISOString(),
    availableMinutes,
    blocks,
    currentBlockIndex: 0,
  };
}
