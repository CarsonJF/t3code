import type { EnvironmentGroupChat } from "@t3tools/client-runtime/tots";
import type { ScopedThreadRef } from "@t3tools/contracts";
import { memo, type MouseEvent as ReactMouseEvent } from "react";

import { useGroupChats } from "~/state/tots";
import { readLocalApi } from "../../localApi";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "../ui/sidebar";
import { GroupChatAvatar, useGroupChatMembers } from "./GroupChatAvatar";
import { useGroupChatActions } from "./useGroupChatActions";

const GroupChatRow = memo(function GroupChatRow(props: {
  readonly entry: EnvironmentGroupChat;
  readonly active: boolean;
}) {
  const { environmentId, room } = props.entry;
  const members = useGroupChatMembers(props.entry);
  const actions = useGroupChatActions(environmentId, room);
  const showMenu = async (position: { x: number; y: number }) => {
    const api = readLocalApi();
    if (!api) return;
    const clicked = await api.contextMenu
      .show(
        [
          { id: "open", label: "Open" },
          { id: "edit", label: "Edit", icon: "settings" },
          { id: "delete", label: "Delete", icon: "trash", destructive: true },
        ],
        position,
      )
      .catch(() => null);
    if (clicked === "open") actions.open();
    else if (clicked === "edit") actions.edit();
    else if (clicked === "delete") void actions.remove();
  };
  return (
    <SidebarMenuItem
      data-testid={`sidebar-group-chat-${room.id}`}
      onContextMenu={(event: ReactMouseEvent) => {
        event.preventDefault();
        void showMenu({ x: event.clientX, y: event.clientY });
      }}
    >
      <SidebarMenuButton
        aria-label={`${room.name}, group chat`}
        aria-current={props.active ? "page" : undefined}
        isActive={props.active}
        onClick={actions.open}
      >
        <GroupChatAvatar members={members} size={20} />
        <span className="min-w-0 flex-1 truncate">{room.name}</span>
        <span className="shrink-0 text-muted-foreground text-xs">{members.length}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
});

/** Group chats, under the roster; the roster's dock holds only single Tots. */
export const GroupChatsSidebarList = memo(function GroupChatsSidebarList(props: {
  readonly shownThread: ScopedThreadRef | null;
}) {
  const rooms = useGroupChats();
  if (rooms.length === 0) return null;
  const shown = props.shownThread;
  return (
    <SidebarMenu data-testid="sidebar-group-chats" className="mt-1">
      {rooms.map((entry) => (
        <GroupChatRow
          key={`${entry.environmentId}:${entry.room.id}`}
          entry={entry}
          active={
            shown !== null &&
            entry.room.threadId !== null &&
            shown.environmentId === entry.environmentId &&
            shown.threadId === entry.room.threadId
          }
        />
      ))}
    </SidebarMenu>
  );
});
