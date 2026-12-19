import { isThreadWorking } from "@t3tools/client-runtime/state/thread-inbox";
import type { EnvironmentThreadShell } from "@t3tools/client-runtime/state/models";

const isLive = (thread: EnvironmentThreadShell) =>
  thread.hasPendingApprovals ||
  thread.hasPendingUserInput ||
  thread.pendingSubagentRequest != null ||
  isThreadWorking(thread);

/**
 * Within each run of one group's rows, threads that are working or waiting on the user come
 * first; each part keeps its order. Ungrouped rows and the order of groups are left alone.
 */
export function liveFirstWithinGroups<T extends EnvironmentThreadShell>(
  threads: readonly T[],
): readonly T[] {
  let changed = false;
  const result: T[] = [];
  for (let start = 0; start < threads.length;) {
    const groupId = threads[start]!.group?.id;
    let end = start + 1;
    if (groupId !== undefined) {
      while (end < threads.length && threads[end]!.group?.id === groupId) end += 1;
    }
    const run = threads.slice(start, end);
    if (run.length > 1) {
      const live = run.filter(isLive);
      if (live.length > 0 && live.length < run.length) {
        const reordered = [...live, ...run.filter((thread) => !isLive(thread))];
        changed ||= reordered.some((thread, index) => thread !== run[index]);
        result.push(...reordered);
      } else result.push(...run);
    } else result.push(...run);
    start = end;
  }
  return changed ? result : threads;
}
