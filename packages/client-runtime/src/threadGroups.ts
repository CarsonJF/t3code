import type {
  EnvironmentId,
  ProjectColor,
  ProjectIconColor,
  ProjectId,
  SettingsThreadGroup,
  ThreadGroupOp,
  ThreadGroupsState,
  ThreadId,
} from "@t3tools/contracts";

/** Each environment stores the groups its own threads use; clients show their union by id. */
export type ThreadGroupsByEnvironment = ReadonlyMap<EnvironmentId, ThreadGroupsState>;

interface GroupableThread {
  readonly environmentId: EnvironmentId;
  readonly id: ThreadId;
  readonly projectId: ProjectId;
  readonly createdAt: string;
}

function existingGroupId(state: ThreadGroupsState, groupId: string | null | undefined) {
  return groupId != null && state.groups.some((group) => group.id === groupId) ? groupId : null;
}

export function mergeThreadGroups(byEnvironment: ThreadGroupsByEnvironment): SettingsThreadGroup[] {
  const groups = new Map<string, SettingsThreadGroup>();
  for (const state of byEnvironment.values()) {
    for (const group of state.groups) if (!groups.has(group.id)) groups.set(group.id, group);
  }
  return [...groups.values()];
}

export function environmentsWithThreadGroup(
  byEnvironment: ThreadGroupsByEnvironment,
  groupId: string,
): EnvironmentId[] {
  return [...byEnvironment]
    .filter(([, state]) => state.groups.some((group) => group.id === groupId))
    .map(([environmentId]) => environmentId);
}

/** Projects whose new threads go to `groupId`, counted in each environment that holds it. */
export function threadGroupProjectCount(
  byEnvironment: ThreadGroupsByEnvironment,
  groupId: string,
): number {
  let count = 0;
  for (const state of byEnvironment.values()) {
    for (const projectId of Object.keys(state.projectDefaults)) {
      if (projectDefaultGroupId(state, projectId as ProjectId) === groupId) count++;
    }
  }
  return count;
}

export function projectDefaultGroupId(
  state: ThreadGroupsState,
  projectId: ProjectId,
): string | null {
  return existingGroupId(state, state.projectDefaults[projectId]?.at(-1)?.groupId);
}

export function resolveThreadGroupId(
  state: ThreadGroupsState,
  thread: Pick<GroupableThread, "id" | "projectId" | "createdAt">,
): string | null {
  if (Object.hasOwn(state.threadOverrides, thread.id)) {
    return existingGroupId(state, state.threadOverrides[thread.id]);
  }
  const createdAtMs = Date.parse(thread.createdAt);
  const entry = state.projectDefaults[thread.projectId]?.findLast(
    (candidate) => Date.parse(candidate.since) <= createdAtMs,
  );
  return existingGroupId(state, entry?.groupId);
}

export function splitThreadsByGroup<T extends GroupableThread>(
  threads: readonly T[],
  byEnvironment: ThreadGroupsByEnvironment,
  groups: ReadonlyArray<SettingsThreadGroup> = mergeThreadGroups(byEnvironment),
) {
  const byGroupId = new Map(groups.map((group) => [group.id, [] as T[]]));
  const ungrouped: T[] = [];
  for (const thread of threads) {
    const state = byEnvironment.get(thread.environmentId);
    const groupId = state ? resolveThreadGroupId(state, thread) : null;
    const target = groupId === null ? undefined : byGroupId.get(groupId);
    (target ?? ungrouped).push(thread);
  }
  return {
    ungrouped,
    groups: groups.map((group) => ({ group, threads: byGroupId.get(group.id)! })),
  };
}

export interface ProjectPickerSection<T> {
  readonly key: string;
  readonly label: string;
  readonly projects: readonly T[];
}

/**
 * Most recent first, then pinned projects, then each group in sidebar order, then the rest.
 * The most recent project also keeps its own place below; pinned projects appear only once.
 */
