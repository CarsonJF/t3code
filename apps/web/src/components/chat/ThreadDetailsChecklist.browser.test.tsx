import { scopeThreadRef } from "@t3tools/client-runtime/environment";
import { EnvironmentId, ThreadId } from "@t3tools/contracts";
import { expect, it, vi } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";

import { render } from "../../../test/render";
import { selectActiveRightPanelSurface, useRightPanelStore } from "../../rightPanelStore";
import { ThreadDetailsChecklist } from "./ThreadDetailsChecklist";

vi.mock(import("../checklist/useThreadChecklist"), async (original) => ({
  ...(await original()),
  useChecklistCounts: () => ({ open: 4, verify: 1, done: 6 }),
}));

const threadRef = scopeThreadRef(EnvironmentId.make("local"), ThreadId.make("video-01"));

it("shows the checklist as one line that opens the Checklist tab", async () => {
  await using screen = await render(
    <ThreadDetailsChecklist threadRef={threadRef} cwd="/work/modpack" path="01/BUGS.md" />,
  );
  const line = screen.getByRole("button", { name: "Checklist · 4 open · 1 verify" });
  await expect.element(line).toBeInTheDocument();
  await userEvent.click(line);
  expect(
    selectActiveRightPanelSurface(useRightPanelStore.getState().byThreadKey, threadRef)?.kind,
  ).toBe("checklist");
});
