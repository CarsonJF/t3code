import { describe, expect, it } from "@effect/vitest";
import {
  DEFAULT_HOME_TOT,
  DEFAULT_SERVER_SETTINGS,
  EnvironmentId,
  ProjectId,
  RunId,
  ThreadId,
  TotId,
  type ServerSettings,
  type Tot,
} from "@t3tools/contracts";

import type { EnvironmentThreadShell } from "../state/models.ts";
import {
  type HomeHostCandidate,
  homeTotHostSyncTargets,
  homeMemoryMoveFiles,
  homeTotPlacement,
  isTotProject,
  needsHomeHostChoice,
  newestHomeTotHost,
  recommendHomeHost,
  resolveTotAnimation,
  selectTots,
  totHostOrder,
  totOwningThread,
  withoutTotProjects,
  totFaceInputFromShell,
  totFaceState,
} from "./tots.ts";

const input = (overrides: Partial<Parameters<typeof totFaceState>[0]>) => ({
  enabled: true,
  runStatus: "idle" as const,
  pendingRequest: false,
  completedUnseen: false,
  ...overrides,
});

describe("totFaceState", () => {
  it("shows the most urgent state first", () => {
    expect(totFaceState(input({ enabled: false, pendingRequest: true }))).toBe("sleep");
    expect(totFaceState(input({ pendingRequest: true, runStatus: "running" }))).toBe("needs-you");
    expect(totFaceState(input({ runStatus: "running" }))).toBe("working");
    expect(totFaceState(input({ runStatus: "failed", completedUnseen: true }))).toBe("failure");
    expect(totFaceState(input({ runStatus: "completed", completedUnseen: true }))).toBe("success");
    expect(totFaceState(input({ runStatus: "completed" }))).toBe("idle");
    expect(totFaceState(input({}))).toBe("idle");
  });
});

describe("totFaceInputFromShell", () => {
  const tot: Tot = { ...DEFAULT_HOME_TOT, threadId: ThreadId.make("tot:home:n") };
  const shell = (overrides: Partial<EnvironmentThreadShell>) =>
    ({
      latestRun: {
        runId: RunId.make("run-1"),
        status: "completed",
        completedAt: "2026-11-13T10:00:00.000Z",
      },
      hasPendingApprovals: false,
      hasPendingUserInput: false,
      lastVisitedAt: "2026-11-13T09:00:00.000Z",
      ...overrides,
    }) as unknown as EnvironmentThreadShell;

  it("reads a finished run the user has not opened yet as unseen", () => {
    expect(totFaceInputFromShell(tot, shell({}))).toEqual({
      enabled: true,
      runStatus: "completed",
      pendingRequest: false,
      completedUnseen: true,
    });
    expect(
      totFaceInputFromShell(tot, shell({ lastVisitedAt: "2026-11-13T11:00:00.000Z" }))
        .completedUnseen,
    ).toBe(false);
  });

  it("counts an approval or a question as needing the user", () => {
    expect(totFaceInputFromShell(tot, shell({ hasPendingApprovals: true })).pendingRequest).toBe(
      true,
    );
  });

  it("sleeps while the Tot is off", () => {
    expect(totFaceInputFromShell({ ...tot, threadId: null }, null).enabled).toBe(false);
  });
});

describe("resolveTotAnimation", () => {
  it("animates fully in the Tot's own view and on hover in the sidebar", () => {
    expect(resolveTotAnimation("own-view", true, false)).toBe("full");
    expect(resolveTotAnimation("sidebar-row", true, false)).toBe("hover");
    expect(resolveTotAnimation("other", true, false)).toBe("still");
  });

  it("holds still when the user turned animation off or prefers reduced motion", () => {
    expect(resolveTotAnimation("own-view", false, false)).toBe("still");
    expect(resolveTotAnimation("own-view", true, true)).toBe("still");
  });
});

