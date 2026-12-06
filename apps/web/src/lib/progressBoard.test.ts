import { describe, expect, it } from "vite-plus/test";

import { parseProgressBoard } from "./progressBoard";

describe("parseProgressBoard", () => {
  it("reads every field of a well-formed board", () => {
    expect(
      parseProgressBoard(
        JSON.stringify([
          {
            id: "01",
            title: "Everything is reversed",
            percent: 40,
            stage: "Recording",
            updated: "2026-12-06",
            threadId: "tot-launched:work-bot:mcp:700b2845",
          },
          { id: "02", title: "Translate items", percent: 0 },
        ]),
      ),
    ).toEqual([
      {
        id: "01",
        title: "Everything is reversed",
        percent: 40,
        stage: "Recording",
        updated: "2026-12-06",
        threadId: "tot-launched:work-bot:mcp:700b2845",
        environmentId: null,
      },
      {
        id: "02",
        title: "Translate items",
        percent: 0,
        stage: null,
        updated: null,
        threadId: null,
        environmentId: null,
      },
    ]);
  });

  it("clamps and rounds percent, and reads numeric strings", () => {
    const rows = parseProgressBoard(
      JSON.stringify([
        { id: "a", title: "Over", percent: 140 },
        { id: "b", title: "Under", percent: -5 },
        { id: "c", title: "Fraction", percent: 33.6 },
        { id: "d", title: "String", percent: "75" },
      ]),
    );
    expect(rows?.map((row) => row.percent)).toEqual([100, 0, 34, 75]);
  });

  it("skips entries it cannot show and keeps the rest", () => {
    const rows = parseProgressBoard(
      JSON.stringify([
        null,
        "a string",
        [1, 2],
        { id: "no-title", percent: 10 },
        { id: "blank-title", title: "  ", percent: 10 },
        { id: "no-percent", title: "No percent" },
        { id: "nan", title: "Not a number", percent: "soon" },
        { id: "ok", title: "Kept", percent: 50, stage: 7, threadId: "" },
        { id: "ok", title: "Duplicate id", percent: 60 },
        { title: "No id", percent: 20 },
      ]),
    );
    expect(rows).toEqual([
      {
        id: "ok",
        title: "Kept",
        percent: 50,
        stage: null,
        updated: null,
        threadId: null,
        environmentId: null,
      },
      {
        id: "No id",
        title: "No id",
        percent: 20,
        stage: null,
        updated: null,
        threadId: null,
        environmentId: null,
      },
    ]);
  });

  it("is null for a file that is not a JSON array", () => {
    expect(parseProgressBoard("")).toBeNull();
    expect(parseProgressBoard("{ not json")).toBeNull();
    expect(parseProgressBoard(JSON.stringify({ videos: [] }))).toBeNull();
  });

  it("reads the machine of a thread on another environment", () => {
    const [row] = parseProgressBoard(
      JSON.stringify([{ id: "1", title: "Linked", percent: 5, threadId: "t", environmentId: "e" }]),
    )!;
    expect(row).toMatchObject({ threadId: "t", environmentId: "e" });
  });

  it("reads a file saved with a byte order mark", () => {
    expect(parseProgressBoard(`﻿[{"id":"1","title":"BOM","percent":5}]`)).toHaveLength(1);
  });
});
