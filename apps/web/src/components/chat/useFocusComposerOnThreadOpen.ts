import type { ScopedThreadRef } from "@t3tools/contracts";
import { useEffect } from "react";

import { restoreFocusOnThreadEnter } from "../../lib/terminalFocus";

/** Focuses the composer a frame after entering a conversation; returns the cancel. */
export function focusComposerAfterEntry(focusComposer: () => void): () => void {
  const frame = window.requestAnimationFrame(() => {
    // Keep focus on a sidebar rename input or the draft project picker trigger.
    const active = document.activeElement;
    if (active?.matches("[data-sidebar-row] input, [data-draft-project-trigger]")) return;
    focusComposer();
  });
  return () => window.cancelAnimationFrame(frame);
}

/** Restores thread focus, landing the caret a frame after composer entry. */
export function useFocusComposerOnThreadOpen(
  threadRef: ScopedThreadRef | null,
  root: HTMLElement | null,
  enabled: boolean,
  terminalOpen: boolean,
  focusComposer: () => void,
) {
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- restores DOM focus on thread entry and after the drawer opens or closes
  useEffect(() => {
    if (!threadRef || !enabled || !root) return;
    let cancelFrame: (() => void) | undefined;
    const leave = restoreFocusOnThreadEnter(threadRef, {
      root,
      focusComposer: () => {
        cancelFrame = focusComposerAfterEntry(focusComposer);
      },
    });
    return () => {
      leave();
      cancelFrame?.();
    };
  }, [
    threadRef,
    root,
    enabled,
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- Drawer visibility changes also restore focus after explicit open/close actions.
    terminalOpen,
    focusComposer,
  ]);
}
