import { useState } from "react";
import { useApp } from "../app/AppContext";
import { TaskForm } from "./TaskForm";

export function MorningPlanner() {
  const { tasks, settings, removeTask, updateSettings, generate } = useApp();
  const [availableHours, setAvailableHours] = useState(4);

  return (
    <main className="planner-page">
      <header className="hero">
        <p className="eyebrow">FocusRibbon</p>
        <h1>Let&apos;s make today feel smaller.</h1>
        <p>Tell us what is on your plate. We&apos;ll turn it into a calm sequence of focus blocks.</p>
      </header>
      <section className="card settings-strip">
        <label>Time available today<input type="number" min="0.5" max="16" step="0.5" value={availableHours} onChange={(event) => setAvailableHours(Number(event.target.value))} /></label>
        <label>Focus block<input type="number" min="5" max="90" value={settings.pomodoroMinutes} onChange={(event) => updateSettings({ pomodoroMinutes: Number(event.target.value) })} /></label>
        <label>Short break<input type="number" min="1" max="30" value={settings.shortBreakMinutes} onChange={(event) => updateSettings({ shortBreakMinutes: Number(event.target.value) })} /></label>
      </section>
      <section className="planner-grid">
        <div className="card">
          <p className="eyebrow">Add a task</p>
          <TaskForm />
        </div>
        <div className="card">
          <div className="section-title"><div><p className="eyebrow">Later</p><h2>Your short list</h2></div><span className="count">{tasks.length}</span></div>
          <div className="task-list">
            {tasks.length === 0 && <p className="empty">A few honest tasks are plenty.</p>}
            {tasks.map((task) => (
              <article className="task-row" key={task.id}>
                <div><strong>{task.title}</strong><small>{task.effort} · {task.priority} priority · {task.type.replace("-", " ")}</small></div>
                <button className="quiet" onClick={() => removeTask(task.id)}>Remove</button>
              </article>
            ))}
          </div>
          <button className="primary generate" disabled={!tasks.length} onClick={() => void generate(availableHours * 60)}>Generate day plan</button>
        </div>
      </section>
    </main>
  );
}
