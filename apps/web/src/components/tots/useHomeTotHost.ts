import { useAtomValue } from "@effect/atom-react";
import type { EnvironmentId, HomeTotHost, ServerSettingsPatch } from "@t3tools/contracts";
import { msg, useMessages } from "gt-react";
import { useEffect } from "react";

import { environmentSummaries } from "~/state/presentation";
import { serverEnvironment } from "~/state/server";
import { useHomeTotHost, useHomeTotHostSyncTargets } from "~/state/tots";
import { useAtomCommand } from "~/state/use-atom-command";
import { toastManager } from "../ui/toast";

/** Writes Home's machine and the guide's state to every connected machine, so each one agrees. */
export function useHomeTotHostActions() {
  const m = useMessages();
  const update = useAtomCommand(serverEnvironment.updateSettings, { reportFailure: false });
  const connected = useAtomValue(environmentSummaries.connectedEnvironmentIdsAtom);
  const writeAll = async (patch: ServerSettingsPatch) => {
    const results = await Promise.all(
      connected.map((environmentId) => update({ environmentId, input: { patch } })),
    );
    return results.every((result) => result._tag === "Success");
  };
  return {
    /** Home turns off on every other machine, keeping its thread and memory there. */
    async chooseHomeHost(environmentId: EnvironmentId, label: string): Promise<boolean> {
      const host: HomeTotHost = {
        environmentId,
        label: label.trim().slice(0, 120) || environmentId,
        chosenAt: new Date().toISOString(),
      };
      const saved = await writeAll({ homeTotHost: host });
      if (!saved) {
        toastManager.add({
          type: "error",
          title: m(msg("Home's machine was not saved everywhere")),
          description: m(msg("Reconnect to the machines that missed it and choose again.")),
        });
      }
      return saved;
    },
    async completeGuide(): Promise<void> {
      await writeAll({ totsGuideCompleted: true });
    },
  };
}

/** Copies the newest Home host choice to machines that connected after it was made. */
export function useHomeTotHostSync() {
  const host = useHomeTotHost();
  const targets = useHomeTotHostSyncTargets();
  const update = useAtomCommand(serverEnvironment.updateSettings, { reportFailure: false });
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- writes the choice to servers that missed it
  useEffect(() => {
    if (host === null || targets === "") return;
    for (const environmentId of targets.split("\n") as EnvironmentId[]) {
      void update({ environmentId, input: { patch: { homeTotHost: host } } });
    }
  }, [host, targets, update]);
}
