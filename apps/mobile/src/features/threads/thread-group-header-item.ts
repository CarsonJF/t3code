import type { ThreadGroup } from "@t3tools/contracts";

export interface ThreadListGroupListItem {
  readonly type: "list-thread-group";
  readonly key: string;
  readonly group: ThreadGroup;
  readonly count: number;
  readonly expanded: boolean;
}

export function threadGroupListItemsAreEqual(
  previous: ThreadListGroupListItem,
  item: ThreadListGroupListItem,
): boolean {
  return (
    previous.key === item.key &&
    previous.count === item.count &&
    previous.expanded === item.expanded &&
    previous.group.name === item.group.name &&
    previous.group.color === item.group.color &&
    JSON.stringify(previous.group.icon ?? null) === JSON.stringify(item.group.icon ?? null)
  );
}
