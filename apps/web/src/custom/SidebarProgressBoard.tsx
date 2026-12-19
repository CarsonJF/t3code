import { scopeThreadRef } from "@t3tools/client-runtime/environment";
import { EnvironmentId, ProjectId, ThreadId, type ScopedThreadRef } from "@t3tools/contracts";
import { useNavigate } from "@tanstack/react-router";
import { T, useGT } from "gt-react";
import * as Schema from "effect/Schema";
import { useEffect } from "react";

import { CollapsibleSectionHeader } from "../components/ui/collapsible-section-header";
import { SharedTooltipTrigger } from "../components/ui/shared-tooltip";
import { useSidebar } from "../components/ui/sidebar";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { cn } from "../lib/utils";
import { useProject, useQuietThreadShells } from "../state/entities";
import { useConnectedEnvironmentIds } from "../state/environments";
import { projectEnvironment } from "../state/projects";
import { useEnvironmentQuery } from "../state/query";
import { PROGRESS_BOARD, type ProgressBoardConfig } from "./config";
import { parseProgressBoard, type ProgressBoardRow } from "./progressBoard";

const EXPANDED_KEY = "t3code:custom:progress-board-expanded";
const POLL_INTERVAL_MS = 10_000;

/** The pinned progress board at the top of the sidebar, read from a JSON file in a project. */
export function SidebarProgressBoard() {
  return <ProgressBoardSection board={PROGRESS_BOARD} />;
}

function ProgressBoardSection({ board }: { readonly board: ProgressBoardConfig }) {
  const gt = useGT();
  const [expanded, setExpanded] = useLocalStorage(EXPANDED_KEY, true, Schema.Boolean);
  const environmentId = EnvironmentId.make(board.environmentId);
  const connected = useConnectedEnvironmentIds().includes(environmentId);
  const project = useProject(
    connected ? { environmentId, projectId: ProjectId.make(board.projectId) } : null,
  );
  const query = useEnvironmentQuery(
    project
      ? projectEnvironment.readFile({
          environmentId,
          input: { cwd: project.workspaceRoot, relativePath: board.path, allowMissing: true },
        })
      : null,
  );
  const { refresh } = query;
  const polling = expanded && project !== null;
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- the file changes outside T3, so it is read again on a timer while shown
  useEffect(() => {
    if (!polling) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "hidden") refresh();
    }, POLL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [polling, refresh]);
  const waiting = useWaitingThreadKeys();
  const data = query.data;
  const rows = data && data.exists !== false ? parseProgressBoard(data.contents) : null;
  const unreadable =
    !connected ||
    (project === null && !query.isPending) ||
    (query.error !== null && data === null) ||
    data?.exists === false ||
    (data !== null && rows === null);
  const reason = !connected
    ? gt`This board's machine is not connected.`
    : data?.exists === false
      ? gt`${{ path: board.path }} was not found in the project.`
      : rows === null && data !== null
        ? gt`${{ path: board.path }} is not a JSON list of videos.`
        : (query.error ?? board.path);
  return (
    <div className="mt-1 mb-1 border-border/60 border-b pb-1" data-testid="sidebar-progress">
      <div className="mx-0.5">
        <CollapsibleSectionHeader
          tone="emphasized"
          onClick={() => setExpanded((value) => !value)}
          expanded={expanded}
        >
          {board.title}
        </CollapsibleSectionHeader>
      </div>
      {!expanded ? null : unreadable ? (
        <SharedTooltipTrigger
          side="right"
          label={reason}
          render={
            <p className="mx-2 mb-1 truncate text-muted-foreground text-xs">
              <T>Can't read board</T>
            </p>
          }
        />
      ) : rows && rows.length > 0 ? (
        <ul className="flex flex-col">
          {rows.map((row) => {
            const threadRef =
              row.threadId === null
                ? null
                : scopeThreadRef(
                    EnvironmentId.make(row.environmentId ?? board.environmentId),
                    ThreadId.make(row.threadId),
                  );
            return (
              <ProgressBoardRowItem
                key={row.id}
                row={row}
                threadRef={threadRef}
                waiting={
                  threadRef !== null &&
                  waiting.has(`${threadRef.environmentId}\n${threadRef.threadId}`)
                }
              />
            );
          })}
        </ul>
      ) : rows ? (
        <p className="mx-2 mb-1 text-muted-foreground text-xs">
          <T>Nothing on the board yet.</T>
        </p>
      ) : null}
    </div>
  );
}

function useWaitingThreadKeys(): ReadonlySet<string> {
  const threads = useQuietThreadShells();
  return new Set(
    threads
      .filter(
        (thread) =>
          thread.hasPendingApprovals ||
          thread.hasPendingUserInput ||
          thread.pendingSubagentRequest != null,
      )
      .map((thread) => `${thread.environmentId}\n${thread.id}`),
  );
}

function ProgressBoardRowItem(props: {
  readonly row: ProgressBoardRow;
  readonly threadRef: ScopedThreadRef | null;
  readonly waiting: boolean;
}) {
  const { row, threadRef } = props;
  const gt = useGT();
  const navigate = useNavigate();
  const { isMobile, setOpenMobile } = useSidebar();
  const open = () => {
    if (threadRef === null) return;
    if (isMobile) setOpenMobile(false);
    void navigate({
      to: "/$environmentId/$threadId",
      params: { environmentId: threadRef.environmentId, threadId: threadRef.threadId },
    });
  };
  const tooltip = [row.title, row.stage, row.updated].filter((part) => part !== null).join(" · ");
  const content = (
    <>
      <span
        aria-hidden
        className={cn("size-1.5 shrink-0 rounded-full", props.waiting ? "bg-warning" : "invisible")}
      />
      <span className="min-w-0 flex-1 truncate text-sidebar-foreground">{row.title}</span>
      <span
        aria-hidden
        className="relative h-1 w-10 shrink-0 overflow-hidden rounded-full bg-sidebar-foreground/12"
      >
        <span
          className={cn(
            "absolute inset-y-0 left-0 rounded-full",
            row.percent >= 100 ? "bg-success" : "bg-primary",
          )}
          style={{ width: `${row.percent}%` }}
        />
      </span>
      <span className="w-7 shrink-0 text-right text-2xs text-muted-foreground tabular-nums">
        {row.percent}%
      </span>
    </>
  );
  return (
    <li data-progress-row={row.id}>
      <SharedTooltipTrigger
        side="right"
        label={tooltip}
        render={
          threadRef ? (
            <button
              type="button"
              aria-label={
                props.waiting
                  ? gt`${{ title: row.title }}, ${{ percent: row.percent }}%, waiting on you`
                  : gt`${{ title: row.title }}, ${{ percent: row.percent }}%`
              }
              onClick={open}
              className="flex h-7 w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-2 text-left text-xs hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/70"
            >
              {content}
            </button>
          ) : (
            <div className="flex h-7 w-full min-w-0 items-center gap-1.5 rounded-md px-2 text-xs">
              {content}
            </div>
          )
        }
      />
    </li>
  );
}
