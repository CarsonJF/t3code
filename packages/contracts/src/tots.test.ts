import { describe, expect, it } from "@effect/vitest";
import * as Schema from "effect/Schema";

import { ProjectId } from "./baseSchemas.ts";

import { ServerSettings, ServerSettingsPatch, ClientSettingsSchema } from "./settings.ts";
import {
  DEFAULT_HOME_TOT,
  isQuietTotThread,
  isTotWorkerMessage,
  parseTotLaunchedThreadId,
  parseTotThreadId,
  TOT_FACE_ACTION,
  Tot,
  TotAvatar,
  TotId,
  totLaunchedThreadId,
  totSlug,
  totAvatarStyleOf,
  totThreadId,
  totAskDecision,
  totWatchReportsOf,
  type Tot as TotRecord,
} from "./tots.ts";

const yui = TotId.make("yui");
const decodeServerSettings = Schema.decodeSync(ServerSettings);
const decodeClientSettings = Schema.decodeSync(ClientSettingsSchema);
const decodeTot = Schema.decodeSync(Tot);

describe("totSlug", () => {
  it("turns a name into a stable id", () => {
    expect(totSlug("Cardinal Systems")).toBe("cardinal-systems");
    expect(totSlug("  Work! ")).toBe("work");
    expect(totSlug("!!!")).toBeNull();
    expect(totSlug("a".repeat(40))?.length).toBe(32);
  });
});

describe("Tot thread ids", () => {
  it("round-trips a Tot's own thread id", () => {
    expect(parseTotThreadId(totThreadId(yui, "x1"))).toBe("yui");
    expect(parseTotThreadId("tot-launched:yui:c1")).toBeNull();
    expect(parseTotThreadId("thread:abc")).toBeNull();
  });

  it("round-trips a thread a Tot launched", () => {
    expect(parseTotLaunchedThreadId(totLaunchedThreadId(yui, "c1"))).toBe("yui");
    expect(parseTotLaunchedThreadId(totThreadId(yui, "x1"))).toBeNull();
  });
});

describe("TOT_FACE_ACTION", () => {
  it("maps every Tot state to its BoopFace action", () => {
    expect(TOT_FACE_ACTION).toEqual({
      idle: "idle",
      working: "waiting-spin",
      "needs-you": "wary",
      success: "success",
      failure: "failure",
      sleep: "sleep",
    });
  });
});

describe("Tot settings", () => {
  it("starts with Home and keeps Tots out of client settings patches", () => {
    expect(decodeServerSettings({}).tots).toEqual([DEFAULT_HOME_TOT]);
    expect("tots" in ServerSettingsPatch.fields).toBe(false);
  });

  it("animates Tot avatars by default on each client", () => {
    expect(decodeClientSettings({}).animateTotAvatars).toBe(true);
    expect(decodeClientSettings({}).totThemeEffects).toBe(true);
  });

  it("treats a Tot saved before watch reports as launched", () => {
    const saved = decodeTot({
      id: yui,
      name: "Yui",
      avatar: { color: "#0A7EA4" },
      scope: "all",
      instructions: "",
      projectId: null,
      threadId: null,
      modelSelection: null,
      watchAll: false,
      watches: [],
    });
    expect(saved.watchReports).toBeUndefined();
    expect(totWatchReportsOf(saved)).toBe("launched");
    expect(totWatchReportsOf({ watchReports: "explicit" })).toBe("explicit");
    expect(totWatchReportsOf({ watchReports: "off" })).toBe("off");
  });
});