describe("selectTots", () => {
  const asuna = EnvironmentId.make("asuna");
  const promini = EnvironmentId.make("promini");
  const yui: Tot = { ...DEFAULT_HOME_TOT, id: TotId.make("yui"), name: "Yui" };
  const work: Tot = { ...DEFAULT_HOME_TOT, id: TotId.make("work"), name: "Work" };
  const settings = (tots: ReadonlyArray<Tot>): ServerSettings => ({
    ...DEFAULT_SERVER_SETTINGS,
    tots,
  });

  it("puts Home first, then the rest by name, and skips a Home that was never turned on", () => {
    const home = { ...DEFAULT_HOME_TOT, threadId: ThreadId.make("tot:home:n") };
    const selected = selectTots(
      new Map([
        [promini, settings([DEFAULT_HOME_TOT, yui])],
        [asuna, settings([work, home])],
      ]),
    );
    expect(selected.map((entry) => [entry.environmentId, entry.tot.id])).toEqual([
      [asuna, "home"],
      [asuna, "work"],
      [promini, "yui"],
    ]);
  });

  it("lists Home only from the machine chosen to keep it; other Tots stay on every machine", () => {
    const on = (environmentId: EnvironmentId) => ({
      ...DEFAULT_HOME_TOT,
      projectId: ProjectId.make(`project:home:${environmentId}`),
      threadId: null,
    });
    const host = { environmentId: asuna, label: "Asuna", chosenAt: "2026-12-09T10:00:00.000Z" };
    const selected = selectTots(
      new Map([
        [promini, { ...settings([on(promini), yui]), homeTotHost: host }],
        [asuna, { ...settings([on(asuna)]), homeTotHost: host }],
      ]),
    );
    expect(selected.map((entry) => [entry.environmentId, entry.tot.id])).toEqual([
      [asuna, "home"],
      [promini, "yui"],
    ]);
  });

  it("knows a Tot's own project, so lists can hide it", () => {
    const tots = [{ ...yui, projectId: ProjectId.make("project:yui") }];
    expect(isTotProject(ProjectId.make("project:yui"), tots)).toBe(true);
    expect(isTotProject(ProjectId.make("project:other"), tots)).toBe(false);

    const yuiProject = { environmentId: asuna, id: ProjectId.make("project:yui") };
    const sameIdElsewhere = { environmentId: promini, id: ProjectId.make("project:yui") };
    const other = { environmentId: asuna, id: ProjectId.make("project:other") };
    const environmentTots = [{ environmentId: asuna, tot: tots[0]! }];
    expect(withoutTotProjects([yuiProject, sameIdElsewhere, other], environmentTots)).toEqual([
      sameIdElsewhere,
      other,
    ]);
    const untouched = [sameIdElsewhere, other];
    expect(withoutTotProjects(untouched, environmentTots)).toBe(untouched);
  });

  it("finds the Tot a thread belongs to, and only on its own machine", () => {
    const home = { ...DEFAULT_HOME_TOT, threadId: ThreadId.make("tot:home:n") };
    const entries = [
      { environmentId: asuna, tot: home },
      { environmentId: promini, tot: yui },
    ];
    expect(
      totOwningThread(entries, { environmentId: asuna, id: ThreadId.make("tot:home:n") }),
    ).toBe(entries[0]);
    expect(
      totOwningThread(entries, { environmentId: asuna, id: ThreadId.make("tot:yui:n") }),
    ).toBeNull();
    expect(
      totOwningThread(entries, { environmentId: promini, id: ThreadId.make("thread-1") }),
    ).toBeNull();
    expect(totOwningThread(entries, null)).toBeNull();
  });

  it("keeps a turned-off Tot's thread, matched by its project", () => {
    const yuiProject = ProjectId.make("project:yui");
    const off = { ...yui, threadId: null, projectId: yuiProject };
    const entries = [{ environmentId: asuna, tot: off }];
    const oldThread = {
      environmentId: asuna,
      id: ThreadId.make("tot:yui:old"),
      projectId: yuiProject,
    };
    expect(totOwningThread(entries, oldThread)).toBe(entries[0]);
    expect(totOwningThread(entries, { ...oldThread, environmentId: promini })).toBeNull();
    expect(totOwningThread(entries, { environmentId: asuna, id: oldThread.id })).toBeNull();

    // A Tot turned back on has a new thread; its old one is no longer its own.
    const running = { ...off, threadId: ThreadId.make("tot:yui:new") };
    expect(totOwningThread([{ environmentId: asuna, tot: running }], oldThread)).toBeNull();
  });

  it("offers every connected machine as a Tot's home, the one hosting Tots first", () => {
    const offline = EnvironmentId.make("offline");
    const on = (environmentId: EnvironmentId) => ({ environmentId, tot: yui });
    expect(totHostOrder([promini, asuna], [on(asuna), on(offline), on(asuna)])).toEqual([
      asuna,
      promini,
    ]);
    expect(totHostOrder([promini, asuna], [])).toEqual([promini, asuna]);
  });
});

