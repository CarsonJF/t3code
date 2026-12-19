import type { EnvironmentThreadShell } from "@t3tools/client-runtime/state/models";
import { describe, expect, it } from "vite-plus/test";

import { liveFirstWithinGroups } from "./groupOrder";

const thread = (id: string, group: string | null, waiting = false) =>
  ({
    id,
    group: group === null ? null : { id: group, name: group },
    hasPendingApprovals: false,
    hasPendingUserInput: waiting,
    pendingSubagentRequest: null,
    runtime: null,
    latestRun: null,
  }) as unknown as EnvironmentThreadShell;

const ids = (threads: ReadonlyArray<EnvironmentThreadShell>) => threads.map((t) => t.id);

describe("liveFirstWithinGroups", () => {
  it("lifts waiting threads to the top of their group only", () => {
    const threads = [
      thread("a", null),
      thread("g1", "g"),
      thread("g2", "g"),
      thread("g3", "g", true),
      thread("h1", "h"),
      thread("h2", "h", true),
      thread("b", null, true),
    ];
    expect(ids(liveFirstWithinGroups(threads))).toEqual(["a", "g3", "g1", "g2", "h2", "h1", "b"]);
  });

  it("returns the same list when nothing moves", () => {
    const threads = [thread("g1", "g", true), thread("g2", "g"), thread("a", null)];
    expect(liveFirstWithinGroups(threads)).toBe(threads);
  });
});
