import type { DayPlan, PersistedState } from "../types";

export const currentBlock = (plan?: DayPlan) => plan?.blocks[plan.currentBlockIndex];

export function advanceBlock(
  state: PersistedState,
  outcome: "completed" | "skipped",
  startedAt = Date.now(),
): PersistedState {
  if (!state.plan) return state;
  const blocks = state.plan.blocks.map((block, index) =>
    index === state.plan?.currentBlockIndex ? { ...block, status: outcome } : block,
  );
  const nextIndex = blocks.findIndex((block, index) => index > state.plan!.currentBlockIndex && block.status === "pending");
  const plan = { ...state.plan, blocks, currentBlockIndex: nextIndex < 0 ? blocks.length : nextIndex };
  const next = currentBlock(plan);
  return {
    ...state,
    plan,
    timer: next
      ? { status: "running", blockId: next.id, remainingSeconds: next.durationMinutes * 60, lastTickAt: startedAt }
      : { status: "idle", remainingSeconds: 0 },
  };
}

export function applyElapsedTime(state: PersistedState, now = Date.now()): PersistedState {
  if (state.timer.status !== "running" || state.timer.lastTickAt === undefined) return state;
  let elapsedSeconds = Math.floor((now - state.timer.lastTickAt) / 1000);
  if (elapsedSeconds <= 0) return state;

  let updated = state;
  let tickAt = state.timer.lastTickAt;
  while (updated.timer.status === "running" && elapsedSeconds > 0) {
    const consumed = Math.min(elapsedSeconds, updated.timer.remainingSeconds);
    tickAt += consumed * 1000;
    elapsedSeconds -= consumed;
    const remainingSeconds = updated.timer.remainingSeconds - consumed;
    updated = { ...updated, timer: { ...updated.timer, remainingSeconds, lastTickAt: tickAt } };
    if (remainingSeconds === 0) updated = advanceBlock(updated, "completed", tickAt);
  }
  return updated;
}
