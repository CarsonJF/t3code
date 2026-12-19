import { useSyncExternalStore } from "react";

import { TOTS_URL } from "./config";

// Tots Core's read-only contract (tots-app docs/T3_FRONTEND_INTEGRATION.md): the embedded Tots app
// hands this frontend a sidebar token, which reads only the roster; its face URLs come signed.

export const TOTS_ORIGIN = new URL(TOTS_URL).origin;
const TOKEN_KEY = "t3code:custom:tots-sidebar-token:v1";
const ROSTER_POLL_MS = 30_000;

interface SidebarAccess {
  readonly token: string;
  readonly roster: string;
}

export interface TotRosterEntry {
  readonly id: string;
  readonly name: string;
  readonly threadId: string | null;
  readonly environmentId: string | null;
  readonly accent: string | null;
  readonly faceUrl: string | null;
}

interface RosterState {
  readonly byThreadId: ReadonlyMap<string, TotRosterEntry>;
}

let state: RosterState = { byThreadId: new Map() };
const listeners = new Set<() => void>();
let timer: number | null = null;

function emit(next: RosterState) {
  state = next;
  for (const listener of listeners) listener();
}

function readAccess(): SidebarAccess | null {
  try {
    const raw = localStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const { token, roster } = parsed as Record<string, unknown>;
    return typeof token === "string" && typeof roster === "string" ? { token, roster } : null;
  } catch {
    return null;
  }
}

export function hasTotsSidebarAccess() {
  return readAccess() !== null;
}

/** Saves the token the embedded Tots app sent, then reads the roster with it. */
export function saveTotsSidebarAccess(token: string, roster: string) {
  localStorage.setItem(TOKEN_KEY, JSON.stringify({ token, roster }));
  void refreshRoster();
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value !== "" ? value : null;
}

function parseEntry(value: unknown): TotRosterEntry | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Record<string, unknown>;
  const id = asString(record.id);
  if (id === null) return null;
  return {
    id,
    name: asString(record.name) ?? id,
    threadId: asString(record.threadId),
    environmentId: asString(record.environmentId),
    accent: asString(record.accent),
    faceUrl: asString(record.faceUrl),
  };
}

async function refreshRoster() {
  const access = readAccess();
  if (access === null || document.visibilityState === "hidden") return;
  try {
    const response = await fetch(new URL(access.roster, TOTS_ORIGIN), {
      headers: { Authorization: `Bearer ${access.token}` },
    });
    if (response.status === 401 || response.status === 403) {
      // Revoked in Tots' device list: forget it until the Tots pane hands over a new one.
      localStorage.removeItem(TOKEN_KEY);
      emit({ byThreadId: new Map() });
      return;
    }
    if (!response.ok) return;
    const body: unknown = await response.json();
    const tots =
      typeof body === "object" && body !== null && Array.isArray((body as { tots?: unknown }).tots)
        ? (body as { tots: unknown[] }).tots
        : [];
    const byThreadId = new Map<string, TotRosterEntry>();
    for (const raw of tots) {
      const entry = parseEntry(raw);
      if (entry?.threadId != null) byThreadId.set(entry.threadId, entry);
    }
    emit({ byThreadId });
  } catch {
    // Tots Core unreachable (asleep, off the tailnet): keep the last roster.
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (timer === null) {
    void refreshRoster();
    timer = window.setInterval(() => void refreshRoster(), ROSTER_POLL_MS);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  };
}

/** A signed face URL expired before the next poll: read the roster again for fresh ones. */
export function refreshTotsRoster() {
  void refreshRoster();
}

/** The Tot whose thread this is, with its signed face URL, if any. */
export function useTotForThread(
  threadId: string,
  environmentId: string,
): { readonly entry: TotRosterEntry; readonly face: string | null } | null {
  const entry = useSyncExternalStore(
    subscribe,
    () => state.byThreadId.get(threadId) ?? null,
    () => null,
  );
  if (entry === null) return null;
  if (entry.environmentId !== null && entry.environmentId !== environmentId) return null;
  return { entry, face: entry.faceUrl ? new URL(entry.faceUrl, TOTS_ORIGIN).href : null };
}
