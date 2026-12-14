import type { ProgressBoardSettings } from "@t3tools/contracts";
import * as Schema from "effect/Schema";

import { useLocalStorage } from "~/hooks/useLocalStorage";
import { usePrimarySettings, useUpdatePrimarySettings } from "~/hooks/useSettings";
import { pickSharedProgressBoard } from "~/lib/progressBoard";
import {
  useConnectedEnvironmentIds,
  useEnvironments,
  usePrimaryEnvironmentId,
} from "~/state/environments";

/** A borrowed board is not this machine's setting, so hiding it is remembered on this device. */
const SHARED_HIDDEN_KEY = "t3code:sidebar:progress-shared-hidden";

/**
 * The board this client shows: the one set on its own server, else one set on another machine.
 * `sharedFrom` names that machine, and is null for a board of this one.
 */
export function useProgressBoard() {
  const own = usePrimarySettings((settings) => settings.progressBoard);
  const updateSettings = useUpdatePrimarySettings();
  const primaryId = usePrimaryEnvironmentId();
  const connectedIds = useConnectedEnvironmentIds();
  const { environments } = useEnvironments();
  const [sharedHidden, setSharedHidden] = useLocalStorage(SHARED_HIDDEN_KEY, false, Schema.Boolean);
  const shared =
    own === null
      ? pickSharedProgressBoard(
          environments
            .filter((environment) => environment.environmentId !== primaryId)
            .map((environment) => ({
              environmentId: environment.environmentId,
              // Older servers send no board at all.
              board: environment.serverConfig?.settings.progressBoard ?? null,
            })),
          connectedIds,
        )
      : null;
  const board: ProgressBoardSettings | null = own ?? shared?.board ?? null;
  const sharedFrom = shared
    ? (environments.find((environment) => environment.environmentId === shared.from)?.label ??
      shared.from)
    : null;
  const setHidden = (hidden: boolean) => {
    if (shared) return setSharedHidden(hidden);
    if (!own) return;
    const { hidden: _hidden, ...shown } = own;
    updateSettings({ progressBoard: hidden ? { ...shown, hidden: true } : shown });
  };
  return {
    board,
    sharedFrom,
    hidden: shared ? sharedHidden : own?.hidden === true,
    setHidden,
  };
}
