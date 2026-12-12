import type { MenuAction } from "@react-native-menu/menu";
import {
  isNamedProjectColor,
  gradientWashStop,
  projectColorHex,
  THREAD_GROUP_COLOR_HEX,
} from "@t3tools/client-runtime/thread-groups";
import {
  ProjectIconColor,
  ProjectMonogramText,
  type ProjectIconOverride,
  type SettingsThreadGroup,
  type ThreadGroupGradient,
} from "@t3tools/contracts";
import * as ThreadUndo from "@t3tools/client-runtime/state/thread-undo";
import * as Schema from "effect/Schema";
import { Image } from "expo-image";
import { memo, useId } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { SymbolView } from "../../components/ui/AppSymbol";
import { AppText as Text } from "../../components/ui/AppText";
import * as Dialog from "../../components/ui/Dialog";
import { Menu } from "../../components/ui/Menu";
import { cn } from "../../lib/cn";
import {
  countGlyphs,
  customProjectColorValues,
  projectAutoMonogram,
  projectIconColorClassNames,
  resolveProjectIconSymbol,
} from "../../lib/projectIcon";
import { appAtomRegistry } from "../../state/atom-registry";
import { environmentPresentations } from "../../state/presentation";
import {
  canEditThreadGroup,
  normalizeThreadGroupName,
  readThreadGroupsView,
  threadGroupActions,
  useCollapsedThreadGroups,
  useThreadGroupsView,
} from "../../state/thread-groups";
import { showThreadUndoNotice } from "../home/thread-undo-notice";
import { threadGroupDeletePrompt } from "./thread-group-delete";
import type {
  ThreadListV2ThreadGroupListItem,
  ThreadGroupHeaderStatus,
} from "./thread-group-header-item";
import {
  DONE_STATUS_PRESENTATION,
  THREAD_STATUS_PRESENTATION,
  type ThreadStatusPresentation,
} from "./thread-status-presentation";

/** Native menus take color values, not class names. */
const THREAD_GROUP_SWATCH_HEX = THREAD_GROUP_COLOR_HEX;