export function buildProjectPickerSections<T>(input: {
  readonly projects: readonly T[];
  readonly mostRecent: T | null;
  readonly isPinned: (project: T) => boolean;
  readonly projectRefs: (
    project: T,
  ) => ReadonlyArray<{ readonly environmentId: EnvironmentId; readonly projectId: ProjectId }>;
  readonly byEnvironment: ThreadGroupsByEnvironment;
  readonly groups?: ReadonlyArray<SettingsThreadGroup>;
}): ProjectPickerSection<T>[] {
  const groups = input.groups ?? mergeThreadGroups(input.byEnvironment);
  const pinned: T[] = [];
  const byGroupId = new Map(groups.map((group) => [group.id, [] as T[]]));
  const ungrouped: T[] = [];
  for (const project of input.projects) {
    if (input.isPinned(project)) {
      pinned.push(project);
      continue;
    }
    let groupId: string | null = null;
    for (const ref of input.projectRefs(project)) {
      const state = input.byEnvironment.get(ref.environmentId);
      groupId = state ? projectDefaultGroupId(state, ref.projectId) : null;
      if (groupId !== null) break;
    }
    ((groupId === null ? undefined : byGroupId.get(groupId)) ?? ungrouped).push(project);
  }
  const groupSections = groups.flatMap((group) => {
    const projects = byGroupId.get(group.id)!;
    return projects.length === 0 ? [] : [{ key: `group:${group.id}`, label: group.name, projects }];
  });
  const sections: ProjectPickerSection<T>[] = [];
  if (input.mostRecent !== null) {
    sections.push({ key: "recent", label: "Most recent", projects: [input.mostRecent] });
  }
  if (pinned.length > 0) sections.push({ key: "pinned", label: "Pinned", projects: pinned });
  sections.push(...groupSections);
  if (ungrouped.length > 0) {
    sections.push({
      key: "other",
      label: groupSections.length > 0 || pinned.length > 0 ? "Other projects" : "Projects",
      projects: ungrouped,
    });
  }
  return sections;
}

/** Prefixes `createGroup` when `group` is new to the environment, so the ops apply atomically. */
export function withThreadGroup(
  state: ThreadGroupsState | undefined,
  group: SettingsThreadGroup | null,
  op: ThreadGroupOp,
): ThreadGroupOp[] {
  return group === null || state?.groups.some((existing) => existing.id === group.id)
    ? [op]
    : [{ type: "createGroup", group }, op];
}

/** Ids after dragging `groupId` onto the `edge` of `targetId`; unchanged when either is unknown. */
export function moveThreadGroup(
  groupIds: ReadonlyArray<string>,
  groupId: string,
  targetId: string,
  edge: "before" | "after",
): string[] {
  if (groupId === targetId || !groupIds.includes(groupId) || !groupIds.includes(targetId)) {
    return [...groupIds];
  }
  const rest = groupIds.filter((id) => id !== groupId);
  rest.splice(rest.indexOf(targetId) + (edge === "after" ? 1 : 0), 0, groupId);
  return rest;
}

/** Tailwind's 500 shades, for gradients and native menus that cannot take class names. */
export const THREAD_GROUP_COLOR_HEX: Record<ProjectIconColor, string> = {
  gray: "#6b7280",
  red: "#ef4444",
  orange: "#f97316",
  amber: "#f59e0b",
  yellow: "#eab308",
  lime: "#84cc16",
  green: "#22c55e",
  emerald: "#10b981",
  teal: "#14b8a6",
  cyan: "#06b6d4",
  sky: "#0ea5e9",
  blue: "#3b82f6",
  indigo: "#6366f1",
  violet: "#8b5cf6",
  purple: "#a855f7",
  fuchsia: "#d946ef",
  pink: "#ec4899",
  rose: "#f43f5e",
};

const GRADIENT_WASH_ALPHA = 0.18;

export const isNamedProjectColor = (color: ProjectColor): color is ProjectIconColor =>
  color in THREAD_GROUP_COLOR_HEX;

/** The color as `#rrggbb` plus its opacity, for anything that cannot take class names. */
export function projectColorStop(color: ProjectColor): {
  readonly hex: string;
  readonly alpha: number;
} {
  if (isNamedProjectColor(color)) {
    return { hex: THREAD_GROUP_COLOR_HEX[color], alpha: 1 };
  }
  return {
    hex: color.slice(0, 7),
    alpha: color.length === 9 ? parseInt(color.slice(7), 16) / 255 : 1,
  };
}

/** One end of a group header's gradient: the color's own opacity, softened into a wash. */
export function gradientWashStop(color: ProjectColor) {
  const { hex, alpha } = projectColorStop(color);
  return { hex, alpha: alpha * GRADIENT_WASH_ALPHA };
}

/** The color as one CSS-ready hex, where a named color is its palette shade. */
export function projectColorHex(color: ProjectColor): string {
  return isNamedProjectColor(color) ? THREAD_GROUP_COLOR_HEX[color] : color;
}
