import { scopedThreadKey, scopeThreadRef } from "@t3tools/client-runtime/environment";
import type { EnvironmentThreadShell } from "@t3tools/client-runtime/state/models";
import { settlePromise } from "@t3tools/client-runtime/state/runtime";
import {
  environmentsWithThreadGroup,
  projectColorHex,
  threadGroupProjectCount,
} from "@t3tools/client-runtime/thread-groups";
import {
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  CircleDotDashedIcon,
  MessageCircleQuestionIcon,
  ShieldQuestionIcon,
  UserRoundIcon,
} from "lucide-react";
import { useState, type DragEvent, type MouseEvent } from "react";

import { readLocalApi } from "../../localApi";
import { readPrimaryEnvironmentId, readEnvironment } from "../../state/environments";
import {
  readThreadGroupsView,
  threadGroupActions,
  type SettingsThreadGroup,
} from "../../threadGroupsStore";
import { requestThreadGroupDelete } from "../ThreadGroupDeleteDialog";
import { toastManager } from "../ui/toast";
import { cn } from "../../lib/utils";
import { projectIconColorStyle } from "../../projectIconColors";
import { useUiStateStore } from "../../uiStateStore";
import {
  resolveCollapsedGroupStatuses,
  resolveThreadLastVisitedAt,
  type CollapsedGroupStatus,
} from "../Sidebar.logic";
import {
  ThreadGroupIcon,
  threadGroupColorClassName,
  threadGroupGradientStyle,
} from "../ThreadGroupIcon";
import { requestThreadGroupDetails } from "../ThreadGroupNameDialog";
import { CollapsibleSectionHeader } from "../ui/collapsible-section-header";
import { Tooltip, TooltipPopup, TooltipTrigger } from "../ui/tooltip";

const DRAG_TYPE = "application/x-t3-thread-group";

// Same icons and colors as the thread rows' top status.
const GROUP_STATUS: Record<
  CollapsedGroupStatus,
  { Icon: typeof CircleDashedIcon; label: string; className: string }
> = {
  approval: {
    Icon: ShieldQuestionIcon,
    label: "need approval",
    className: "text-warning-foreground",
  },
  input: {
    Icon: MessageCircleQuestionIcon,
    label: "awaiting input",
    className: "text-indigo-600 dark:text-indigo-300",
  },
  request: { Icon: UserRoundIcon, label: "guest requests", className: "text-guest-foreground" },
  failed: { Icon: CircleAlertIcon, label: "failed", className: "text-error-foreground" },
  working: { Icon: CircleDashedIcon, label: "working", className: "text-info-foreground" },
  waiting: {
    Icon: CircleDotDashedIcon,
    label: "waiting",
    className: "text-muted-foreground",
  },
  done: { Icon: CircleCheckIcon, label: "done", className: "text-success-foreground" },
};

async function openThreadGroupMenu(
  group: SettingsThreadGroup,
  visibleGroupIds: ReadonlyArray<string>,
  threadCount: number,
  position: { x: number; y: number },
) {
  const api = readLocalApi();
  if (!api) return;
  const index = visibleGroupIds.indexOf(group.id);
  const previousId = visibleGroupIds[index - 1];
  const nextId = visibleGroupIds[index + 1];
  const clicked = await settlePromise(() =>
    api.contextMenu.show(
      [
        { id: "edit" as const, label: "Edit group", icon: "pencil" },
        ...(previousId === undefined
          ? []
          : [{ id: "move-up" as const, label: "Move up", icon: "arrow.up" }]),
        ...(nextId === undefined
          ? []
          : [{ id: "move-down" as const, label: "Move down", icon: "arrow.down" }]),
        { id: "delete" as const, label: "Delete group", icon: "trash", destructive: true },
      ],
      position,
    ),
  );
  if (clicked._tag === "Failure") return;
  if (clicked.value === "edit") {
    const details = await requestThreadGroupDetails({
      title: "Edit group",
      submitLabel: "Save",
      initial: {
        name: group.name,
        color: group.color ?? null,
        gradient: group.gradient ?? null,
        textColor: group.textColor ?? null,
        icon: group.icon ?? null,
      },
    });
    if (details !== null) threadGroupActions.update(group.id, details);
  } else if (clicked.value === "move-up" && previousId !== undefined) {
    threadGroupActions.move(group.id, previousId, "before");
  } else if (clicked.value === "move-down" && nextId !== undefined) {
    threadGroupActions.move(group.id, nextId, "after");
  } else if (clicked.value === "delete") {
    await confirmAndDeleteThreadGroup(group, threadCount);
  }
}

