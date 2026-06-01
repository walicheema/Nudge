import { listen } from "@tauri-apps/api/event";
import { useEffect, useState } from "react";
import { sendRibbonAction } from "../app/AppContext";
import { initialState } from "../app/defaults";
import { loadState } from "../storage/localStorage";
import type { PersistedState } from "../types";

const formatTime = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

export function RibbonApp() {
  const [state, setState] = useState(() => loadState(initialState));
  useEffect(() => {
    const unlisten = listen<PersistedState>("focus-ribbon-state-changed", ({ payload }) => setState(payload));
    return () => { void unlisten.then((fn) => fn()); };
  }, []);
  const plan = state.plan;
  const current = plan?.blocks[plan.currentBlockIndex];
  const next = plan?.blocks.find((block, index) => index > (plan?.currentBlockIndex ?? 0) && block.status === "pending");
  const done = plan?.blocks.filter((block) => block.status === "completed" || block.status === "skipped").length ?? 0;
  const progress = plan?.blocks.length ? (done / plan.blocks.length) * 100 : 0;

  return (
    <div className="ribbon-shell">
      <div className="ribbon-fill" style={{ width: `${progress}%` }} />
      <strong>{current?.title ?? "FocusRibbon"}</strong>
      <span className="ribbon-time">{formatTime(state.timer.remainingSeconds)}</span>
      <span className="ribbon-next">{next ? `Next: switch over to ${next.title}` : "Your day is clear"}</span>
      <div className="ribbon-controls">
        <button onClick={() => void sendRibbonAction(state.timer.status === "running" ? "pause" : "start")}>{state.timer.status === "running" ? "Pause" : "Start"}</button>
        <button onClick={() => void sendRibbonAction("skip")}>Skip</button>
        <button onClick={() => void sendRibbonAction("done")}>Done</button>
        <button onClick={() => void sendRibbonAction("hide")}>Hide</button>
      </div>
    </div>
  );
}
