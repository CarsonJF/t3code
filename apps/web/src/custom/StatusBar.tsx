import { useAtomValue } from "@effect/atom-react";
import { isThreadWorking } from "@t3tools/client-runtime/state/thread-inbox";
import type { EnvironmentThreadShell } from "@t3tools/client-runtime/state/models";
import type { EnvironmentId, HostResourcesSnapshot } from "@t3tools/contracts";
import { useNavigate } from "@tanstack/react-router";
import { useGT } from "gt-react";
import { BotIcon, CpuIcon, LaptopIcon, PlusIcon, CircleDashedIcon } from "lucide-react";
import { AsyncResult, Atom } from "effect/reactivity";
import { useSyncExternalStore, type ReactNode } from "react";

import { percentOf, summarizeHostStorage } from "../components/chat/ThreadDetailsMachineLoad.logic";
import { Popover, PopoverPopup, PopoverTrigger } from "../components/ui/popover";
import { SharedTooltipTrigger } from "../components/ui/shared-tooltip";
import { openCommandPalette } from "../commandPaletteBus";
import { useHandleNewThread } from "../hooks/useHandleNewThread";
import { useShownThreadRouteTarget } from "../hooks/useShownThreadRouteTarget";
import { startNewThreadFromContext } from "../lib/chatThreadActions";
import { cn } from "../lib/utils";
import { useQuietThreadShells } from "../state/entities";
import { useEnvironment, usePrimaryEnvironmentId } from "../state/environments";
import { environmentHostPressureAtom } from "../state/presentation";
import { serverEnvironment } from "../state/server";
import { setStatusBarThreadSlot } from "./statusBarSlot";

type Tone = "error" | "warning" | null;

export function statusToneClass(tone: Tone) {
  return tone === "error"
    ? "text-error-foreground"
    : tone === "warning"
      ? "text-warning-foreground"
      : "text-foreground";
}

export function StatusItem(props: {
  readonly label: ReactNode;
  readonly value: ReactNode;
  readonly valueClassName?: string;
}) {
  return (
    <span className="flex items-center gap-1 whitespace-nowrap">
      <span>{props.label}</span>
      <span className={cn("font-medium tabular-nums", props.valueClassName ?? "text-foreground")}>
        {props.value}
      </span>
    </span>
  );
}

const IDLE_HOST_RESOURCES_ATOM = Atom.make(
  AsyncResult.initial<HostResourcesSnapshot, never>(),
).pipe(Atom.withLabel("custom:status-bar:host-resources:idle"));

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

const isWaiting = (thread: EnvironmentThreadShell) =>
  thread.hasPendingApprovals || thread.hasPendingUserInput || thread.pendingSubagentRequest != null;

/** The bottom bar: machine and work on the left, limits, load and agents on the right. */
export function StatusBar() {
  const gt = useGT();
  const navigate = useNavigate();
  const routeTarget = useShownThreadRouteTarget().shownTarget;
  const primaryId = usePrimaryEnvironmentId();
  const machineId: EnvironmentId | null =
    routeTarget?.kind === "server" ? routeTarget.threadRef.environmentId : primaryId;
  const machine = useEnvironment(machineId);
  const connected = machine?.connection.phase === "connected";
  const threads = useQuietThreadShells().filter((thread) => thread.archivedAt === null);
  const working = threads.filter((thread) => isThreadWorking(thread));
  const waiting = threads.filter(isWaiting);
  const workingHere = working.filter((thread) => thread.environmentId === machineId).length;
  const agents = threads.reduce(
    (sum, thread) =>
      sum + (thread.runningSubagentCount ?? 0) + thread.pendingBackgroundTasks.length,
    0,
  );
  const newThread = useHandleNewThread();
  const startThread = () => {
    void startNewThreadFromContext({
      activeDraftThread: newThread.activeDraftThread,
      activeThread: newThread.activeThread ?? undefined,
      defaultProjectRef: newThread.defaultProjectRef,
      handleNewThread: newThread.handleNewThread,
    }).then((started) => {
      if (!started) openCommandPalette({ open: "new-thread-in" });
    });
  };
  const openThread = (thread: EnvironmentThreadShell) =>
    void navigate({
      to: "/$environmentId/$threadId",
      params: { environmentId: thread.environmentId, threadId: thread.id },
    });

  return (
    <footer
      data-custom-status-bar=""
      className="hidden h-6 shrink-0 items-center gap-3 border-border/60 border-t bg-background px-3 text-2xs text-muted-foreground md:flex"
    >
      <span className="flex min-w-0 items-center gap-1.5">
        <LaptopIcon aria-hidden className="size-3 shrink-0" />
        <span className="truncate">{machine?.label ?? gt`No machine`}</span>
        <span
          aria-label={connected ? gt`Connected` : gt`Not connected`}
          className={cn("size-1.5 shrink-0 rounded-full", connected ? "bg-success" : "bg-warning")}
        />
      </span>
      <span className="flex items-center gap-1 whitespace-nowrap">
        <CircleDashedIcon aria-hidden className="size-3" />
        {gt({
          context: "status bar, threads at work on this machine",
        })`${{ count: workingHere }} working`}
      </span>
      <SharedTooltipTrigger
        label={gt`Start a thread`}
        render={
          <button
            type="button"
            // Not "New thread": that name belongs to the sidebar header button.
            aria-label={gt`Start a thread`}
            onClick={startThread}
            className="flex size-4 cursor-pointer items-center justify-center rounded hover:bg-accent hover:text-foreground"
          >
            <PlusIcon aria-hidden className="size-3" />
          </button>
        }
      />
      <span className="flex-1" />
      <span ref={setStatusBarThreadSlot} className="flex items-center gap-3" />
      {machineId !== null && connected ? <MachineLoad environmentId={machineId} /> : null}
      <Popover>
        <PopoverTrigger
          render={
            <button
              type="button"
              aria-label={gt`Running and waiting threads`}
              className="flex cursor-pointer items-center gap-1 whitespace-nowrap hover:text-foreground"
            />
          }
        >
          <BotIcon aria-hidden className="size-3" />
          {gt({ context: "status bar, agents indicator" })`Agents`}
          {agents > 0 ? (
            <span className="font-medium text-foreground tabular-nums">{agents}</span>
          ) : null}
        </PopoverTrigger>
        <PopoverPopup side="top" align="end" className="w-72">
          <ThreadList
            title={gt`Running`}
            threads={working}
            empty={gt`Nothing running`}
            onOpen={openThread}
          />
          <ThreadList
            title={gt`Waiting for you`}
            threads={waiting}
            empty={gt`Nothing waiting`}
            onOpen={openThread}
          />
        </PopoverPopup>
      </Popover>
      <span className="flex items-center gap-1.5 whitespace-nowrap">
        <span>
          <span className="font-medium text-foreground tabular-nums">{working.length}</span>{" "}
          {gt({ context: "status bar, count of running threads" })`running`}
        </span>
        <span className={waiting.length > 0 ? "text-warning-foreground" : undefined}>
          <span className="font-medium tabular-nums">{waiting.length}</span>{" "}
          {gt({ context: "status bar, count of threads waiting for the user" })`waiting`}
        </span>
      </span>
    </footer>
  );
}

