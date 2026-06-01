import { isPermissionGranted, requestPermission, sendNotification } from "@tauri-apps/plugin-notification";

const isTauri = () => "__TAURI_INTERNALS__" in window;

export async function notify(title: string, body: string) {
  if (!isTauri()) return;
  try {
    let permitted = await isPermissionGranted();
    if (!permitted) permitted = (await requestPermission()) === "granted";
    if (permitted) sendNotification({ title, body });
  } catch {
    // Notifications should never interrupt a focus session.
  }
}