describe("Tot accessories", () => {
  const decodeAvatar = Schema.decodeUnknownSync(TotAvatar);

  it("lets a face wear each accessory once, with its own color", () => {
    expect(
      decodeAvatar({
        color: "#0A7EA4",
        accessories: [
          { kind: "cardinal.top-hat" },
          { kind: "cardinal.glasses", color: "#262b33" },
          { kind: "cardinal.halo", color: "#F4C84B" },
        ],
      }),
    ).toEqual({
      color: "#0A7EA4",
      accessories: [
        { kind: "cardinal.top-hat" },
        { kind: "cardinal.glasses", color: "#262b33" },
        { kind: "cardinal.halo", color: "#F4C84B" },
      ],
    });
  });

  it("takes an id this build does not know, so a newer catalog needs no release", () => {
    const unknown = { kind: "cardinal.storm-cloud", color: "#94A3B8" };
    expect(decodeAvatar({ color: "#0A7EA4", accessories: [unknown] }).accessories).toEqual([
      unknown,
    ]);
  });

  it("still decodes the bare kinds older Tots saved", () => {
    expect(
      decodeAvatar({ color: "#0A7EA4", accessories: [{ kind: "top-hat" }, { kind: "glasses" }] })
        .accessories,
    ).toEqual([{ kind: "top-hat" }, { kind: "glasses" }]);
  });

  it("keeps accessories off a face that has none", () => {
    expect(decodeAvatar({ color: "#0A7EA4" })).toEqual({ color: "#0A7EA4" });
    expect(decodeAvatar({ color: "#0A7EA4", accessories: [] }).accessories).toEqual([]);
  });

  it("carries accessories through a Tot", () => {
    const saved = decodeTot({
      id: yui,
      name: "Yui",
      avatar: { color: "#0A7EA4", accessories: [{ kind: "cardinal.glasses" }] },
      scope: "all",
      instructions: "",
      projectId: null,
      threadId: null,
      modelSelection: null,
      watchAll: false,
      watches: [],
    });
    expect(saved.avatar.accessories).toEqual([{ kind: "cardinal.glasses" }]);
  });

  it("refuses a fourth accessory, a malformed id or a color that is not hex", () => {
    const four = ["top-hat", "glasses", "halo", "cardinal.crown"].map((kind) => ({ kind }));
    expect(() => decodeAvatar({ color: "#0A7EA4", accessories: four })).toThrow();
    for (const kind of [
      "Cardinal.Top-Hat",
      "cardinal..hat",
      "cardinal.top-hat-",
      "-cardinal",
      "",
    ]) {
      expect(() => decodeAvatar({ color: "#0A7EA4", accessories: [{ kind }] })).toThrow();
    }
    expect(() =>
      decodeAvatar({ color: "#0A7EA4", accessories: [{ kind: "cardinal.halo", color: "gold" }] }),
    ).toThrow();
  });
});

describe("Tot avatar styles", () => {
  const decodeAvatar = Schema.decodeUnknownSync(TotAvatar);

  it("decodes a face saved before styles unchanged, and draws it as BoopFace", () => {
    const saved = { color: "#0A7EA4", shape: "flower", antenna: true } as const;
    expect(decodeAvatar(saved)).toEqual(saved);
    expect(totAvatarStyleOf(decodeAvatar(saved))).toBe("boopface");
  });

  it("carries the open-bot look with its own parameters", () => {
    const face = {
      color: "#16A34A",
      skin: 301,
      style: "open-bot",
      openBot: { figure: "watering-can", material: "fluffy", depth: 9, eyeColor: "#f8fafc" },
    } as const;
    expect(decodeAvatar(face)).toEqual(face);
    expect(totAvatarStyleOf(face)).toBe("open-bot");
  });

  it("takes every open-bot finish", () => {
    for (const material of ["flat", "fluffy", "glass", "soft", "galaxy"] as const) {
      const face = { color: "#0A7EA4", style: "open-bot", openBot: { figure: "mug", material } };
      expect(decodeAvatar(face)).toEqual(face);
    }
  });

  it("falls back to BoopFace when open-bot is chosen without a figure, or only stored", () => {
    expect(totAvatarStyleOf({ color: "#0A7EA4", style: "open-bot" })).toBe("boopface");
    expect(totAvatarStyleOf({ color: "#0A7EA4", openBot: { figure: "mug" } })).toBe("boopface");
  });

  it("refuses an unknown style, a depth out of range, a bad figure id or eye color", () => {
    for (const face of [
      { color: "#0A7EA4", style: "pixel" },
      { color: "#0A7EA4", openBot: { figure: "mug", depth: 15 } },
      { color: "#0A7EA4", openBot: { figure: "mug", depth: 2.5 } },
      { color: "#0A7EA4", openBot: { figure: "Mug Cup" } },
      { color: "#0A7EA4", openBot: { figure: "mug", material: "metal" } },
      { color: "#0A7EA4", openBot: { figure: "mug", eyeColor: "black" } },
    ]) {
      expect(() => decodeAvatar(face)).toThrow();
    }
  });
});

describe("isQuietTotThread", () => {
  const tots = (enabled: boolean): ReadonlyArray<TotRecord> => [
    {
      ...DEFAULT_HOME_TOT,
      id: yui,
      name: "Yui",
      projectId: ProjectId.make("project:yui"),
      threadId: enabled ? totThreadId(yui, "n") : null,
    },
  ];

  it("quiets threads an enabled Tot launched", () => {
    expect(isQuietTotThread("tot-launched:yui:c", tots(true))).toBe(true);
    expect(isQuietTotThread("tot-launched:yui:c", tots(false))).toBe(false);
  });

  it("quiets any Tot-launched thread on a server that does not host Tots", () => {
    expect(isQuietTotThread("tot-launched:yui:c", null)).toBe(true);
    expect(isQuietTotThread("tot-launched:yui:c", [DEFAULT_HOME_TOT])).toBe(true);
    expect(isQuietTotThread("tot-launched:home:c", [DEFAULT_HOME_TOT])).toBe(true);
    expect(isQuietTotThread("thread:x", null)).toBe(false);
  });
});

