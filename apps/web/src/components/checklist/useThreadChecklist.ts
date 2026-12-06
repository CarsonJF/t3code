import type { EnvironmentId, ScopedThreadRef } from "@t3tools/contracts";

import { parseChecklist } from "../../lib/threadChecklist";
import { useProject, useThreadShell } from "../../state/entities";
import { projectEnvironment } from "../../state/projects";
import { usePollWhileVisible } from "../../hooks/usePollWhileVisible";
import { useEnvironmentQuery } from "../../state/query";

/** The checklist file attached to a thread and the folder it is read from, or nulls. */
export function useThreadChecklistTarget(threadRef: ScopedThreadRef | null) {
  const shell = useThreadShell(threadRef);
  const project = useProject(
    shell ? { environmentId: shell.environmentId, projectId: shell.projectId } : null,
  );
  return {
    path: shell?.source.checklistPath ?? null,
    cwd: shell?.worktreePath ?? project?.workspaceRoot ?? null,
  };
}

/** One read shared by the panel, the details card line, the sidebar row and the progress board. */
export const checklistFileQuery = (environmentId: EnvironmentId, cwd: string, path: string) =>
  projectEnvironment.readFile({
    environmentId,
    input: { cwd, relativePath: path, allowMissing: true },
  });

export interface ChecklistCounts {
  readonly open: number;
  readonly verify: number;
  readonly done: number;
}

/**
 * Counts of the attached checklist; reading them loads the file when nothing else has. With
 * `pollMs` the file is read again on that interval while the page is visible.
 */
export function useChecklistCounts(
  environmentId: EnvironmentId,
  cwd: string | null,
  path: string | null,
  pollMs?: number,
): ChecklistCounts | null {
  const query = useEnvironmentQuery(
    cwd !== null && path !== null ? checklistFileQuery(environmentId, cwd, path) : null,
  );
  usePollWhileVisible(
    query.refresh,
    pollMs ?? 0,
    pollMs !== undefined && cwd !== null && path !== null,
  );
  const read = query.data;
  if (read === null || read.exists === false) return null;
  const { items } = parseChecklist(read.contents);
  return { open: items.open.length, verify: items.verify.length, done: items.done.length };
}
