import { AppProvider, useApp } from "./AppContext";
import { DayPlanView } from "../components/DayPlanView";
import { MorningPlanner } from "../components/MorningPlanner";

function AppContent() {
  const { plan } = useApp();
  return plan ? <DayPlanView /> : <MorningPlanner />;
}

export function App() {
  return <AppProvider><AppContent /></AppProvider>;
}
