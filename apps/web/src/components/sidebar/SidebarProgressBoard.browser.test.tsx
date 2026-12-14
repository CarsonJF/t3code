import type { MergedNeedsYou } from "@t3tools/client-runtime/needs-you";
import { EnvironmentId, ProjectId, type ProgressBoardSettings, ThreadId } from "@t3tools/contracts";
import { expect, it, vi } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";

import { render } from "../../../test/render";
import { SidebarProvider } from "../ui/sidebar";
import { SidebarProgressBoard } from "./SidebarProgressBoard";

const LOCAL = EnvironmentId.make("local");
const OTHER = EnvironmentId.make("other");
const board: ProgressBoardSettings = {
  environmentId: LOCAL,
  projectId: ProjectId.make("modpack"),
  path: "Mods/Modpack/2026-12/progress.json",
};
const videos = [
  "Everything is reversed",
  "Translate items",
  "Custom XP",
  "Mine the entire world",
  "Infinity items",
  "Infinite hearts",
  "Trades are multiplied",
  "Cut out items",
].map((title, index) => ({
  id: `0${index + 1}`,
  title,
  percent: index * 15,
  stage: index === 0 ? "Recording" : undefined,
  threadId: index < 3 ? `tot-launched:work-bot:mcp:thread-${index + 1}` : undefined,
}));

let inbox: MergedNeedsYou = { machines: [], count: 0 };
const navigate = vi.fn();

vi.mock(import("@tanstack/react-router"), async (original) => ({
  ...(await original()),
  useNavigate: () => navigate,
}));
const updateSettings = vi.fn();
let ownBoard: ProgressBoardSettings | null = board;
let otherBoard: ProgressBoardSettings | null = null;
vi.mock(import("../../hooks/useSettings"), async (original) => ({
  ...(await original()),
  usePrimarySettings: ((
    select: (settings: { progressBoard: ProgressBoardSettings | null }) => unknown,
  ) => select({ progressBoard: ownBoard })) as never,
  useUpdatePrimarySettings: () => updateSettings,
}));
vi.mock(import("../../state/environments"), async (original) => ({
  ...(await original()),
  useConnectedEnvironmentIds: () => [LOCAL, OTHER],
  usePrimaryEnvironmentId: () => LOCAL,
  useEnvironments: () =>
    ({
      environments: [
        {
          environmentId: OTHER,
          label: "Other PC",
          serverConfig: { settings: { progressBoard: otherBoard } },
        },
      ],
    }) as never,
}));
vi.mock(import("../../state/entities"), async (original) => ({
  ...(await original()),
  useProject: (ref) => (ref === null ? null : ({ workspaceRoot: "/work/modpack" } as never)),
}));
vi.mock(import("../../state/query"), async (original) => ({
  ...(await original()),
  useEnvironmentQuery: (atom) =>
    ({
      data: atom === null ? null : { exists: true, contents: JSON.stringify(videos) },
      error: null,
      isPending: false,
      refresh: () => undefined,
    }) as never,
}));
vi.mock(import("../checklist/useThreadChecklist"), async (original) => ({
  ...(await original()),
  useThreadChecklistTarget: (ref) =>
    ref?.threadId === "tot-launched:work-bot:mcp:thread-1"
      ? { path: "01/BUGS.md", cwd: "/work/modpack" }
      : { path: null, cwd: null },
  useChecklistCounts: (_environmentId, _cwd, path) =>
    path === "01/BUGS.md" ? { open: 3, verify: 2, done: 4 } : null,
}));
vi.mock(import("../needsYou/useNeedsYou"), () => ({ useNeedsYou: () => inbox }));

function Harness() {
  return (
    <SidebarProvider>
      <SidebarProgressBoard />
    </SidebarProvider>
  );
}

