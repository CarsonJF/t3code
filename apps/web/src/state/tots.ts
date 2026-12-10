import { useAtomValue } from "@effect/atom-react";
import { scopeThreadRef } from "@t3tools/client-runtime/environment";
import {
  homeTotHostSyncTargets,
  newestHomeTotHost,
  selectGroupChats,
  selectTots,
  totHostOrder,
  withoutTotProjects,
  type EnvironmentGroupChat,
  type EnvironmentTot,
  type HomeHostCandidate,
} from "@t3tools/client-runtime/tots";
import {
  HOME_TOT_ID,
  type EnvironmentId,
  type HomeTotHost,
  type ScopedThreadRef,
  type ServerSettings,
} from "@t3tools/contracts";
import * as Option from "effect/Option";
import { Atom } from "effect/reactivity";

import { appAtomRegistry } from "../rpc/atomRegistry";
import { useProjects } from "./entities";
import { environmentPresentations, environmentSummaries } from "./presentation";
import { serverEnvironment } from "./server";

/** Every Tot on every known environment, Home first; kept through a reconnect like its threads. */
const totsAtom = Atom.make((get): ReadonlyArray<EnvironmentTot> => {
  const settingsByEnvironment = new Map<EnvironmentId, ServerSettings>();
  for (const environmentId of get(environmentSummaries.environmentIdsAtom)) {
    const settings = get(serverEnvironment.settingsValueAtom(environmentId));
    if (settings !== null) settingsByEnvironment.set(environmentId, settings);
  }
  return selectTots(settingsByEnvironment);
}).pipe(Atom.withLabel("web-tots"));

const groupChatsAtom = Atom.make((get): ReadonlyArray<EnvironmentGroupChat> => {
  const settingsByEnvironment = new Map<EnvironmentId, ServerSettings>();
  for (const environmentId of get(environmentSummaries.environmentIdsAtom)) {
    const settings = get(serverEnvironment.settingsValueAtom(environmentId));
    if (settings !== null) settingsByEnvironment.set(environmentId, settings);
  }
  return selectGroupChats(settingsByEnvironment);
}).pipe(Atom.withLabel("web-group-chats"));

export function useGroupChats(): ReadonlyArray<EnvironmentGroupChat> {
  return useAtomValue(groupChatsAtom);
}

export function useTots(): ReadonlyArray<EnvironmentTot> {
  return useAtomValue(totsAtom);
}

export interface TotHost {
  readonly environmentId: EnvironmentId;
  readonly label: string;
}

/** Connected machines a Tot can live on, the one already hosting Tots first. */
export function useTotHosts(): ReadonlyArray<TotHost> {
  const connected = useAtomValue(environmentSummaries.connectedEnvironmentIdsAtom);
  const presentations = useAtomValue(environmentPresentations.presentationsAtom);
  return totHostOrder(connected, useTots()).map((environmentId) => ({
    environmentId,
    label: presentations.get(environmentId)?.entry.target.label ?? "This machine",
  }));
}

/** Projects offered for new work: everything but the Tots' own projects. */
export function usePickableProjects() {
  return withoutTotProjects(useProjects(), useTots(), useGroupChats());
}

/** Home's current thread, for the shortcut and palette; null while Home is off. */
export function readHomeTotThread(): ScopedThreadRef | null {
  const home = appAtomRegistry
    .get(totsAtom)
    .find((entry) => entry.tot.id === HOME_TOT_ID && entry.tot.threadId !== null);
  return home?.tot.threadId == null ? null : scopeThreadRef(home.environmentId, home.tot.threadId);
}

/** The machine the user keeps Home on: the newest choice any connected machine holds. */
const homeTotHostAtom = Atom.make((get): HomeTotHost | null =>
  newestHomeTotHost(
    get(environmentSummaries.environmentIdsAtom).map(
      (environmentId) => get(serverEnvironment.settingsValueAtom(environmentId))?.homeTotHost,
    ),
  ),
).pipe(Atom.withLabel("web-home-tot-host"));

export function useHomeTotHost(): HomeTotHost | null {
  return useAtomValue(homeTotHostAtom);
}

/** Every known machine as a place for Home, offline ones included so the choice is clear. */
const homeHostCandidatesAtom = Atom.make((get): ReadonlyArray<HomeHostCandidate> => {
  const machines = get(environmentSummaries.machineByIdAtom);
  const next = get(environmentSummaries.environmentsAtom).map((environment) => {
    const settings = get(serverEnvironment.settingsValueAtom(environment.environmentId));
    const home = settings?.tots.find((tot) => tot.id === HOME_TOT_ID);
    return {
      environmentId: environment.environmentId,
      label: environment.environmentLabel,
      online: environment.connectionState === "connected",
      alwaysOn: get(serverEnvironment.configValueAtom(environment.environmentId))?.environment
        .alwaysOn,
      machine: machines.get(environment.environmentId) ?? "server",
      homeOn: home !== undefined && home.threadId !== null,
    };
  });
  const previous = Option.getOrNull(get.self<ReadonlyArray<HomeHostCandidate>>());
  return previous !== null && JSON.stringify(previous) === JSON.stringify(next) ? previous : next;
}).pipe(Atom.withLabel("web-home-host-candidates"));

export function useHomeHostCandidates(): ReadonlyArray<HomeHostCandidate> {
  return useAtomValue(homeHostCandidatesAtom);
}

/** Whether the Tots setup guide is done; null until a machine's settings have loaded. */
const totsGuideCompletedAtom = Atom.make((get): boolean | null => {
  let loaded = false;
  for (const environmentId of get(environmentSummaries.connectedEnvironmentIdsAtom)) {
    const settings = get(serverEnvironment.settingsValueAtom(environmentId));
    if (settings === null) continue;
    if (settings.totsGuideCompleted) return true;
    loaded = true;
  }
  return loaded ? false : null;
}).pipe(Atom.withLabel("web-tots-guide-completed"));

export function useTotsGuideCompleted(): boolean | null {
  return useAtomValue(totsGuideCompletedAtom);
}

/** Connected machines that hold an older Home host choice, one id per line so it compares by value. */
const homeTotHostSyncAtom = Atom.make((get): string => {
  const choices = new Map<EnvironmentId, Pick<ServerSettings, "homeTotHost">>();
  for (const environmentId of get(environmentSummaries.connectedEnvironmentIdsAtom)) {
    const settings = get(serverEnvironment.settingsValueAtom(environmentId));
    if (settings !== null) choices.set(environmentId, settings);
  }
  return homeTotHostSyncTargets(get(homeTotHostAtom), choices).join("\n");
}).pipe(Atom.withLabel("web-home-tot-host-sync"));

export function useHomeTotHostSyncTargets(): string {
  return useAtomValue(homeTotHostSyncAtom);
}
