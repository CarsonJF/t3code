import { useAtomValue } from "@effect/atom-react";
import { resolveProvidersForCwd } from "@t3tools/client-runtime/providerSkills";
import type { EnvironmentId } from "@t3tools/contracts";
import { remainingPercent } from "@t3tools/shared/usageLimits";
import { Link } from "@tanstack/react-router";
import { useGT } from "gt-react";
import { GaugeIcon } from "lucide-react";
import { use } from "react";
import { createPortal } from "react-dom";

import { HiddenThreadContext } from "../components/chat/backgroundThread";
import type { ThreadDetailsUsageInput } from "../components/chat/ThreadDetailsUsage";
import { resolveThreadDetailsLimits } from "../components/chat/ThreadDetailsUsage.logic";
import { SharedTooltipTrigger } from "../components/ui/shared-tooltip";
import { useNowMinute } from "../hooks/useNowMinute";
import { EMPTY_SERVER_PROVIDERS, serverEnvironment } from "../state/server";
import { StatusItem, statusToneClass } from "./StatusBar";
import { useStatusBarThreadSlot } from "./statusBarSlot";

/** The open thread's weekly allowance left and context used, drawn into the status bar. */
export function StatusBarThreadItems(props: {
  readonly environmentId: EnvironmentId;
  readonly cwd: string | null;
  readonly usage: ThreadDetailsUsageInput;
}) {
  const slot = useStatusBarThreadSlot();
  const hidden = use(HiddenThreadContext);
  if (slot === null || hidden) return null;
  return createPortal(<ThreadItems {...props} />, slot);
}

function ThreadItems({
  environmentId,
  cwd,
  usage,
}: {
  readonly environmentId: EnvironmentId;
  readonly cwd: string | null;
  readonly usage: ThreadDetailsUsageInput;
}) {
  const gt = useGT();
  const providers = resolveProvidersForCwd(
    useAtomValue(serverEnvironment.providersValueAtom(environmentId)) ?? EMPTY_SERVER_PROVIDERS,
    cwd,
  );
  const nowMinute = useNowMinute();
  const now = Date.parse(`${nowMinute}:00Z`);
  const weeklyLeft = weeklyRemaining(usage, providers, now);
  const contextUsed =
    usage.contextWindow?.usedPercentage == null
      ? null
      : Math.round(Math.max(0, Math.min(100, usage.contextWindow.usedPercentage)));
  return (
    <>
      {weeklyLeft === null ? null : (
        <SharedTooltipTrigger
          label={gt`Weekly allowance left for this thread's model`}
          render={
            <Link to="/usage" className="flex items-center gap-1 hover:text-foreground">
              <GaugeIcon aria-hidden className="size-3" />
              <StatusItem
                label={gt({ context: "status bar, weekly usage limit" })`Weekly`}
                value={gt`${{ percent: weeklyLeft }}% left`}
                valueClassName={statusToneClass(
                  weeklyLeft <= 10 ? "error" : weeklyLeft <= 20 ? "warning" : null,
                )}
              />
            </Link>
          }
        />
      )}
      {contextUsed === null ? null : (
        <StatusItem
          label={gt({ context: "status bar, context window" })`Context`}
          value={`${contextUsed}%`}
          valueClassName={statusToneClass(
            contextUsed >= 90 ? "error" : contextUsed >= 75 ? "warning" : null,
          )}
        />
      )}
    </>
  );
}

function weeklyRemaining(
  usage: ThreadDetailsUsageInput,
  providers: Parameters<typeof resolveThreadDetailsLimits>[2],
  now: number,
): number | null {
  const resolved = resolveThreadDetailsLimits(
    usage.providerInstanceId,
    usage.model,
    providers,
    usage.sources,
    now,
  );
  if (resolved === null) return null;
  if (resolved.kind === "pool") {
    return resolved.windows.find((window) => window.kind === "weekly")?.remainingPercent ?? null;
  }
  const driver = providers.find((entry) => entry.instanceId === usage.providerInstanceId)?.driver;
  // Claude reports per-model weekly windows too; seven_day is the general allowance.
  const weekly = resolved.limits.windows.find(
    (window) => window.kind === "weekly" && (driver !== "claudeAgent" || window.id === "seven_day"),
  );
  return weekly ? remainingPercent(weekly) : null;
}
