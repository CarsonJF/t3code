import { scopeThreadRef } from "@t3tools/client-runtime/environment";
import {
  EnvironmentId,
  type ProgressBoardSettings,
  type ScopedThreadRef,
  ThreadId,
} from "@t3tools/contracts";
import { useNavigate } from "@tanstack/react-router";
import { T, useGT } from "gt-react";
import * as Schema from "effect/Schema";
import { memo } from "react";

import { usePollWhileVisible } from "~/hooks/usePollWhileVisible";
import { useLocalStorage } from "~/hooks/useLocalStorage";
import { usePrimarySettings } from "~/hooks/useSettings";
import { linkedThreadRouteParams } from "~/linkedThreadSurface";
import { parseProgressBoard, type ProgressBoardRow } from "~/lib/progressBoard";
import { cn } from "~/lib/utils";
import { useProject } from "~/state/entities";
import { useConnectedEnvironmentIds } from "~/state/environments";
import { projectEnvironment } from "~/state/projects";
import { useEnvironmentQuery } from "~/state/query";
import { buildThreadRouteParams } from "~/threadRoutes";
import { useChecklistCounts, useThreadChecklistTarget } from "../checklist/useThreadChecklist";
import { useNeedsYou } from "../needsYou/useNeedsYou";
import { CollapsibleSectionHeader } from "../ui/collapsible-section-header";
import { SharedTooltipTrigger } from "../ui/shared-tooltip";
import { useSidebar } from "../ui/sidebar";

const SECTION_EXPANDED_KEY = "t3code:sidebar:progress-expanded";
const POLL_INTERVAL_MS = 10_000;

/** The pinned progress board above Needs you; absent until a board is set in settings. */
export const SidebarProgressBoard = memo(function SidebarProgressBoard() {
  const board = usePrimarySettings((settings) => settings.progressBoard);
  if (board === null) return null;
  return (
    <ProgressBoardSection
      key={`${board.environmentId}\n${board.projectId}\n${board.path}`}
      board={board}
    />
  );
});

function ProgressBoardSection(props: { readonly board: ProgressBoardSettings }) {
  const { board } = props;
  const gt = useGT();
  const [expanded, setExpanded] = useLocalStorage(SECTION_EXPANDED_KEY, true, Schema.Boolean);
  const connectedIds = useConnectedEnvironmentIds();
  const connected = connectedIds.includes(board.environmentId);
  const project = useProject(
    connected ? { environmentId: board.environmentId, projectId: board.projectId } : null,
  );
  const query = useEnvironmentQuery(
    project
      ? projectEnvironment.readFile({
          environmentId: board.environmentId,
          input: { cwd: project.workspaceRoot, relativePath: board.path, allowMissing: true },
        })
      : null,
  );
  usePollWhileVisible(query.refresh, POLL_INTERVAL_MS, expanded && project !== null);
  const waiting = useWaitingThreads();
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
          data-testid="sidebar-progress-toggle"
          tone="emphasized"
          onClick={() => setExpanded((value) => !value)}
          expanded={expanded}
        >
          {board.title ?? <T>Progress</T>}
        </CollapsibleSectionHeader>
      </div>
      {expanded ? (
        unreadable ? (
          <SharedTooltipTrigger
            side="right"
            label={reason}
            render={
              <p
                data-testid="sidebar-progress-error"
                className="mx-2 mb-1 truncate text-muted-foreground text-xs"
              >
                <T>Can't read board</T>
              </p>
            }
          />
        ) : rows && rows.length > 0 ? (
          <ul data-testid="sidebar-progress-rows" className="flex flex-col">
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
                  boardEnvironmentId={board.environmentId}
                  threadConnected={
                    threadRef !== null && connectedIds.includes(threadRef.environmentId)
                  }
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
        ) : null
      ) : null}
    </div>
  );
}

/** Threads Needs you lists, keyed by environment and thread, snoozed ones left out. */
function useWaitingThreads(): ReadonlySet<string> {
  const inbox = useNeedsYou();
  const keys = new Set<string>();
  for (const machine of inbox.machines) {
    for (const section of machine.sections) {
      for (const item of section.items) {
        if (item.threadId !== null) keys.add(`${machine.environmentId}\n${item.threadId}`);
      }
    }
  }
  return keys;
}

function ProgressBoardRowItem(props: {
  readonly row: ProgressBoardRow;
  readonly threadRef: ScopedThreadRef | null;
  readonly boardEnvironmentId: EnvironmentId;
  readonly threadConnected: boolean;
  readonly waiting: boolean;
}) {
  const { row, threadRef } = props;
  const gt = useGT();
  const navigate = useNavigate();
  const { isMobile, setOpenMobile } = useSidebar();
  const target = useThreadChecklistTarget(props.threadConnected ? threadRef : null);
  const counts = useChecklistCounts(
    threadRef?.environmentId ?? props.boardEnvironmentId,
    target.cwd,
    target.path,
    POLL_INTERVAL_MS,
  );
  const open = () => {
    if (threadRef === null) return;
    if (isMobile) setOpenMobile(false);
    // A thread on a machine this client only reaches through the board's machine opens through it.
    void (props.threadConnected
      ? navigate({ to: "/$environmentId/$threadId", params: buildThreadRouteParams(threadRef) })
      : navigate({
          to: "/linked/$viaEnvironmentId/$linkedEnvironmentId/$linkedThreadId",
          params: linkedThreadRouteParams({
            viaEnvironmentId: props.boardEnvironmentId,
            ...threadRef,
          }),
        }));
  };
  const countsLabel = counts
    ? gt`${{ open: counts.open }} open · ${{ verify: counts.verify }} verify`
    : null;
  const tooltip = [row.title, row.stage, row.updated, countsLabel]
    .filter((part) => part !== null)
    .join(" · ");
  const content = (
    <>
      <span
        aria-hidden
        data-progress-waiting={props.waiting ? "" : undefined}
        className={cn("size-1.5 shrink-0 rounded-full", props.waiting ? "bg-warning" : "invisible")}
      />
      <span className="min-w-0 flex-1 truncate text-sidebar-foreground">{row.title}</span>
      {/* One count keeps the title readable at sidebar width; the tooltip has both. */}
      {counts && counts.verify > 0 ? (
        <span data-progress-counts className="shrink-0 text-3xs text-warning tabular-nums">
          {gt`${{ verify: counts.verify }} to verify`}
        </span>
      ) : counts && counts.open > 0 ? (
        <span data-progress-counts className="shrink-0 text-3xs text-muted-foreground tabular-nums">
          {gt`${{ open: counts.open }} open`}
        </span>
      ) : null}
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
