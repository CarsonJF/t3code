import type { SettingsThreadGroup } from "@t3tools/contracts";

export type ThreadGroupHeaderStatus =
  | "approval"
  | "input"
  | "request"
  | "failed"
  | "working"
  | "waiting"
  | "done";

export interface ThreadGroupHeaderStatusCount {
  readonly status: ThreadGroupHeaderStatus;
  readonly count: number;
}

export interface ThreadListV2ThreadGroupListItem {
  readonly type: "list-thread-group";
  readonly key: string;
  readonly group: SettingsThreadGroup;
  readonly count: number;
  readonly expanded: boolean;
  /** Per-status counts while collapsed; empty when open. */
  readonly statuses: ReadonlyArray<ThreadGroupHeaderStatusCount>;
}

function statusesAreEqual(
  previous: ReadonlyArray<ThreadGroupHeaderStatusCount>,
  statuses: ReadonlyArray<ThreadGroupHeaderStatusCount>,
): boolean {
  return (
    previous.length === statuses.length &&
    previous.every((entry, index) => {
      const next = statuses[index];
      return next !== undefined && entry.status === next.status && entry.count === next.count;
    })
  );
}

export function threadGroupListItemsAreEqual(
  previous: ThreadListV2ThreadGroupListItem,
  item: ThreadListV2ThreadGroupListItem,
): boolean {
  return (
    previous.key === item.key &&
    previous.count === item.count &&
    previous.expanded === item.expanded &&
    statusesAreEqual(previous.statuses, item.statuses) &&
    previous.group.name === item.group.name &&
    previous.group.color === item.group.color &&
    previous.group.gradient?.from === item.group.gradient?.from &&
    previous.group.gradient?.to === item.group.gradient?.to &&
    previous.group.textColor === item.group.textColor &&
    JSON.stringify(previous.group.icon ?? null) === JSON.stringify(item.group.icon ?? null)
  );
}
