import {
  splitThreadsByGroup,
  type ThreadGroupsByEnvironment,
} from "@t3tools/client-runtime/thread-groups";
import type { EnvironmentThreadShell } from "@t3tools/client-runtime/state/shell";
import type { SettingsThreadGroup } from "@t3tools/contracts";

import { scopedThreadKey } from "../../lib/scopedEntities";
import type {
  ThreadGroupHeaderStatus,
  ThreadGroupHeaderStatusCount,
} from "./thread-group-header-item";
import {
  resolveThreadListRowStatus,
  threadHasUnseenCompletion,
  type ThreadListRowItem,
  type ThreadListThreadRow,
} from "./threadList";

const GROUP_STATUS_ORDER: ReadonlyArray<ThreadGroupHeaderStatus> = [
  "approval",
  "input",
  "request",
  "failed",
  "working",
  "waiting",
  "done",
];

/** Per-status counts for a collapsed header, most urgent first. */
export function resolveThreadGroupHeaderStatuses(
  threads: ReadonlyArray<EnvironmentThreadShell>,
): ThreadGroupHeaderStatusCount[] {
  const counts = new Map<ThreadGroupHeaderStatus, number>();
  for (const thread of threads) {
    const raw = resolveThreadListRowStatus(thread);
    // Connection phases describe the environment, not the thread's work.
    const status: ThreadGroupHeaderStatus | null =
      raw === "connecting" || raw === "reconnecting" || raw === "offline"
        ? null
        : raw === "limited"
          ? "failed"
          : // Waiting on the user outside the thread still needs them, like a question.
            raw === "action"
            ? "input"
            : raw === "ready"
              ? threadHasUnseenCompletion(thread)
                ? "done"
                : null
              : raw === "waiting"
                ? "waiting"
                : raw === "preparing"
                  ? "working"
                  : raw;
    if (status !== null) counts.set(status, (counts.get(status) ?? 0) + 1);
  }
  return GROUP_STATUS_ORDER.flatMap((status) => {
    const count = counts.get(status);
    return count === undefined ? [] : [{ status, count }];
  });
}

const isShelfHeader = (item: ThreadListRowItem) =>
  item.type === "list-working-shelf" ||
  item.type === "list-snoozed-shelf" ||
  item.type === "list-settled-shelf";

/**
 * Moves unpinned active threads into group sections placed before the first shelf, like the
 * desktop sidebar. A collapsed group keeps only the selected thread visible.
 */
export function withThreadGroupSections(input: {
  readonly items: ThreadListRowItem[];
  readonly byEnvironment: ThreadGroupsByEnvironment;
  readonly groups: ReadonlyArray<SettingsThreadGroup>;
  readonly collapsedGroupIds: ReadonlyArray<string>;
  readonly selectedThreadKey: string | null;
  readonly includeEmptyGroups: boolean;
  readonly searching: boolean;
}): ThreadListRowItem[] {
  if (input.searching || input.groups.length === 0) return input.items;
  const shelfIndex = input.items.findIndex(isShelfHeader);
  const activeEnd = shelfIndex === -1 ? input.items.length : shelfIndex;
  const head = input.items.slice(0, activeEnd);
  const candidates = head.filter(
    (item): item is ThreadListThreadRow => item.type === "list-thread" && !item.item.pinned,
  );
  const itemByThread = new Map(candidates.map((item) => [item.item.thread, item]));
  const { groups } = splitThreadsByGroup(
    [...itemByThread.keys()],
    input.byEnvironment,
    input.groups,
  );
  const grouped = new Set<ThreadListRowItem>();
  const sections: ThreadListRowItem[] = [];
  for (const { group, threads } of groups) {
    if (threads.length === 0 && !input.includeEmptyGroups) continue;
    const expanded = !input.collapsedGroupIds.includes(group.id);
    sections.push({
      type: "list-thread-group",
      key: `list-thread-group:${group.id}`,
      group,
      count: threads.length,
      expanded,
      statuses: expanded ? [] : resolveThreadGroupHeaderStatuses(threads),
    });
    for (const thread of threads) {
      const item = itemByThread.get(thread)!;
      grouped.add(item);
      if (
        expanded ||
        scopedThreadKey(thread.environmentId, thread.id) === input.selectedThreadKey
      ) {
        sections.push(
          item.canMoveUp || item.canMoveDown
            ? { ...item, canMoveUp: false, canMoveDown: false }
            : item,
        );
      }
    }
  }
  if (sections.length === 0) return input.items;
  const result = [
    ...head.filter((item) => !grouped.has(item)),
    ...sections,
    ...input.items.slice(activeEnd),
  ];
  return result.map((entry, index) => {
    if (entry.type !== "list-thread" && entry.type !== "list-pending") return entry;
    const next = result[index + 1];
    const showTrailingDivider =
      next?.type === "list-thread" || (next?.type === "list-pending" && !next.showPendingDivider);
    return showTrailingDivider === entry.showTrailingDivider
      ? entry
      : { ...entry, showTrailingDivider };
  });
}
