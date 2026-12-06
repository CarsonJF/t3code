import { useEffect } from "react";

/** Calls `refresh` every `intervalMs` while the page is visible, and again on focus. */
export function usePollWhileVisible(refresh: () => void, intervalMs: number, enabled = true) {
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- polls a file another process edits, paused while the tab is hidden
  useEffect(() => {
    if (!enabled) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const sync = () => {
      clearInterval(timer);
      timer = document.visibilityState === "visible" ? setInterval(refresh, intervalMs) : undefined;
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") refresh();
      sync();
    };
    sync();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [refresh, intervalMs, enabled]);
}
