import { ProviderInstanceId, RunId, type ProviderAccountChoice } from "@t3tools/contracts";
import { expect, it, vi } from "vite-plus/test";

import { render } from "../../../test/render";
import { useUsageLimitRecoveryBannerItem } from "./UsageLimitRecoveryBanner";

function Actions(props: {
  retryAccounts: ReadonlyArray<ProviderAccountChoice>;
  onRetryOnAccount: (instanceId: ProviderInstanceId) => Promise<void>;
}) {
  const item = useUsageLimitRecoveryBannerItem({
    runId: RunId.make("run-1"),
    errorCode: null,
    resetAt: null,
    isRetry: false,
    stoppedAt: new Date(2026, 9, 20, 12, 0).toISOString(),
    settled: false,
    requestPending: false,
    snoozedUntil: null,
    recovery: null,
    timestampFormat: "24-hour",
    onChange: async () => {},
    ...props,
  });
  return <>{item?.actions}</>;
}

it("offers a retry on another account even when there is no reset to wait for", async () => {
  const onRetryOnAccount = vi.fn(async (_: ProviderInstanceId) => {});
  await using screen = await render(
    <Actions retryAccounts={[]} onRetryOnAccount={onRetryOnAccount} />,
  );
  expect(screen.container.querySelectorAll("button")).toHaveLength(0);

  const work = ProviderInstanceId.make("claudeAgent_work");
  await screen.rerender(
    <Actions
      retryAccounts={[{ instanceId: work, label: "Work" }]}
      onRetryOnAccount={onRetryOnAccount}
    />,
  );
  await screen.getByRole("button", { name: "Retry on Work" }).click();
  expect(onRetryOnAccount).toHaveBeenCalledWith(work);
});
