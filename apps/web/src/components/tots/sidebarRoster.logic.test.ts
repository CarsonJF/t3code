import type { EnvironmentTot } from "@t3tools/client-runtime/tots";
import { DEFAULT_HOME_TOT, EnvironmentId, type Tot } from "@t3tools/contracts";
import { describe, expect, it } from "vite-plus/test";

import type { EnvironmentCompanion } from "../../state/companions";
import {
  addRosterPin,
  layoutDock,
  normalizeRosterPins,
  removeRosterPin,
  resolveRosterHeroes,
  totNewsCount,
} from "./sidebarRoster.logic";

const local = EnvironmentId.make("local");
const tot = (id: string): EnvironmentTot => ({
  environmentId: local,
  tot: { ...DEFAULT_HOME_TOT, id: id as Tot["id"], name: id },
});
const companion = (id: string) =>
  ({ environmentId: local, companion: { id, label: id } }) as unknown as EnvironmentCompanion;
const tile = (key: string, count = 0) => ({ key, count });
const keys = (tiles: ReadonlyArray<{ readonly key: string }>) => tiles.map((item) => item.key);

/** Width of `n` 32px tiles with 8px gaps. */
const width = (n: number, rule = false) => n * 32 + (n - 1) * 8 + (rule ? 16 : 0);

describe("layoutDock", () => {
  it("puts notified tiles first, highest count first, keeping their order on ties", () => {
    const layout = layoutDock(
      [tile("a"), tile("b", 1), tile("c"), tile("d", 2), tile("e", 1)],
      Number.POSITIVE_INFINITY,
    );
    expect(keys(layout.notified)).toEqual(["d", "b", "e"]);
    expect(keys(layout.quiet)).toEqual(["a", "c"]);
    expect(layout.hidden).toEqual([]);
  });

  it("folds only quiet tiles into the overflow and keeps the +N tile on the row", () => {
    const tiles = [
      tile("home"),
      tile("work", 2),
      tile("bob"),
      tile("cardinal", 1),
      tile("tubey", 1),
    ];
    const quiet = ["home", "bob", "q1", "q2", "q3", "q4"];
    const layout = layoutDock(
      [...tiles, ...quiet.slice(2).map((key) => tile(key))],
      // The 300px sidebar's shelf: three notified, the rule, two quiet and +N.
      260,
    );
    expect(keys(layout.notified)).toEqual(["work", "cardinal", "tubey"]);
    expect(keys(layout.quiet)).toEqual(["home", "bob"]);
    expect(keys(layout.hidden)).toEqual(["q1", "q2", "q3", "q4"]);
    expect(width(6, true)).toBeLessThanOrEqual(260);
  });

  it("never hides a notified tile, even when they alone overflow the shelf", () => {
    const layout = layoutDock([tile("a", 1), tile("b", 1), tile("c", 1), tile("quiet")], width(2));
    expect(keys(layout.notified)).toEqual(["a", "b", "c"]);
    expect(keys(layout.quiet)).toEqual([]);
    expect(keys(layout.hidden)).toEqual(["quiet"]);
  });

  it("shows every tile without +N when they fit", () => {
    const layout = layoutDock([tile("a"), tile("b"), tile("c")], width(3));
    expect(keys(layout.quiet)).toEqual(["a", "b", "c"]);
    expect(layout.hidden).toEqual([]);
  });

  it("matches the mockup's quiet dock: five tiles and +4 on a 300px sidebar", () => {
    const layout = layoutDock(
      Array.from({ length: 9 }, (_, index) => tile(`t${index}`)),
      260,
    );
    expect(layout.quiet).toHaveLength(5);
    expect(layout.hidden).toHaveLength(4);
  });
});

describe("normalizeRosterPins", () => {
  it("handles null, legacy single string, and deduplicates arrays", () => {
    expect(normalizeRosterPins(null)).toEqual([]);
    expect(normalizeRosterPins("")).toEqual([]);
    expect(normalizeRosterPins("local:work")).toEqual(["local:work"]);
    expect(normalizeRosterPins(["local:home", "local:work", "local:home", ""])).toEqual([
      "local:home",
      "local:work",
    ]);
  });
});

describe("resolveRosterHeroes", () => {
  const home = tot("home");
  const work = tot("work");
  const remoteHome: EnvironmentTot = {
    environmentId: EnvironmentId.make("remote"),
    tot: { ...DEFAULT_HOME_TOT, id: "home" as Tot["id"], name: "remote-home" },
  };

  it("defaults to Home, then to the first Tot, then to the first companion", () => {
    expect(resolveRosterHeroes([], [work, home], []).map((hero) => hero.key)).toEqual([
      "local:home",
    ]);
    expect(resolveRosterHeroes([], [work], []).map((hero) => hero.key)).toEqual(["local:work"]);
    expect(resolveRosterHeroes([], [], [companion("yui")]).map((hero) => hero.key)).toEqual([
      "companion:local:yui",
    ]);
    expect(resolveRosterHeroes([], [], [])).toEqual([]);
  });

  it("resolves multiple pins in order, scopes by environment, and falls back when all are gone", () => {
    expect(
      resolveRosterHeroes(
        ["local:work", "remote:home", "local:home"],
        [home, work, remoteHome],
        [],
      ).map((hero) => hero.key),
    ).toEqual(["local:work", "remote:home", "local:home"]);

    const mixed = resolveRosterHeroes(
      ["local:home", "companion:local:yui"],
      [home],
      [companion("yui")],
    );
    expect(mixed.map((hero) => `${hero.kind}:${hero.key}`)).toEqual([
      "tot:local:home",
      "companion:companion:local:yui",
    ]);

    expect(resolveRosterHeroes(["local:gone"], [home, work], []).map((hero) => hero.key)).toEqual([
      "local:home",
    ]);
  });

  it("adds and removes pins while never emptying the last pin", () => {
    expect(addRosterPin(["local:home"], "local:work")).toEqual(["local:home", "local:work"]);
    expect(addRosterPin(["local:home"], "local:home")).toEqual(["local:home"]);
    expect(removeRosterPin(["local:home", "local:work"], "local:home")).toEqual(["local:work"]);
    expect(removeRosterPin(["local:home"], "local:home")).toEqual(["local:home"]);
  });
});

describe("totNewsCount", () => {
  it("counts owned Needs-you items and an unseen reply", () => {
    expect(totNewsCount("idle", 0)).toBe(0);
    expect(totNewsCount("success", 0)).toBe(1);
    expect(totNewsCount("idle", 2)).toBe(2);
    expect(totNewsCount("success", 2)).toBe(3);
  });

  it("counts a request or failure once before the inbox lists it, and not twice after", () => {
    expect(totNewsCount("needs-you", 0)).toBe(1);
    expect(totNewsCount("needs-you", 1)).toBe(1);
    expect(totNewsCount("failure", 0)).toBe(1);
    expect(totNewsCount("sleep", 0)).toBe(0);
  });
});
