import { useState } from "react";
import { useApp } from "../app/AppContext";
import type { PlanBlock } from "../types";
import { TimerControls } from "./TimerControls";

const formatTime = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
const isFinished = (block: PlanBlock) => block.status === "completed" || block.status === "skipped";

export function DayPlanView() {
  const { plan, tasks, timer, updateSettings, settings, reorder, renameBlock, regenerate } = useApp();
  const [editing, setEditing] = useState(false);
  if (!plan) return null;
  const current = plan.blocks[plan.currentBlockIndex];
  const next = plan.blocks.find((block, index) => index > plan.currentBlockIndex && !isFinished(block));
  const completed = plan.blocks.filter(isFinished).length;
  const remainingTasks = tasks.filter((task) => plan.blocks.some((block) => block.kind === "work" && block.taskId === task.id && !isFinished(block)));
  const progress = plan.blocks.length ? (completed / plan.blocks.length) * 100 : 100;

  return (
    <main className="day-page">
      <header className="day-header">
        <div><p className="eyebrow">Today&apos;s ribbon</p><h1>{current ? "One block at a time." : "You did enough for today."}</h1></div>
        <div className="header-actions">
          <button onClick={() => updateSettings({ ribbonVisible: !settings.ribbonVisible })}>{settings.ribbonVisible ? "Hide ribbon" : "Show ribbon"}</button>
          <button onClick={() => setEditing((value) => !value)}>{editing ? "Done editing" : "Edit plan"}</button>
        </div>
      </header>
      <div className="progress-track"><div style={{ width: `${progress}%` }} /></div>
      <section className="now-grid">
        <article className="card now-card">
          <p className="eyebrow">{current?.kind === "break" ? "Take a breath" : "Now"}</p>
          <h2>{current?.title ?? "Day plan complete"}</h2>
          <p>{current?.reminder ?? "Your checklist is clear. Nice work showing up."}</p>
          {current && <div className="timer">{formatTime(timer.remainingSeconds)}</div>}
          {current && <TimerControls />}
        </article>
        <aside className="card next-card">
          <p className="eyebrow">Next</p>
          <h3>{next ? `Switch over to ${next.title}` : "Nothing else queued"}</h3>
          <p>{next?.reminder ?? "Let the rest of the day be yours."}</p>
          <hr />
          <p className="eyebrow">Still on your plate</p>
          <div className="shrinking-list">
            {remainingTasks.map((task) => <span key={task.id}>{task.title}</span>)}
            {!remainingTasks.length && <span className="done-text">Done today</span>}
          </div>
        </aside>
      </section>
      <section className="card timeline">
        <div className="section-title"><div><p className="eyebrow">Later</p><h2>Today&apos;s blocks</h2></div><button onClick={() => void regenerate()}>Regenerate remaining</button></div>
        {plan.blocks.map((block, index) => (
          <article className={`block-row ${index === plan.currentBlockIndex ? "active" : ""} ${isFinished(block) ? "finished" : ""}`} key={block.id}>
            <span className="check">{block.status === "completed" ? "✓" : block.status === "skipped" ? "–" : index + 1}</span>
            <div>
              {editing ? <input className="block-title-input" aria-label={`Edit ${block.title}`} value={block.title} onChange={(event) => renameBlock(index, event.target.value)} /> : <strong>{block.title}</strong>}
              <small>{block.kind === "break" ? block.breakType : `${block.part} of ${block.totalParts}`} · {block.durationMinutes} min</small>
            </div>
            {editing && <div className="move"><button disabled={!index} onClick={() => reorder(index, index - 1)}>↑</button><button disabled={index === plan.blocks.length - 1} onClick={() => reorder(index, index + 1)}>↓</button></div>}
          </article>
        ))}
      </section>
    </main>
  );
}
