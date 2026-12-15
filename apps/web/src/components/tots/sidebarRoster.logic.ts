import type { EnvironmentTot } from "@t3tools/client-runtime/tots";
import { HOME_TOT_ID, type TotFaceState } from "@t3tools/contracts";

import type { EnvironmentCompanion } from "../../state/companions";
import { totOrderKey } from "./totsSidebarOrder";

const ROSTER_TILE = 32;
const ROSTER_TILE_GAP = 8;
/** The news rule's slot between notified and quiet tiles. */
const ROSTER_RULE = 8;

export const companionRosterKey = (entry: EnvironmentCompanion) =>
  `companion:${entry.environmentId}:${entry.companion.id}`;

export type RosterHero =
  | { readonly kind: "tot"; readonly key: string; readonly entry: EnvironmentTot }
  | { readonly kind: "companion"; readonly key: string; readonly entry: EnvironmentCompanion };

/** Normalizes legacy single-pin (`string | null`) or multi-pin (`string[]`) storage. */
export function normalizeRosterPins(
  raw: string | ReadonlyArray<string> | null,
): ReadonlyArray<string> {
  if (raw === null) return [];
  const list = typeof raw === "string" ? [raw] : raw;
  const seen = new Set<string>();
  const result: Array<string> = [];
  for (const key of list) {
    if (key === "" || seen.has(key)) continue;
    seen.add(key);
    result.push(key);
  }
  return result;
}

/**
 * The pinned area is never empty: resolves saved pins in order while they still exist,
 * else falls back to Home, else the first Tot, else the first companion.
 */
export function resolveRosterHeroes(
  pins: ReadonlyArray<string>,
  tots: ReadonlyArray<EnvironmentTot>,
  companions: ReadonlyArray<EnvironmentCompanion>,
): ReadonlyArray<RosterHero> {
  const asTot = (entry: EnvironmentTot): RosterHero => ({
    kind: "tot",
    key: totOrderKey(entry),
    entry,
  });
  const asCompanion = (entry: EnvironmentCompanion): RosterHero => ({
    kind: "companion",
    key: companionRosterKey(entry),
    entry,
  });
  const resolved: Array<RosterHero> = [];
  const seen = new Set<string>();
  for (const pin of pins) {
    if (seen.has(pin)) continue;
    const tot = tots.find((entry) => totOrderKey(entry) === pin);
    if (tot !== undefined) {
      seen.add(pin);
      resolved.push(asTot(tot));
      continue;
    }
    const companion = companions.find((entry) => companionRosterKey(entry) === pin);
    if (companion !== undefined) {
      seen.add(pin);
      resolved.push(asCompanion(companion));
    }
  }
  if (resolved.length > 0) return resolved;
  const fallback = tots.find((entry) => entry.tot.id === HOME_TOT_ID) ?? tots[0];
  if (fallback !== undefined) return [asTot(fallback)];
  const companion = companions[0];
  return companion === undefined ? [] : [asCompanion(companion)];
}

export function addRosterPin(
  currentKeys: ReadonlyArray<string>,
  key: string,
): ReadonlyArray<string> {
  return currentKeys.includes(key) ? currentKeys : [...currentKeys, key];
}

export function removeRosterPin(
  currentKeys: ReadonlyArray<string>,
  key: string,
): ReadonlyArray<string> {
  if (currentKeys.length <= 1) return currentKeys;
  return currentKeys.filter((item) => item !== key);
}

/**
 * A Tot's news: the Needs-you items it owns, plus one for a reply the user has not opened.
 * A pending request or failure the inbox has not listed yet still counts once.
 */
export function totNewsCount(state: TotFaceState, needsYouItems: number): number {
  const urgent = state === "needs-you" || state === "failure" ? 1 : 0;
  return Math.max(needsYouItems, urgent) + (state === "success" ? 1 : 0);
}

export interface RosterTile {
  readonly key: string;
  readonly count: number;
}

export interface DockLayout<T extends RosterTile> {
  readonly notified: ReadonlyArray<T>;
  readonly quiet: ReadonlyArray<T>;
  /** Quiet tiles folded into `+N`; notified tiles never are. */
  readonly hidden: ReadonlyArray<T>;
}

const rowWidth = (tiles: number, rule: boolean) =>
  tiles <= 0
    ? 0
    : tiles * ROSTER_TILE +
      (tiles - 1) * ROSTER_TILE_GAP +
      (rule ? ROSTER_RULE + ROSTER_TILE_GAP : 0);

/**
 * Notified tiles first (highest count, then their given order), then quiet tiles in their given
 * order, folding the quiet tail into a `+N` tile when the shelf is narrower than the row.
 */
export function layoutDock<T extends RosterTile>(
  tiles: ReadonlyArray<T>,
  availableWidth: number,
): DockLayout<T> {
  const notified = tiles
    .map((tile, index) => ({ tile, index }))
    .filter(({ tile }) => tile.count > 0)
    .sort((left, right) => right.tile.count - left.tile.count || left.index - right.index)
    .map(({ tile }) => tile);
  const allQuiet = tiles.filter((tile) => tile.count <= 0);
  const rule = notified.length > 0 && allQuiet.length > 0;
  if (rowWidth(notified.length + allQuiet.length, rule) <= availableWidth) {
    return { notified, quiet: allQuiet, hidden: [] };
  }
  let shown = 0;
  while (
    shown < allQuiet.length &&
    rowWidth(notified.length + shown + 2, notified.length > 0) <= availableWidth
  ) {
    shown += 1;
  }
  return { notified, quiet: allQuiet.slice(0, shown), hidden: allQuiet.slice(shown) };
}

/** The shelf width companion tiles take after the Tots, with their divider's slot. */
export const companionDockWidth = (companions: number) =>
  companions <= 0 ? 0 : rowWidth(companions, false) + ROSTER_RULE + 2 * ROSTER_TILE_GAP;