describe("Home's always-on machine", () => {
  const asuna = EnvironmentId.make("asuna");
  const carson11 = EnvironmentId.make("carson11");
  const laptop = EnvironmentId.make("laptop");
  const choice = (environmentId: EnvironmentId, chosenAt: string) => ({
    environmentId,
    label: environmentId,
    chosenAt,
  });
  const candidate = (
    environmentId: EnvironmentId,
    overrides: Partial<HomeHostCandidate> = {},
  ): HomeHostCandidate => ({
    environmentId,
    label: environmentId,
    online: true,
    alwaysOn: undefined,
    machine: "desktop",
    homeOn: false,
    ...overrides,
  });

  it("asks nothing with one machine, and asks once two are connected without a choice", () => {
    expect(needsHomeHostChoice(null, 1)).toBe(false);
    expect(needsHomeHostChoice(null, 2)).toBe(true);
    expect(needsHomeHostChoice(choice(asuna, "2026-12-09T10:00:00.000Z"), 3)).toBe(false);
  });

  it("recommends the online machine that stays on, then a server, then one already running Home", () => {
    expect(
      recommendHomeHost([
        candidate(carson11, { homeOn: true }),
        candidate(laptop, { alwaysOn: false, homeOn: true }),
        candidate(asuna, { alwaysOn: true, machine: "server", homeOn: true }),
      ]),
    ).toBe(asuna);
    expect(recommendHomeHost([candidate(carson11), candidate(asuna, { machine: "server" })])).toBe(
      asuna,
    );
    expect(recommendHomeHost([candidate(laptop), candidate(carson11, { homeOn: true })])).toBe(
      carson11,
    );
    expect(recommendHomeHost([candidate(asuna)])).toBe(asuna);
  });

  it("never recommends a machine that is offline, even the one that stays on", () => {
    expect(
      recommendHomeHost([
        candidate(asuna, { online: false, alwaysOn: true, machine: "server" }),
        candidate(carson11),
      ]),
    ).toBe(carson11);
    expect(recommendHomeHost([candidate(asuna, { online: false })])).toBeNull();
  });

  it("keeps Home where the newest choice says and copies it to machines that missed it", () => {
    const first = choice(carson11, "2026-12-01T10:00:00.000Z");
    const moved = choice(asuna, "2026-12-09T10:00:00.000Z");
    const host = newestHomeTotHost([first, null, moved, undefined]);
    expect(host).toEqual(moved);
    expect(
      homeTotHostSyncTargets(
        host,
        new Map([
          [asuna, { homeTotHost: moved }],
          [carson11, { homeTotHost: first }],
          [laptop, { homeTotHost: null }],
        ]),
      ),
    ).toEqual([carson11, laptop]);
    expect(homeTotHostSyncTargets(null, new Map([[laptop, { homeTotHost: null }]]))).toEqual([]);
  });

  it("places Home here, elsewhere, or anywhere before a choice", () => {
    const host = choice(asuna, "2026-12-09T10:00:00.000Z");
    expect(homeTotPlacement(host, asuna)).toBe("here");
    expect(homeTotPlacement(host, carson11)).toBe("elsewhere");
    expect(homeTotPlacement(null, carson11)).toBe("unset");
  });

  it("moves Home's memory as it is, or beside the memory Home already has there", () => {
    const moved = [
      { path: "MEMORY.md", content: "Carson likes short answers." },
      { path: "memory/projects.md", content: "Rulid runs on Asuna." },
    ];
    expect(homeMemoryMoveFiles(moved, [], "Carson11")).toEqual(moved);
    expect(homeMemoryMoveFiles(moved, [{ path: "MEMORY.md", content: "  " }], "Carson11")).toEqual(
      moved,
    );
    expect(
      homeMemoryMoveFiles(
        moved,
        [{ path: "MEMORY.md", content: "Asuna's own notes." }],
        "Carson11",
      ),
    ).toEqual([
      { path: "memory/from-carson11/MEMORY.md", content: "Carson likes short answers." },
      { path: "memory/from-carson11/projects.md", content: "Rulid runs on Asuna." },
    ]);
  });
});
