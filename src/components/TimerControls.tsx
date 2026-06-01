import { useApp } from "../app/AppContext";

export function TimerControls() {
  const { timer, start, pause, skip, complete } = useApp();
  return (
    <div className="controls">
      {timer.status === "running" ? <button onClick={pause}>Pause</button> : <button className="primary" onClick={start}>{timer.status === "paused" ? "Resume" : "Start"}</button>}
      <button onClick={skip}>Skip</button>
      <button onClick={complete}>Done</button>
    </div>
  );
}
