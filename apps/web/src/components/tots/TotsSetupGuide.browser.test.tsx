import type { HomeHostCandidate } from "@t3tools/client-runtime/tots";
import { EnvironmentId, type HomeTotHost } from "@t3tools/contracts";
import { describe, expect, it, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import "~/index.css";
import { render } from "../../../test/render";
import { TotsSetupGuideEntry } from "./TotsSetupGuide";

const laptop = EnvironmentId.make("laptop");
const asuna = EnvironmentId.make("asuna");

const state = vi.hoisted(() => ({
  completed: false as boolean | null,
  host: null as HomeTotHost | null,
  candidates: [] as ReadonlyArray<HomeHostCandidate>,
  completeGuide: vi.fn(),
  chooseHomeHost: vi.fn(),
}));

vi.mock(import("~/state/tots"), async (original) => ({
  ...(await original()),
  useTotsGuideCompleted: () => state.completed,
  useHomeTotHost: () => state.host,
  useHomeHostCandidates: () => state.candidates,
}));

vi.mock(import("./useHomeTotHost"), async (original) => ({
  ...(await original()),
  useHomeTotHostActions: () => ({
    completeGuide: state.completeGuide,
    chooseHomeHost: state.chooseHomeHost,
  }),
}));

function setup(completed: boolean | null) {
  state.completed = completed;
  state.host = null;
  state.candidates = [
    {
      environmentId: laptop,
      label: "Laptop",
      online: true,
      alwaysOn: false,
      machine: "laptop",
      homeOn: true,
    },
    {
      environmentId: asuna,
      label: "Asuna",
      online: true,
      alwaysOn: true,
      machine: "server",
      homeOn: true,
    },
  ];
  state.completeGuide.mockReset().mockImplementation(async () => {
    state.completed = true;
  });
  state.chooseHomeHost.mockReset().mockResolvedValue(true);
}

const guide = () => page.getByRole("dialog", { name: "Set up your own bot" });

describe("TotsSetupGuideEntry", () => {
  it("shows on the first visit, skips, and stays closed until reopened", async () => {
    setup(false);
    await using screen = await render(<TotsSetupGuideEntry environmentId={laptop} />);

    await expect.element(guide()).toBeVisible();
    await expect.element(page.getByText("What a Tot is")).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "Skip" }));
    await expect.element(guide()).not.toBeInTheDocument();
    expect(state.completeGuide).toHaveBeenCalledTimes(1);

    // Done is remembered by the server, so the next visit does not show it.
    await screen.rerender(<TotsSetupGuideEntry environmentId={laptop} />);
    await expect.element(guide()).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Setup guide" }));
    await expect.element(guide()).toBeVisible();
    await expect.element(page.getByText("What a Tot is")).toBeVisible();
  });

  it("does not open by itself once done, or before settings load", async () => {
    setup(true);
    await using done = await render(<TotsSetupGuideEntry environmentId={laptop} />);
    await expect.element(done.getByRole("button", { name: "Setup guide" })).toBeVisible();
    expect(guide().query()).toBeNull();
    await done.unmount();

    setup(null);
    await using loading = await render(<TotsSetupGuideEntry environmentId={laptop} />);
    await expect.element(loading.getByRole("button", { name: "Setup guide" })).toBeVisible();
    expect(guide().query()).toBeNull();
  });

  it("recommends the always-on server for Home and saves the choice on Continue", async () => {
    setup(false);
    await using _screen = await render(<TotsSetupGuideEntry environmentId={laptop} />);

    await userEvent.click(page.getByRole("button", { name: "Continue" }));
    await expect
      .element(page.getByText("Which machine should be always on for Home?", { exact: true }))
      .toBeVisible();
    await expect.element(page.getByText("Recommended")).toBeVisible();
    await expect.element(page.getByRole("radio", { name: /Asuna/ })).toBeChecked();
    await userEvent.click(page.getByRole("button", { name: "Continue" }));
    expect(state.chooseHomeHost).toHaveBeenCalledWith(asuna, "Asuna");
    await expect.element(page.getByText("Create your first Tot")).toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "Continue" }));
    await userEvent.click(page.getByRole("button", { name: "Continue" }));
    await userEvent.click(page.getByRole("button", { name: "Done" }));
    await expect.element(guide()).not.toBeInTheDocument();
    expect(state.completeGuide).toHaveBeenCalledTimes(1);
  });
});