function ThreadList(props: {
  readonly title: string;
  readonly threads: ReadonlyArray<EnvironmentThreadShell>;
  readonly empty: string;
  readonly onOpen: (thread: EnvironmentThreadShell) => void;
}) {
  return (
    <div className="flex flex-col gap-0.5 py-1 text-xs">
      <div className="px-1 font-medium text-muted-foreground">{props.title}</div>
      {props.threads.length === 0 ? (
        <div className="px-1 text-muted-foreground/70">{props.empty}</div>
      ) : (
        props.threads.slice(0, 12).map((thread) => (
          <button
            key={`${thread.environmentId}:${thread.id}`}
            type="button"
            onClick={() => props.onOpen(thread)}
            className="cursor-pointer truncate rounded px-1 py-0.5 text-start text-foreground hover:bg-accent"
          >
            {thread.title}
          </button>
        ))
      )}
    </div>
  );
}

function MachineLoad({ environmentId }: { readonly environmentId: EnvironmentId }) {
  const gt = useGT();
  const visible = useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState !== "hidden",
    () => true,
  );
  const result = useAtomValue(
    visible
      ? serverEnvironment.liveHostResources({ environmentId, input: {} })
      : IDLE_HOST_RESOURCES_ATOM,
  );
  const pressure = useAtomValue(environmentHostPressureAtom, (pressures) =>
    pressures.get(environmentId),
  );
  if (result._tag !== "Success") return null;
  const snapshot = result.value;
  const memory =
    snapshot.totalMemoryBytes > 0
      ? percentOf(
          (snapshot.totalMemoryBytes - snapshot.availableMemoryBytes) / snapshot.totalMemoryBytes,
        )
      : null;
  const disk = summarizeHostStorage(snapshot)?.primary.usedPercent ?? null;
  const tone = (level: string | undefined): Tone =>
    level === "severe" ? "error" : level === "elevated" ? "warning" : null;
  return (
    <span className="flex items-center gap-2">
      <CpuIcon aria-hidden className="size-3" />
      {snapshot.cpuUtilization === null ? null : (
        <StatusItem
          label={gt({ context: "status bar, processor load" })`CPU`}
          value={`${percentOf(snapshot.cpuUtilization)}%`}
          valueClassName={statusToneClass(tone(pressure?.cpu))}
        />
      )}
      {memory === null ? null : (
        <StatusItem
          label={gt({ context: "status bar, memory in use" })`Memory`}
          value={`${memory}%`}
          valueClassName={statusToneClass(tone(pressure?.memory))}
        />
      )}
      {disk === null ? null : (
        <StatusItem
          label={gt({ context: "status bar, disk space used" })`Disk`}
          value={`${disk}%`}
          valueClassName={statusToneClass(tone(pressure?.disk))}
        />
      )}
    </span>
  );
}
