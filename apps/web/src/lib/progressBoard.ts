import type { EnvironmentId, ProgressBoardSettings } from "@t3tools/contracts";

export interface ProgressBoardRow {
  readonly id: string;
  readonly title: string;
  /** 0 to 100, rounded. */
  readonly percent: number;
  readonly stage: string | null;
  readonly updated: string | null;
  readonly threadId: string | null;
  /** The machine the thread is on, when it is not the board's own. */
  readonly environmentId: string | null;
}

const text = (value: unknown): string | null =>
  typeof value === "string" && value.trim() !== "" ? value.trim() : null;

function percentOf(value: unknown): number | null {
  const number =
    typeof value === "number" ? value : typeof value === "string" ? Number(value) : Number.NaN;
  if (!Number.isFinite(number)) return null;
  return Math.round(Math.min(100, Math.max(0, number)));
}

/**
 * The rows of a progress board file: a JSON array of `{id, title, percent, stage?, updated?,
 * threadId?, environmentId?}`. Agents and people write it by hand, so an entry that cannot be shown is skipped
 * rather than failing the board. Null when the file is not a JSON array at all.
 */
export function parseProgressBoard(contents: string): ReadonlyArray<ProgressBoardRow> | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(contents.replace(/^﻿/, ""));
  } catch {
    return null;
  }
  if (!Array.isArray(parsed)) return null;
  const seen = new Set<string>();
  const rows: ProgressBoardRow[] = [];
  for (const entry of parsed) {
    if (typeof entry !== "object" || entry === null || Array.isArray(entry)) continue;
    const record = entry as Record<string, unknown>;
    const title = text(record.title);
    const percent = percentOf(record.percent);
    if (title === null || percent === null) continue;
    const id =
      text(record.id) ?? (typeof record.id === "number" ? String(record.id) : null) ?? title;
    if (seen.has(id)) continue;
    seen.add(id);
    rows.push({
      id,
      title,
      percent,
      stage: text(record.stage),
      updated: text(record.updated),
      threadId: text(record.threadId),
      environmentId: text(record.environmentId),
    });
  }
  return rows;
}

/**
 * The board a machine with none of its own borrows. One whose project's machine is connected comes
 * first, then one its own machine shows; ties break by id so every render picks the same one.
 */
export function pickSharedProgressBoard(
  machines: ReadonlyArray<{
    readonly environmentId: EnvironmentId;
    readonly board: ProgressBoardSettings | null;
  }>,
  connectedIds: ReadonlyArray<EnvironmentId>,
): { readonly from: EnvironmentId; readonly board: ProgressBoardSettings } | null {
  const rank = (board: ProgressBoardSettings) =>
    (connectedIds.includes(board.environmentId) ? 0 : 2) + (board.hidden === true ? 1 : 0);
  const [first] = machines
    .flatMap((machine) =>
      machine.board ? [{ from: machine.environmentId, board: machine.board }] : [],
    )
    .sort((a, b) => rank(a.board) - rank(b.board) || a.from.localeCompare(b.from));
  if (!first) return null;
  // Hiding is per machine, so the source's own choice does not carry over.
  const { hidden: _hidden, ...board } = first.board;
  return { from: first.from, board };
}
