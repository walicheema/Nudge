import { useState } from "react";
import { useApp } from "../app/AppContext";
import type { Effort, Priority, TaskType } from "../types";

const types: { value: TaskType; label: string }[] = [
  { value: "deep-work", label: "Deep work" },
  { value: "admin", label: "Admin" },
  { value: "communication", label: "Communication" },
  { value: "creative", label: "Creative" },
  { value: "errand", label: "Errand" },
  { value: "misc", label: "Misc" },
];

export function TaskForm() {
  const { addTask } = useApp();
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [effort, setEffort] = useState<Effort>("medium");
  const [priority, setPriority] = useState<Priority>("medium");
  const [type, setType] = useState<TaskType>("deep-work");
  const [deadline, setDeadline] = useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    addTask({ id: crypto.randomUUID(), title: title.trim(), notes: notes.trim() || undefined, effort, priority, type, deadline: deadline || undefined });
    setTitle("");
    setNotes("");
    setDeadline("");
  }

  return (
    <form className="task-form" onSubmit={submit}>
      <div className="wide">
        <label>What do you want to move forward?</label>
        <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Outline history essay" />
      </div>
      <div className="wide">
        <label>Notes <span>optional</span></label>
        <input value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Start with the two strongest sources" />
      </div>
      <label>Effort<select value={effort} onChange={(event) => setEffort(event.target.value as Effort)}><option>small</option><option>medium</option><option>large</option></select></label>
      <label>Priority<select value={priority} onChange={(event) => setPriority(event.target.value as Priority)}><option>low</option><option>medium</option><option>high</option></select></label>
      <label>Kind<select value={type} onChange={(event) => setType(event.target.value as TaskType)}>{types.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
      <label>Due <span>optional</span><input type="datetime-local" value={deadline} onChange={(event) => setDeadline(event.target.value)} /></label>
      <button className="primary wide" type="submit">Add a small step</button>
    </form>
  );
}
