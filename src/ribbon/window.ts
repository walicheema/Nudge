import { emit } from "@tauri-apps/api/event";
import { WebviewWindow } from "@tauri-apps/api/webviewWindow";
import { PhysicalPosition, PhysicalSize, primaryMonitor } from "@tauri-apps/api/window";
import type { PersistedState } from "../types";

const isTauri = () => "__TAURI_INTERNALS__" in window;

export async function setRibbonVisible(visible: boolean) {
  if (!isTauri()) return;
  const ribbon = await WebviewWindow.getByLabel("ribbon");
  if (!ribbon) return;
  if (visible) {
    const monitor = await primaryMonitor();
    if (monitor) {
      await ribbon.setPosition(new PhysicalPosition(monitor.position.x, monitor.position.y));
      await ribbon.setSize(new PhysicalSize(monitor.size.width, 40));
    }
    await ribbon.setDecorations(false);
    await ribbon.show();
    await ribbon.setAlwaysOnTop(true);
  } else {
    await ribbon.hide();
  }
}

export async function publishRibbonState(state: PersistedState) {
  if (!isTauri()) return;
  await emit("focus-ribbon-state-changed", state);
}