function GradientBackground(props: { readonly gradient: ThreadGroupGradient }) {
  const id = useId();
  const from = gradientWashStop(props.gradient.from);
  const to = gradientWashStop(props.gradient.to);
  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <LinearGradient id={id} x1="0%" x2="100%" y1="0%" y2="0%">
          <Stop offset="0" stopColor={from.hex} stopOpacity={from.alpha} />
          <Stop offset="1" stopColor={to.hex} stopOpacity={to.alpha} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

const DOT_CLASS_NAMES: Record<ProjectIconColor, string> = {
  gray: "bg-gray-500",
  red: "bg-red-500",
  orange: "bg-orange-500",
  amber: "bg-amber-500",
  yellow: "bg-yellow-500",
  lime: "bg-lime-500",
  green: "bg-green-500",
  emerald: "bg-emerald-500",
  teal: "bg-teal-500",
  cyan: "bg-cyan-500",
  sky: "bg-sky-500",
  blue: "bg-blue-500",
  indigo: "bg-indigo-500",
  violet: "bg-violet-500",
  purple: "bg-purple-500",
  fuchsia: "bg-fuchsia-500",
  pink: "bg-pink-500",
  rose: "bg-rose-500",
};

const isMonogramText = Schema.is(ProjectMonogramText);

// Desktop's wording, with the thread rows' SF Symbols and tints.
const GROUP_STATUS: Record<
  ThreadGroupHeaderStatus,
  { readonly label: string; readonly presentation: ThreadStatusPresentation }
> = {
  approval: {
    label: "need approval",
    presentation: THREAD_STATUS_PRESENTATION.approval,
  },
  input: {
    label: "awaiting input",
    presentation: THREAD_STATUS_PRESENTATION.input,
  },
  request: {
    label: "guest requests",
    presentation: THREAD_STATUS_PRESENTATION.request,
  },
  failed: {
    label: "failed",
    presentation: THREAD_STATUS_PRESENTATION.failed,
  },
  working: {
    label: "working",
    presentation: THREAD_STATUS_PRESENTATION.working,
  },
  waiting: {
    label: "waiting",
    presentation: THREAD_STATUS_PRESENTATION.waiting,
  },
  done: {
    label: "done",
    presentation: DONE_STATUS_PRESENTATION,
  },
};

const colorTitle = (color: ProjectIconColor) => color.charAt(0).toUpperCase() + color.slice(1);

/** Emoji, image and monogram as on desktop; a desktop-only symbol becomes the group's letters. */
export function ThreadGroupIcon(props: {
  readonly group: Pick<SettingsThreadGroup, "name" | "color" | "icon">;
}) {
  const { icon, color, name } = props.group;
  if (icon?.kind === "emoji") {
    return <Text className="text-xs leading-none">{icon.emoji}</Text>;
  }
  if (icon?.kind === "image") {
    return (
      <Image
        source={{ uri: icon.dataUrl }}
        cachePolicy="memory"
        style={{ width: 14, height: 14 }}
        contentFit="contain"
      />
    );
  }
  if (icon?.kind === "monogram") {
    const classNames = projectIconColorClassNames(icon.color);
    const custom = customProjectColorValues(icon.color);
    return (
      <View
        className={cn(
          "h-4 min-w-4 items-center justify-center rounded px-0.5",
          classNames.background,
        )}
        style={custom?.background}
      >
        <Text
          className={cn("font-mono text-[9px] font-t3-bold leading-none", classNames.text)}
          style={custom?.text}
        >
          {icon.text}
        </Text>
      </View>
    );
  }
  const symbol = resolveProjectIconSymbol(icon);
  if (symbol) {
    return (
      <SymbolView
        name={symbol.name}
        size={12}
        tintColorClassName={projectIconColorClassNames(symbol.color).tint}
        tintColor={customProjectColorValues(symbol.color)?.tint}
        type="monochrome"
      />
    );
  }
  if (icon?.kind === "lucide") {
    const monogram = projectAutoMonogram(name);
    if (monogram?.kind === "monogram") {
      const classNames = projectIconColorClassNames(color ?? icon.color);
      const custom = customProjectColorValues(color ?? icon.color);
      return (
        <View
          className={cn(
            "h-4 min-w-4 items-center justify-center rounded px-0.5",
            classNames.background,
          )}
          style={custom?.background}
        >
          <Text
            className={cn("font-mono text-[9px] font-t3-bold leading-none", classNames.text)}
            style={custom?.text}
          >
            {monogram.text}
          </Text>
        </View>
      );
    }
  }
  const dotColor = (icon?.kind === "lucide" ? icon.color : null) ?? color;
  if (!dotColor) return null;
  return isNamedProjectColor(dotColor) ? (
    <View className={cn("size-2 rounded-full", DOT_CLASS_NAMES[dotColor])} />
  ) : (
    <View className="size-2 rounded-full" style={{ backgroundColor: dotColor }} />
  );
}

function groupMenuActions(group: SettingsThreadGroup): MenuAction[] {
  return [
    { id: "group-rename", title: "Rename…", image: "pencil" },
    {
      id: "group-color",
      title: "Color",
      image: "paintbrush",
      subactions: [
        { id: "group-color:none", title: "None", state: group.color ? "off" : "on" },
        ...ProjectIconColor.literals.map((color): MenuAction => ({
          id: `group-color:${color}`,
          title: colorTitle(color),
          image: "circle.fill",
          imageColor: THREAD_GROUP_SWATCH_HEX[color],
          state: group.color === color ? "on" : "off",
        })),
      ],
    },
    {
      id: "group-gradient",
      title: "Gradient",
      image: "paintpalette",
      subactions: [
        { id: "group-gradient:none", title: "None", state: group.gradient ? "off" : "on" },
        ...ProjectIconColor.literals.map((color): MenuAction => ({
          id: `group-gradient:${color}`,
          title: `To ${colorTitle(color)}`,
          image: "circle.fill",
          imageColor: THREAD_GROUP_SWATCH_HEX[color],
          state: group.gradient?.to === color ? "on" : "off",
        })),
      ],
    },
    {
      id: "group-icon",
      title: "Icon",
      image: "face.smiling",
      subactions: [
        { id: "group-icon:none", title: "None", state: group.icon ? "off" : "on" },
        {
          id: "group-icon:emoji",
          title: "Emoji…",
          state: group.icon?.kind === "emoji" ? "on" : "off",
        },
        {
          id: "group-icon:monogram",
          title: "Letters…",
          state: group.icon?.kind === "monogram" ? "on" : "off",
        },
      ],
    },
    {
      id: "group-delete",
      title: "Delete group",
      image: "trash",
      attributes: { destructive: true },
    },
  ];
}

function setGroupColor(group: SettingsThreadGroup, color: ProjectIconColor | null) {
  // Like desktop, a lettered or symbol icon takes the group's color.
  const icon =
    group.icon && (group.icon.kind === "lucide" || group.icon.kind === "monogram") && color
      ? { ...group.icon, color }
      : undefined;
  threadGroupActions.update(group.id, { color, gradient: null, ...(icon ? { icon } : {}) });
}

function setGroupGradient(group: SettingsThreadGroup, to: ProjectIconColor | null) {
  if (to === null) {
    threadGroupActions.update(group.id, { gradient: null });
    return;
  }
  const from = group.color ?? (to === "blue" ? "purple" : "blue");
  threadGroupActions.update(group.id, { color: from, gradient: { from, to } });
}

function promptGroupIcon(group: SettingsThreadGroup, kind: "emoji" | "monogram") {
  const current = group.icon?.kind === kind ? group.icon : null;
  Dialog.prompt({
    title: kind === "emoji" ? "Group emoji" : "Group letters",
    message: kind === "emoji" ? "One emoji." : "Up to 3 letters or digits.",
    initialValue:
      current?.kind === "emoji" ? current.emoji : current?.kind === "monogram" ? current.text : "",
    confirmText: "Save",
    onConfirm: (value) => {
      const text = value.trim();
      let icon: ProjectIconOverride | null = null;
      if (kind === "emoji" && text.length > 0 && text.length <= 32) {
        icon = { kind: "emoji", emoji: text };
      }
      if (kind === "monogram" && isMonogramText(text) && countGlyphs(text) <= 3) {
        icon = { kind: "monogram", text, color: group.color ?? "gray" };
      }
      if (icon) threadGroupActions.update(group.id, { icon });
      else if (text.length > 0) Dialog.alert("Icon not saved", "That text cannot be a group icon.");
    },
  });
}

function handleGroupMenuAction(group: SettingsThreadGroup, threadCount: number, event: string) {
  if (event === "group-rename") {
    Dialog.prompt({
      title: "Rename group",
      initialValue: group.name,
      confirmText: "Save",
      onConfirm: (value) => {
        const name = normalizeThreadGroupName(value);
        if (name.length > 0 && name !== group.name) threadGroupActions.update(group.id, { name });
      },
    });
  }
  if (event === "group-color:none") setGroupColor(group, null);
  if (event === "group-gradient:none") setGroupGradient(group, null);
  const isColor = (value: string): value is ProjectIconColor =>
    (ProjectIconColor.literals as ReadonlyArray<string>).includes(value);
  const color = event.startsWith("group-color:") ? event.slice("group-color:".length) : null;
  if (color !== null && isColor(color)) setGroupColor(group, color);
  const gradientTo = event.startsWith("group-gradient:")
    ? event.slice("group-gradient:".length)
    : null;
  if (gradientTo !== null && isColor(gradientTo)) setGroupGradient(group, gradientTo);
  if (event === "group-icon:none") threadGroupActions.update(group.id, { icon: null });
  if (event === "group-icon:emoji") promptGroupIcon(group, "emoji");
  if (event === "group-icon:monogram") promptGroupIcon(group, "monogram");
  if (event === "group-delete") confirmDeleteThreadGroup(group, threadCount);
}

function confirmDeleteThreadGroup(group: SettingsThreadGroup, threadCount: number) {
  const presentations = appAtomRegistry.get(environmentPresentations.presentationsAtom);
  const prompt = threadGroupDeletePrompt({
    group,
    threadCount,
    byEnvironment: readThreadGroupsView().byEnvironment,
    labelOf: (environmentId) =>
      presentations.get(environmentId)?.entry.target.label ?? environmentId,
  });
  if (prompt === null) return;
  Dialog.alert(prompt.title, prompt.message, [
    { text: "Cancel", style: "cancel" },
    ...prompt.choices.map((choice) => ({
      text: choice.label,
      style: "destructive" as const,
      onPress: () => {
        const restores = threadGroupActions.delete(group.id, choice.environmentIds);
        if (restores.length === 0) return;
        showThreadUndoNotice({
          action: "DeletedGroup",
          claim: ThreadUndo.begin("delete-group", group.id),
          undo: () => threadGroupActions.restore(restores),
        });
      },
    })),
  ]);
}

export const ThreadGroupHeader = memo(function ThreadGroupHeader(props: {
  readonly item: ThreadListV2ThreadGroupListItem;
  readonly pane?: "screen" | "sidebar";
}) {
  const { group, count, expanded, statuses } = props.item;
  const view = useThreadGroupsView();
  const { toggle } = useCollapsedThreadGroups();
  const sidebarPane = props.pane === "sidebar";
  const textStyle = group.textColor ? { color: projectColorHex(group.textColor) } : undefined;
  const statusDescription = statuses
    .map(({ status, count: statusCount }) => `${statusCount} ${GROUP_STATUS[status].label}`)
    .join(", ");
  const header = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[
        `${group.name} group`,
        count === 1 ? "1 thread" : `${count} threads`,
        statusDescription,
      ]
        .filter((part) => part.length > 0)
        .join(", ")}
      accessibilityHint={expanded ? "Collapses this group" : "Expands this group"}
      accessibilityState={{ expanded }}
      className={cn(
        "mb-1 mt-2 flex-row items-center gap-2 overflow-hidden rounded-lg px-2 py-1.5",
        sidebarPane ? "mx-1" : "mx-3",
        group.gradient ? null : sidebarPane ? "bg-drawer-border/40" : "bg-subtle",
      )}
      onPress={() => toggle(group.id)}
      style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
    >
      {group.gradient ? <GradientBackground gradient={group.gradient} /> : null}
      <ThreadGroupIcon group={group} />
      <Text
        numberOfLines={1}
        style={textStyle}
        className={cn(
          "min-w-0 shrink text-xs font-t3-medium",
          textStyle
            ? null
            : sidebarPane
              ? "text-drawer-foreground-muted"
              : "text-foreground-secondary",
        )}
      >
        {group.name}
      </Text>
      <View className="flex-1" />
      {expanded ? null : (
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className="shrink-0 flex-row items-center gap-1"
        >
          {statuses.map(({ status, count: statusCount }) => {
            const { presentation } = GROUP_STATUS[status];
            return (
              <View key={status} className="flex-row items-center gap-0.5">
                <SymbolView
                  name={presentation.icon}
                  size={11}
                  tintColorClassName={presentation.iconTintClassName}
                  type="monochrome"
                  weight="semibold"
                />
                {statusCount > 1 ? (
                  <Text
                    className={cn("text-[10px] font-t3-bold tabular-nums", presentation.className)}
                  >
                    {String(statusCount)}
                  </Text>
                ) : null}
              </View>
            );
          })}
        </View>
      )}
      {expanded ? null : (
        <Text
          style={textStyle}
          className={cn(
            "text-xs tabular-nums",
            textStyle
              ? null
              : sidebarPane
                ? "text-drawer-foreground-muted"
                : "text-foreground-tertiary",
          )}
        >
          {String(count)}
        </Text>
      )}
      <SymbolView
        name="chevron.down"
        size={10}
        tintColorClassName={
          sidebarPane ? "accent-drawer-foreground-muted" : "accent-foreground-muted"
        }
        type="monochrome"
        style={{ transform: [{ rotate: expanded ? "180deg" : "0deg" }] }}
      />
    </Pressable>
  );
  if (!canEditThreadGroup(view, group.id)) return header;
  return (
    <Menu
      actions={groupMenuActions(group)}
      onPressAction={({ nativeEvent }) => handleGroupMenuAction(group, count, nativeEvent.event)}
      shouldOpenOnLongPress
    >
      {header}
    </Menu>
  );
});
