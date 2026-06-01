import type { PlannerInput } from "../types";

export function createPlannerPrompt(input: PlannerInput) {
  return `Create a calm student work plan. Return strict JSON only, matching this shape:
{"blocks":[{"kind":"work","taskId":"string","title":"string","taskType":"deep-work|admin|communication|creative|errand|misc","part":1,"totalParts":1,"durationMinutes":25,"reminder":"string"}]}
Include breaks with: {"kind":"break","title":"Short break","breakType":"short|long","durationMinutes":5,"reminder":"string"}.
Prioritize deadlines and important work, split large tasks, avoid too much deep work in a row, and batch admin or communication where helpful.
Input: ${JSON.stringify(input)}`;
}
