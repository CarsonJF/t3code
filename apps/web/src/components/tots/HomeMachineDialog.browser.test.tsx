import type { HomeHostCandidate } from "@t3tools/client-runtime/tots";
import { EnvironmentId, type HomeTotHost } from "@t3tools/contracts";
import { describe, expect, it, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import "~/index.css";
import { render } from "../../../test/render";
import { HomeMachineDialog } from "./HomeMachineDialog";

const laptop = EnvironmentId.make("laptop");
const atlas = EnvironmentId.make("atlas");

const state = vi.hoisted(() => ({
  host: null as HomeTotHost | null,
  candidates: [] as ReadonlyArray<HomeHostCandidate>,
}));

vi.mock(import("~/state/tots"), async (original) => ({
  ...(await original()),
  useHomeTotHost: () => state.host,
  useHomeHostCandidates: () => state.candidates,
}));

const candidate = (environmentId: EnvironmentId, label: string): HomeHostCandidate => ({
  environmentId,
  label,
  online: true,
  alwaysOn: environmentId === atlas,
  machine: environmentId === atlas ? "server" : "laptop",
  homeOn: true,
});

describe("HomeMachineDialog", () => {
  it("names the move, and is off while Home's own machine is picked", async () => {
    state.host = { environmentId: laptop, label: "Laptop", chosenAt: "2026-12-10T00:00:00.000Z" };
    state.candidates = [candidate(laptop, "Laptop"), candidate(atlas, "Atlas")];
    const onChoose = vi.fn().mockResolvedValue(true);
    const onClose = vi.fn();
    await using _screen = await render(
      <HomeMachineDialog open title="Move Home" onClose={onClose} onChoose={onChoose} />,
    );

    await expect.element(page.getByRole("button", { name: "Keep Home here" })).toBeDisabled();

    await userEvent.click(page.getByRole("radio", { name: /Atlas/ }));
    const move = page.getByRole("button", { name: "Move Home to Atlas" });
    await expect.element(move).toBeEnabled();
    await userEvent.click(move);
    expect(onChoose).toHaveBeenCalledWith(atlas, "Atlas");
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
