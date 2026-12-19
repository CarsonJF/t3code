import { useSyncExternalStore } from "react";

// The open thread's view renders its own status items into this element through a portal, so the
// bar never copies thread state.
let slot: HTMLElement | null = null;
const listeners = new Set<() => void>();

export function setStatusBarThreadSlot(element: HTMLElement | null) {
  if (slot === element) return;
  slot = element;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useStatusBarThreadSlot(): HTMLElement | null {
  return useSyncExternalStore(
    subscribe,
    () => slot,
    () => null,
  );
}
