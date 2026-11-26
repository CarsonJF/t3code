import { ProviderInstanceId, RunId } from "@t3tools/contracts";
import { describe, expect, it } from "vite-plus/test";

import { usageLimitRecoveryBannerItem } from "./UsageLimitRecoveryBanner";

const stoppedAt = new Date(2026, 9, 20, 12, 0);

describe("usageLimitRecoveryBannerItem", () => {
  it("offers a retry on another account even when there is no reset to wait for", () => {
    const item = (
      retryAccounts: ReadonlyArray<{ instanceId: ProviderInstanceId; label: string }>,
    ) =>
      usageLimitRecoveryBannerItem({
        runId: RunId.make("run-1"),
        errorCode: null,
        resetAt: null,
        stoppedAt: stoppedAt.toISOString(),
        settled: false,
        requestPending: false,
        snoozedUntil: null,
        recovery: null,
        timestampFormat: "24-hour",
        onChange: async () => {},
        retryAccounts,
        onRetryOnAccount: async () => {},
      });
    expect(item([]).actions).toBeNull();
    expect(
      item([{ instanceId: ProviderInstanceId.make("claudeAgent_work"), label: "Work" }]).actions,
    ).not.toBeNull();
  });
});
