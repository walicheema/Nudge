import type { DayPlan, PlannerInput, PlanBlock } from "../types";
import { createPlannerPrompt } from "./plannerPrompt";
import { generateDeterministicPlan } from "./deterministicPlanner";

export async function generateAiPlan(input: PlannerInput): Promise<DayPlan> {
  const { aiApiKey, aiBaseUrl = "https://api.openai.com/v1", aiModel = "gpt-4.1-mini" } = input.settings;
  if (!aiApiKey) return generateDeterministicPlan(input);
  try {
    const response = await fetch(`${aiBaseUrl}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${aiApiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: aiModel,
        messages: [{ role: "user", content: createPlannerPrompt(input) }],
        response_format: { type: "json_object" },
      }),
    });
    if (!response.ok) throw new Error("Planning request failed");
    const data = await response.json();
    const parsed = JSON.parse(data.choices[0].message.content) as { blocks: PlanBlock[] };
    return {
      id: crypto.randomUUID(),
      date: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
      availableMinutes: input.availableMinutes,
      currentBlockIndex: 0,
      blocks: parsed.blocks.map((block) => ({ ...block, id: crypto.randomUUID(), status: "pending" })),
    };
  } catch {
    return generateDeterministicPlan(input);
  }
}