describe("isTotWorkerMessage", () => {
  const worker = totLaunchedThreadId(yui, "command-1");
  const yuiThread = totThreadId(yui, "current");
  const fromAgent = { createdBy: "agent", creationSource: "mcp" };

  it("is true for the launching Tot's message, here or over a link", () => {
    expect(isTotWorkerMessage(worker, { ...fromAgent, senderThreadId: yuiThread })).toBe(true);
    expect(
      isTotWorkerMessage(worker, { ...fromAgent, linkedSender: { threadId: yuiThread } }),
    ).toBe(true);
    expect(isTotWorkerMessage(worker, fromAgent)).toBe(true);
  });

  it("is false for people, the server, other Tots, and threads no Tot launched", () => {
    expect(
      isTotWorkerMessage(worker, {
        createdBy: "user",
        creationSource: "web",
        senderThreadId: yuiThread,
      }),
    ).toBe(false);
    expect(isTotWorkerMessage(worker, { createdBy: "agent", creationSource: "server" })).toBe(
      false,
    );
    expect(
      isTotWorkerMessage(worker, {
        ...fromAgent,
        senderThreadId: totThreadId(TotId.make("home"), "current"),
      }),
    ).toBe(false);
    expect(isTotWorkerMessage("thread:plain", { ...fromAgent, senderThreadId: yuiThread })).toBe(
      false,
    );
  });
});

describe("totAskDecision", () => {
  const tot = {
    whoCanAsk: [
      { origin: "discord", id: "*", mode: "read-only" },
      { origin: "discord", id: "111", mode: "full" },
      { origin: "webhook", id: "hook", mode: "ask" },
    ],
  } as const;

  it.each([
    [
      { origin: "discord", id: "111" },
      { kind: "allow", restriction: undefined },
    ],
    [
      { origin: "discord", id: "222" },
      { kind: "allow", restriction: "read-only" },
    ],
    [
      { origin: "webhook", id: "hook" },
      { kind: "allow", restriction: "ask" },
    ],
    [{ origin: "webhook", id: "other" }, { kind: "refuse" }],
    [{ origin: "tot", id: "111" }, { kind: "refuse" }],
  ] as const)("decides %o", (caller, expected) => {
    expect(totAskDecision(tot, caller)).toEqual(expected);
  });

  it("refuses everyone outside when the list is empty", () => {
    expect(totAskDecision({ whoCanAsk: [] }, { origin: "tot", id: "home" })).toEqual({
      kind: "refuse",
    });
  });

  it.each([
    [
      { origin: "tot", id: "home" },
      { kind: "allow", restriction: undefined },
    ],
    [
      { origin: "linked", id: "env" },
      { kind: "allow", restriction: undefined },
    ],
    [
      { origin: "webhook", id: "hook" },
      { kind: "allow", restriction: undefined },
    ],
    [{ origin: "discord", id: "111" }, { kind: "refuse" }],
    [{ origin: "companion", id: "phone" }, { kind: "refuse" }],
    [{ origin: "agent", id: "thread:x" }, { kind: "refuse" }],
  ] as const)("a Tot from before the list decides %o by the defaults", (caller, expected) => {
    expect(totAskDecision({}, caller)).toEqual(expected);
  });

  it.each([
    [{}, { kind: "allow", restriction: undefined }],
    [
      { whoCanAsk: [{ origin: "tot", id: "*", mode: "ask" }] },
      { kind: "allow", restriction: "ask" },
    ],
    [
      {
        whoCanAsk: [
          { origin: "tot", id: "*", mode: "full" },
          { origin: "agent", id: "thread:x", mode: "read-only" },
        ],
      },
      { kind: "allow", restriction: "read-only" },
    ],
    [{ whoCanAsk: [{ origin: "linked", id: "*", mode: "full" }] }, { kind: "refuse" }],
  ] as const)("trusts an own-project agent thread like a Tot under %o", (tot, expected) => {
    const caller = { origin: "agent", id: "thread:x" } as const;
    expect(totAskDecision(tot, caller, { ownProject: true })).toEqual(expected);
  });

  it("decodes a Tot saved before the list existed", () => {
    const decoded = decodeTot(DEFAULT_HOME_TOT);
    expect(decoded.whoCanAsk).toBeUndefined();
  });
});