it("lists every video on one compact row each, with its progress and checklist counts", async () => {
  await using screen = await render(<Harness />);
  await expect.element(screen.getByText("Progress")).toBeInTheDocument();
  const rows = screen.container.querySelectorAll<HTMLElement>("[data-progress-row]");
  expect(rows).toHaveLength(8);
  for (const row of rows) expect(row.getBoundingClientRect().height).toBeLessThanOrEqual(28);
  await expect.element(screen.getByText("75%")).toBeInTheDocument();
  await expect.element(screen.getByText("2 to verify")).toBeInTheDocument();
  expect(screen.container.querySelectorAll("[data-progress-counts]")).toHaveLength(1);
  await userEvent.hover(screen.getByRole("button", { name: "Everything is reversed, 0%" }));
  await expect
    .element(screen.getByText("Everything is reversed · Recording · 3 open · 2 verify"))
    .toBeInTheDocument();
  // A row without a thread is not a button.
  expect(screen.getByRole("button", { name: /Mine the entire world/ }).query()).toBeNull();
});

it("opens a row's thread on its machine", async () => {
  navigate.mockClear();
  await using screen = await render(<Harness />);
  await userEvent.click(screen.getByRole("button", { name: /Translate items/ }));
  expect(navigate).toHaveBeenCalledWith({
    to: "/$environmentId/$threadId",
    params: expect.objectContaining({
      environmentId: LOCAL,
      threadId: "tot-launched:work-bot:mcp:thread-2",
    }),
  });
});

it("marks a row whose thread is waiting on the user", async () => {
  inbox = {
    count: 1,
    machines: [
      {
        environmentId: LOCAL,
        label: "This machine",
        error: null,
        via: LOCAL,
        connected: true,
        hidden: [],
        sections: [
          {
            totId: null,
            totName: null,
            companionId: null,
            items: [
              {
                key: "question-3",
                kind: "question",
                threadId: ThreadId.make("tot-launched:work-bot:mcp:thread-3"),
                title: "Custom XP",
                summary: "Which XP curve?",
                at: "2026-12-06T10:00:00.000Z",
                totId: null,
              },
            ],
          },
        ],
      },
    ],
  };
  try {
    await using screen = await render(<Harness />);
    await expect
      .element(screen.getByRole("button", { name: "Custom XP, 30%, waiting on you" }))
      .toBeInTheDocument();
    expect(screen.container.querySelectorAll("[data-progress-waiting]")).toHaveLength(1);
  } finally {
    inbox = { machines: [], count: 0 };
  }
});

it("folds with the header, stays folded after a reload, and hides with one click", async () => {
  localStorage.removeItem("t3code:sidebar:progress-expanded");
  {
    await using screen = await render(<Harness />);
    await userEvent.click(screen.getByTestId("sidebar-progress-toggle"));
    expect(screen.container.querySelector("[data-progress-row]")).toBeNull();
  }
  {
    await using screen = await render(<Harness />);
    await expect.element(screen.getByTestId("sidebar-progress-toggle")).toBeInTheDocument();
    expect(screen.container.querySelector("[data-progress-row]")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Hide board" }));
    expect(updateSettings).toHaveBeenCalledWith({ progressBoard: { ...board, hidden: true } });
  }
  localStorage.removeItem("t3code:sidebar:progress-expanded");
});

it("shows another machine's board until this one has its own, and hides it only here", async () => {
  localStorage.removeItem("t3code:sidebar:progress-shared-hidden");
  updateSettings.mockClear();
  ownBoard = null;
  otherBoard = { ...board, environmentId: OTHER, title: "December videos", hidden: true };
  try {
    {
      await using screen = await render(<Harness />);
      await expect.element(screen.getByText("December videos")).toBeInTheDocument();
      await userEvent.click(screen.getByRole("button", { name: "Hide board" }));
      expect(screen.getByTestId("sidebar-progress").query()).toBeNull();
    }
    {
      await using screen = await render(<Harness />);
      expect(screen.getByTestId("sidebar-progress").query()).toBeNull();
    }
    expect(updateSettings).not.toHaveBeenCalled();
    ownBoard = { ...board, title: "Mine" };
    await using screen = await render(<Harness />);
    await expect.element(screen.getByText("Mine")).toBeInTheDocument();
  } finally {
    ownBoard = board;
    otherBoard = null;
    localStorage.removeItem("t3code:sidebar:progress-shared-hidden");
  }
});
