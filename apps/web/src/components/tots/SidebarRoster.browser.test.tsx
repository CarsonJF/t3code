import type { MergedNeedsYou } from "@t3tools/client-runtime/needs-you";
import type { EnvironmentThreadShell } from "@t3tools/client-runtime/state/models";
import type { EnvironmentTot } from "@t3tools/client-runtime/tots";
import {
  DEFAULT_HOME_TOT,
  EnvironmentId,
  type ExternalCompanionStatus,
  type NeedsYouItem,
  ThreadId,
  type Tot,
  type TotId,
} from "@t3tools/contracts";
import { expect, it, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import "~/index.css";
import { render } from "../../../test/render";
import type { EnvironmentCompanion } from "../../state/companions";
import { SidebarProvider } from "../ui/sidebar";
import { SidebarRoster } from "./SidebarRoster";

const PIN_KEY = "t3code:sidebar:roster-pin";
const MUTED_KEY = "t3code:sidebar:roster-muted";
const local = EnvironmentId.make("local");

let tots: ReadonlyArray<EnvironmentTot> = [];
let companions: ReadonlyArray<EnvironmentCompanion> = [];
let inbox: MergedNeedsYou = { machines: [], count: 0 };

vi.mock(import("~/state/tots"), async (original) => ({
  ...(await original()),
  useTots: () => tots,
  useGroupChats: () => [],
}));
vi.mock(import("../../state/companions"), async (original) => ({
  ...(await original()),
  useCompanions: () => companions,
}));
const totActions = {
  startFresh: vi.fn(async () => {}),
  turnOn: vi.fn(async () => {}),
};
vi.mock(import("./useTotActions"), () => ({
  useTotActions: (_environmentId, tot) =>
    ({
      pending: false,
      hasInstructionsFile: tot.projectId !== null,
      openThread: async () => {},
      edit: () => {},
      openMemory: () => {},
      turnOn: totActions.turnOn,
      startFresh: totActions.startFresh,
      turnOff: async () => {},
      remove: async () => {},
      editInstructions: async () => {},
    }) as never,
}));
vi.mock(import("../needsYou/useNeedsYou"), () => ({ useNeedsYou: () => inbox }));
vi.mock(import("~/state/entities"), async (original) => ({
  ...(await original()),
  // A running Tot's thread, idle and seen.
  useQuietThreadShells: () =>
    tots.flatMap(({ tot }) =>
      tot.threadId === null
        ? []
        : [
            {
              environmentId: local,
              id: tot.threadId,
              latestRun: null,
              lastVisitedAt: null,
              hasPendingApprovals: false,
              hasPendingUserInput: false,
            } as unknown as EnvironmentThreadShell,
          ],
    ),
}));

/** A Tot that is on, unless named `off…`. */
function tot(id: string): EnvironmentTot {
  return {
    environmentId: local,
    tot: {
      ...DEFAULT_HOME_TOT,
      id: id as Tot["id"],
      name: id,
      threadId: id.startsWith("off") ? null : ThreadId.make(`thread-${id}`),
    },
  };
}

function item(totId: string, index: number): NeedsYouItem {
  return {
    key: `${totId}-${index}`,
    kind: "failed_run",
    threadId: null,
    title: "Run",
    summary: "Failed",
    at: "2026-12-01T10:00:00.000Z",
    totId: totId as TotId,
  };
}

/** A connected companion whose one child has `unread` messages. */
function companion(id: string, unread = 0): EnvironmentCompanion {
  return {
    environmentId: local,
    companion: {
      id,
      label: id,
      connection: "connected",
      error: null,
      manifest: {
        children: [{ id: "child", name: "child", unreadCount: unread }],
      },
      avatarStates: {},
      grant: null,
    } as unknown as ExternalCompanionStatus,
  };
}

/** Serves these Tots, companions and per-Tot Needs-you counts until disposed. */
function seed(
  ids: ReadonlyArray<string>,
  news: Record<string, number> = {},
  companionList: ReadonlyArray<EnvironmentCompanion> = [],
): Disposable {
  tots = ids.map(tot);
  companions = companionList;
  const sections = Object.entries(news).map(([totId, count]) => ({
    totId: totId as TotId,
    totName: totId,
    companionId: null,
    items: Array.from({ length: count }, (_, index) => item(totId, index)),
  }));
  inbox = {
    machines: [
      {
        environmentId: local,
        label: "This machine",
        error: null,
        via: local,
        connected: true,
        sections,
        hidden: [],
      },
    ],
    count: Object.values(news).reduce((total, count) => total + count, 0),
  };
  return {
    [Symbol.dispose]: () => {
      tots = [];
      companions = [];
      inbox = { machines: [], count: 0 };
      window.localStorage.removeItem(PIN_KEY);
      window.localStorage.removeItem(MUTED_KEY);
    },
  };
}

function sidebarOf(width: number): HTMLElement {
  const container = document.createElement("div");
  container.style.width = `${width}px`;
  return container;
}

async function renderRoster(width = 300) {
  return render(
    <SidebarProvider>
      <SidebarRoster />
    </SidebarProvider>,
    { container: sidebarOf(width) },
  );
}

function dockOrder(container: HTMLElement): ReadonlyArray<string> {
  return [
    ...container.querySelectorAll<HTMLElement>(
      '[data-testid^="roster-tile-"], [data-testid$="-rule"], [data-testid="roster-overflow"]',
    ),
  ].map((element) =>
    element.dataset.testid === "roster-news-rule"
      ? "|"
      : element.dataset.testid === "roster-companion-rule"
        ? "‖"
        : element.dataset.testid === "roster-overflow"
          ? `+${element.textContent?.slice(1)}`
          : element.dataset.testid!.slice("roster-tile-".length),
  );
}

it("pins Home as the hero and puts notified Tots first, highest count first, then stably", async () => {
  using _ = seed(["home", "alpha", "beta", "gamma", "delta"], { gamma: 1, beta: 2, delta: 1 });
  await using screen = await renderRoster();

  await expect
    .element(screen.getByTestId("roster-hero"))
    .toHaveAccessibleName("home, pinned, 3 with news");
  expect(dockOrder(screen.container)).toEqual(["beta", "gamma", "delta", "|", "alpha"]);
  await expect
    .element(screen.getByTestId("roster-tile-beta"))
    .toHaveAccessibleName("beta, 2 notifications");
  await expect
    .element(screen.getByTestId("roster-tile-gamma"))
    .toHaveAccessibleName("gamma, 1 notification");
  await expect.element(screen.getByTestId("roster-tile-alpha")).toHaveAccessibleName("alpha");
});

it("says all quiet when nothing has news, and names an off Tot as off", async () => {
  using _ = seed(["home", "alpha", "off-tubey"]);
  await using screen = await renderRoster();
  await expect.element(screen.getByTestId("roster-note")).toHaveTextContent("All quiet");
  expect(screen.container.querySelector('[data-testid="roster-news-rule"]')).toBeNull();
  await expect
    .element(screen.getByTestId("roster-tile-off-tubey"))
    .toHaveAccessibleName("off-tubey, off");
});

it("folds only quiet Tots into +N on a narrow sidebar, naming them", async () => {
  using _ = seed(["home", "q1", "q2", "q3", "n1", "n2", "n3", "n4"], {
    n1: 1,
    n2: 1,
    n3: 1,
    n4: 1,
  });
  await using screen = await renderRoster(200);

  await vi.waitFor(() =>
    expect(dockOrder(screen.container)).toEqual(["n1", "n2", "n3", "n4", "|", "+3"]),
  );
  await expect
    .element(screen.getByTestId("roster-overflow"))
    .toHaveAccessibleName("3 more: q1, q2, q3");

  await userEvent.click(screen.getByTestId("roster-overflow"));
  await expect.element(page.getByRole("menuitem", { name: "q2" })).toBeVisible();
});

it("pins multiple Tots from tile menus, persists across remount, and unpins from hero menu", async () => {
  using _ = seed(["home", "alpha", "beta"]);
  {
    await using screen = await renderRoster();
    const alpha = screen.getByTestId("roster-tile-alpha");
    await userEvent.click(alpha, { button: "right" });
    const menuItems = page.getByRole("menuitem");
    await expect.element(menuItems.nth(0)).toHaveTextContent("Open");
    await expect.element(menuItems.nth(1)).toHaveTextContent("Pin to top");
    await expect.element(menuItems.nth(2)).toHaveTextContent("Mute notifications");
    await userEvent.click(page.getByRole("menuitem", { name: "Pin to top" }));

    await expect.element(screen.getByTestId("roster-hero")).toHaveAccessibleName("home, pinned");
    await expect
      .element(screen.getByTestId("roster-hero-alpha"))
      .toHaveAccessibleName("alpha, pinned");
    expect(dockOrder(screen.container)).toEqual(["beta"]);
  }
  expect(window.localStorage.getItem(PIN_KEY)).toBe('["local:home","local:alpha"]');
  await using again = await renderRoster();
  await expect.element(again.getByTestId("roster-hero")).toHaveAccessibleName("home, pinned");
  await expect
    .element(again.getByTestId("roster-hero-alpha"))
    .toHaveAccessibleName("alpha, pinned");

  await userEvent.click(again.getByTestId("roster-hero"), { button: "right" });
  await userEvent.click(page.getByRole("menuitem", { name: "Unpin" }));
  await expect
    .element(again.getByTestId("roster-hero"))
    .toHaveAccessibleName("alpha, pinned, All quiet");
  expect(dockOrder(again.container)).toEqual(["home", "beta"]);
});

it("reads a legacy single-string pin from localStorage", async () => {
  using _ = seed(["home", "alpha", "beta"]);
  window.localStorage.setItem(PIN_KEY, '"local:alpha"');
  await using screen = await renderRoster();
  await expect
    .element(screen.getByTestId("roster-hero"))
    .toHaveAccessibleName("alpha, pinned, All quiet");
  expect(dockOrder(screen.container)).toEqual(["home", "beta"]);
});

const menuLabels = () =>
  page
    .getByRole("menuitem")
    .elements()
    .map((element) => element.textContent);

it("offers a Tot's actions from its tile and the hero, never deleting Home", async () => {
  using _ = seed(["home", "alpha", "off-tubey"]);
  await using screen = await renderRoster();

  await userEvent.click(screen.getByTestId("roster-tile-alpha"), { button: "right" });
  await expect.element(page.getByRole("menuitem", { name: "Delete" })).toBeVisible();
  expect(menuLabels()).toEqual([
    "Open",
    "Pin to top",
    "Mute notifications",
    "Settings",
    "Memory",
    "Start fresh",
    "Turn off",
    "Delete",
  ]);
  await userEvent.keyboard("{Escape}");

  await userEvent.click(screen.getByTestId("roster-hero"), { button: "right" });
  await expect.element(page.getByRole("menuitem", { name: "Turn off" })).toBeVisible();
  expect(menuLabels()).toEqual([
    "Open",
    "Mute notifications",
    "Settings",
    "Memory",
    "Start fresh",
    "Turn off",
  ]);
  await userEvent.keyboard("{Escape}");

  await userEvent.click(screen.getByTestId("roster-tile-off-tubey"), { button: "right" });
  await userEvent.click(page.getByRole("menuitem", { name: "Turn on" }));
  expect(totActions.turnOn).toHaveBeenCalledOnce();
});

it("starts a Tot fresh from its menu once the user confirms", async () => {
  using _ = seed(["home", "alpha"]);
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
  try {
    await using screen = await renderRoster();
    await userEvent.click(screen.getByTestId("roster-tile-alpha"), { button: "right" });
    await userEvent.click(page.getByRole("menuitem", { name: "Start fresh" }));
    await vi.waitFor(() => expect(totActions.startFresh).toHaveBeenCalledOnce());
    expect(confirm).toHaveBeenCalledWith(
      "Start alpha fresh? Its thread is settled; memory is kept.",
    );
  } finally {
    confirm.mockRestore();
  }
});

it("mutes a Tot's badge and news order, and unmutes from the same menu", async () => {
  using _ = seed(["home", "alpha", "beta"], { beta: 2 });
  await using screen = await renderRoster();
  expect(dockOrder(screen.container)).toEqual(["beta", "|", "alpha"]);

  await userEvent.click(screen.getByTestId("roster-tile-beta"), { button: "right" });
  await userEvent.click(page.getByRole("menuitem", { name: "Mute notifications" }));

  await vi.waitFor(() => expect(dockOrder(screen.container)).toEqual(["alpha", "beta"]));
  await expect.element(screen.getByTestId("roster-tile-beta")).toHaveAccessibleName("beta, muted");
  await expect.element(screen.getByTestId("roster-note")).toHaveTextContent("All quiet");
  expect(screen.container.querySelector('[data-testid="roster-badge"]')).toBeNull();

  await userEvent.click(screen.getByTestId("roster-tile-beta"), { button: "right" });
  await userEvent.click(page.getByRole("menuitem", { name: "Unmute notifications" }));
  await vi.waitFor(() => expect(dockOrder(screen.container)).toEqual(["beta", "|", "alpha"]));
});

it("moves focus with the arrow keys and opens the menu from the keyboard", async () => {
  using _ = seed(["home", "alpha", "beta"]);
  await using screen = await renderRoster();
  const hero = screen.getByTestId("roster-hero");
  const alpha = screen.getByTestId("roster-tile-alpha");
  const beta = screen.getByTestId("roster-tile-beta");

  await userEvent.tab();
  await expect.element(hero).toHaveFocus();
  await userEvent.keyboard("{ArrowRight}");
  await expect.element(alpha).toHaveFocus();
  await expect.element(screen.getByTestId("roster-caption")).toHaveTextContent("alpha");
  await userEvent.keyboard("{End}");
  await expect.element(beta).toHaveFocus();
  await userEvent.keyboard("{Home}");
  await expect.element(hero).toHaveFocus();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(alpha).toHaveFocus();
  expect(alpha.element().getAttribute("tabindex")).toBe("0");
  expect(hero.element().getAttribute("tabindex")).toBe("-1");

  await userEvent.keyboard("{Shift>}{F10}{/Shift}");
  await expect.element(page.getByRole("menu")).toBeVisible();
  await expect.element(page.getByRole("menuitem", { name: "Pin to top" })).toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.element(page.getByRole("menu")).not.toBeInTheDocument();
});

it("keeps a tile's caption while the pointer crosses the gap to the next tile", async () => {
  using _ = seed(["home", "alpha", "beta"]);
  await using screen = await renderRoster();
  const shelf = screen.getByTestId("roster-shelf").element();
  const alpha = screen.getByTestId("roster-tile-alpha").element().getBoundingClientRect();
  const shelfBox = shelf.getBoundingClientRect();
  const captions: Array<string | null> = [];
  const observer = new MutationObserver(() =>
    captions.push(
      screen.container.querySelector('[data-testid="roster-caption"]')?.textContent ?? null,
    ),
  );
  observer.observe(screen.container, { childList: true, subtree: true, characterData: true });

  await userEvent.hover(screen.getByTestId("roster-tile-alpha"));
  await expect.element(screen.getByTestId("roster-caption")).toHaveTextContent("alpha");
  await userEvent.hover(screen.getByTestId("roster-shelf"), {
    position: { x: alpha.right + 4 - shelfBox.left, y: alpha.top + 16 - shelfBox.top },
  });
  await expect.element(screen.getByTestId("roster-caption")).toHaveTextContent("alpha");
  await userEvent.hover(screen.getByTestId("roster-tile-beta"));
  await expect.element(screen.getByTestId("roster-caption")).toHaveTextContent("beta");
  observer.disconnect();
  expect(captions.filter((caption, index) => caption !== captions[index - 1])).toEqual([
    "alpha",
    "beta",
  ]);

  await userEvent.unhover(screen.getByTestId("roster-shelf"));
  await expect.element(screen.getByTestId("roster-caption")).not.toBeInTheDocument();
});

it("shows every companion after the Tots and pins one from its tile", async () => {
  using _ = seed(["home", "alpha"], {}, [companion("yui", 2), companion("cardinal")]);
  await using screen = await renderRoster();

  expect(dockOrder(screen.container)).toEqual([
    "alpha",
    "‖",
    "companion-yui",
    "companion-cardinal",
  ]);
  await expect
    .element(screen.getByTestId("roster-tile-companion-yui"))
    .toHaveAccessibleName("yui, 2 notifications");
  await expect
    .element(screen.getByTestId("roster-hero"))
    .toHaveAccessibleName("home, pinned, 1 with news");

  await userEvent.click(screen.getByTestId("roster-tile-companion-yui"), { button: "right" });
  await userEvent.click(page.getByRole("menuitem", { name: "Pin to top" }));
  await expect.element(screen.getByTestId("roster-hero")).toHaveAccessibleName("home, pinned");
  await expect
    .element(screen.getByTestId("roster-hero-companion-yui"))
    .toHaveAccessibleName("yui, pinned, 2 notifications");
  expect(dockOrder(screen.container)).toEqual(["alpha", "‖", "companion-cardinal"]);

  await userEvent.click(screen.getByTestId("roster-hero-companion-yui"), { button: "right" });
  await expect.element(page.getByText("Pin a companion")).toBeVisible();
  await expect.element(page.getByRole("menuitem", { name: "cardinal" })).toBeVisible();
});

it("folds quiet Tots, never companions, into +N on a narrow sidebar", async () => {
  using _ = seed(["home", "q1", "q2", "q3", "q4"], {}, [companion("yui")]);
  await using screen = await renderRoster(200);

  await vi.waitFor(() =>
    expect(dockOrder(screen.container)).toEqual(["q1", "q2", "+2", "‖", "companion-yui"]),
  );
  await expect
    .element(screen.getByTestId("roster-overflow"))
    .toHaveAccessibleName("2 more: q3, q4");
  const tops = new Set(
    [...screen.container.querySelectorAll<HTMLElement>('[data-testid^="roster-tile-"]')].map(
      (element) => element.getBoundingClientRect().top,
    ),
  );
  expect(tops.size).toBe(1);
});