/** Asks which machines to delete the group from, then offers to undo it. */
export async function confirmAndDeleteThreadGroup(group: SettingsThreadGroup, threadCount: number) {
  const { byEnvironment } = readThreadGroupsView();
  const primaryEnvironmentId = readPrimaryEnvironmentId();
  const holders = environmentsWithThreadGroup(byEnvironment, group.id).toSorted(
    (left, right) => Number(right === primaryEnvironmentId) - Number(left === primaryEnvironmentId),
  );
  if (holders.length === 0) return;
  const environmentIds = await requestThreadGroupDelete({
    groupName: group.name,
    projectCount: threadGroupProjectCount(byEnvironment, group.id),
    threadCount,
    machines: holders.map((environmentId) => ({
      environmentId,
      label: readEnvironment(environmentId)?.label ?? environmentId,
    })),
  });
  if (environmentIds === null) return;
  const restores = threadGroupActions.delete(group.id, environmentIds);
  if (restores.length === 0) return;
  const toastId = toastManager.add({
    type: "info",
    title: `Deleted group "${group.name}"`,
    actionProps: {
      children: "Undo",
      onClick: () => {
        toastManager.close(toastId);
        threadGroupActions.restore(restores);
      },
    },
  });
}

export function SidebarThreadGroupHeader(props: {
  group: SettingsThreadGroup;
  /** The sidebar's group order, for Move up/down. */
  visibleGroupIds: ReadonlyArray<string>;
  count: number;
  expanded: boolean;
  /** The group's threads while it is collapsed, for the status icons; empty when open. */
  statusThreads: ReadonlyArray<EnvironmentThreadShell>;
}) {
  const colorClassName = threadGroupColorClassName(props.group);
  const gradientStyle = threadGroupGradientStyle(props.group);
  const textStyle = props.group.textColor
    ? { color: projectColorHex(props.group.textColor) }
    : undefined;
  const localLastVisitedAtById = useUiStateStore((state) => state.threadLastVisitedAtById);
  const statuses = resolveCollapsedGroupStatuses(
    props.statusThreads.map((thread) => ({
      ...thread,
      lastVisitedAt: resolveThreadLastVisitedAt(
        thread.lastVisitedAt,
        localLastVisitedAtById[scopedThreadKey(scopeThreadRef(thread.environmentId, thread.id))],
      ),
    })),
  );
  const [dropEdge, setDropEdge] = useState<"before" | "after" | null>(null);
  const edgeOf = (event: DragEvent<HTMLLIElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return event.clientY < rect.top + rect.height / 2 ? "before" : "after";
  };
  return (
    <li
      data-thread-selection-safe
      data-testid="sidebar-thread-group-header"
      draggable
      style={projectIconColorStyle(props.group.color)}
      data-empty={props.count === 0 ? true : undefined}
      className={cn(
        "relative isolate mx-0.5 h-8 list-none",
        // An empty group keeps a dimmed header so its menu stays reachable.
        props.count === 0 && "h-6 opacity-60",
        colorClassName,
        dropEdge === "before" &&
          "before:absolute before:inset-x-0 before:-top-px before:h-0.5 before:rounded-full before:bg-ring",
        dropEdge === "after" &&
          "after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-ring",
      )}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData(DRAG_TYPE, props.group.id);
      }}
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes(DRAG_TYPE)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        setDropEdge(edgeOf(event));
      }}
      onDragLeave={() => setDropEdge(null)}
      onDrop={(event) => {
        setDropEdge(null);
        const draggedId = event.dataTransfer.getData(DRAG_TYPE);
        if (draggedId === "") return;
        event.preventDefault();
        threadGroupActions.move(draggedId, props.group.id, edgeOf(event));
      }}
      onContextMenu={(event: MouseEvent) => {
        event.preventDefault();
        void openThreadGroupMenu(props.group, props.visibleGroupIds, props.count, {
          x: event.clientX,
          y: event.clientY,
        });
      }}
    >
      {props.group.color ? (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 -z-10 rounded-md",
            !gradientStyle && "bg-current/10",
          )}
          style={gradientStyle}
        />
      ) : null}
      <CollapsibleSectionHeader
        onClick={() => threadGroupActions.toggleCollapsed(props.group.id)}
        expanded={props.expanded}
        tone="muted"
        accessory={
          <span className="inline-flex items-center gap-1.5">
            {statuses.map(({ status, count }) => {
              const { Icon, label, className } = GROUP_STATUS[status];
              return (
                <Tooltip key={status}>
                  <TooltipTrigger
                    render={
                      <span
                        className={cn("inline-flex items-center gap-0.5 tabular-nums", className)}
                      >
                        <Icon aria-hidden className="size-3" />
                        <span className="sr-only">{`${count} ${label}`}</span>
                        {count > 1 ? <span aria-hidden>{count}</span> : null}
                      </span>
                    }
                  />
                  <TooltipPopup side="top">{`${count} ${label}`}</TooltipPopup>
                </Tooltip>
              );
            })}
            <span className="font-normal tabular-nums" style={textStyle}>
              {props.count}
            </span>
          </span>
        }
      >
        <span className={cn("flex items-center gap-1.5", colorClassName)} style={textStyle}>
          <ThreadGroupIcon group={props.group} />
          {props.group.name}
        </span>
      </CollapsibleSectionHeader>
    </li>
  );
}
