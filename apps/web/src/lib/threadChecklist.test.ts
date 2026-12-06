import { describe, expect, it } from "vite-plus/test";

import { applyChecklistChange, parseChecklist } from "./threadChecklist";

// Shaped like the real BUGS.md files: title, Doc line, instructions, then the three sections.
const BUGS = [
  "# Bugs and open items (03)",
  "",
  "Doc: [t.0](https://docs.google.com/document/d/1AbC_xyz/edit?tab=t.0) | mirror: `doc\\doc.md`",
  "",
  "Agents: add items under Open. Move an item to *Fixed, please verify* when you think it works;",
  "Carson moves it to Done.  Keep each item to one line.",
  "",
  "## Open",
  "",
  "- [ ] XP bar flickers at `854x480` (see https://example.com/clip?t=3)",
  "- [ ] `custom_xp.json` ignores `multiplier: 0`? check (and log) it",
  "  Repro: start a new world, open the config, set it to 0.",
  "  Then: kill a zombie.",
  "- [ ] Title screen text overlaps   the logo",
  "",
  "## Notes",
  "",
  "- [ ] not a tracked item",
  "",
  "## Fixed, please verify",
  "",
  "- [ ] Orb pickup sound plays twice",
  "- [ ] Level-up toast shows **twice** [sic]",
  "",
  "## Done",
  "",
].join("\n");

const crlf = (text: string) => text.replaceAll("\n", "\r\n");

describe("parseChecklist", () => {
  it("groups items by section heading and keeps their text as written", () => {
    const checklist = parseChecklist(BUGS);
    expect(checklist.items.open.map((item) => item.text)).toEqual([
      "XP bar flickers at `854x480` (see https://example.com/clip?t=3)",
      "`custom_xp.json` ignores `multiplier: 0`? check (and log) it",
      "Title screen text overlaps   the logo",
    ]);
    expect(checklist.items.open[1]!.continuation).toEqual([
      "  Repro: start a new world, open the config, set it to 0.",
      "  Then: kill a zombie.",
    ]);
    // Both are `- [ ]`: the heading, not the checkbox, says they are waiting for a check.
    expect(checklist.items.verify.map((item) => item.text)).toEqual([
      "Orb pickup sound plays twice",
      "Level-up toast shows **twice** [sic]",
    ]);
    expect(checklist.items.done).toEqual([]);
    expect(checklist.docUrl).toBe("https://docs.google.com/document/d/1AbC_xyz/edit?tab=t.0");
  });

  it("reads CRLF files the same way", () => {
    expect(parseChecklist(crlf(BUGS))).toEqual(parseChecklist(BUGS));
  });

  it("has no doc link without a Doc line", () => {
    expect(parseChecklist("# Bugs\n\n## Open\n- [ ] a\n").docUrl).toBeNull();
  });
});

describe("applyChecklistChange", () => {
  it("ticks an Open item into Done, with its continuation lines", () => {
    const after = applyChecklistChange(BUGS, {
      kind: "move",
      from: "open",
      to: "done",
      text: "`custom_xp.json` ignores `multiplier: 0`? check (and log) it",
    })!;
    expect(after).toBe(
      BUGS.replace(
        "- [ ] `custom_xp.json` ignores `multiplier: 0`? check (and log) it\n  Repro: start a new world, open the config, set it to 0.\n  Then: kill a zombie.\n",
        "",
      ) +
        "\n- [x] `custom_xp.json` ignores `multiplier: 0`? check (and log) it\n  Repro: start a new world, open the config, set it to 0.\n  Then: kill a zombie.\n",
    );
  });

  it("unticks a Done item back to the end of Open", () => {
    const ticked = applyChecklistChange(BUGS, {
      kind: "move",
      from: "open",
      to: "done",
      text: "XP bar flickers at `854x480` (see https://example.com/clip?t=3)",
    })!;
    const unticked = applyChecklistChange(ticked, {
      kind: "move",
      from: "done",
      to: "open",
      text: "XP bar flickers at `854x480` (see https://example.com/clip?t=3)",
    })!;
    // Back at the end of Open; Done keeps the blank line under its heading.
    expect(unticked).toBe(
      BUGS.replace(
        "- [ ] XP bar flickers at `854x480` (see https://example.com/clip?t=3)\n",
        "",
      ).replace(
        "- [ ] Title screen text overlaps   the logo\n",
        "- [ ] Title screen text overlaps   the logo\n- [ ] XP bar flickers at `854x480` (see https://example.com/clip?t=3)\n",
      ) + "\n",
    );
  });

  it("verifies a fixed item into Done and rejects one back into Open", () => {
    const verified = applyChecklistChange(BUGS, {
      kind: "move",
      from: "verify",
      to: "done",
      text: "Orb pickup sound plays twice",
    })!;
    expect(verified).toBe(
      BUGS.replace("- [ ] Orb pickup sound plays twice\n", "") +
        "\n- [x] Orb pickup sound plays twice\n",
    );

    const rejected = applyChecklistChange(BUGS, {
      kind: "move",
      from: "verify",
      to: "open",
      text: "Level-up toast shows **twice** [sic]",
    })!;
    expect(rejected).toBe(
      BUGS.replace("- [ ] Level-up toast shows **twice** [sic]\n", "").replace(
        "- [ ] Title screen text overlaps   the logo\n",
        "- [ ] Title screen text overlaps   the logo\n- [ ] Level-up toast shows **twice** [sic]\n",
      ),
    );
  });

  it("adds an item to the end of Open without escaping it", () => {
    const text = "Crash when `854x480` + [brackets] *stars* https://x.y/z?a=1&b=2";
    expect(applyChecklistChange(BUGS, { kind: "add", text: `  ${text}\n` })).toBe(
      BUGS.replace(
        "- [ ] Title screen text overlaps   the logo\n",
        `- [ ] Title screen text overlaps   the logo\n- [ ] ${text}\n`,
      ),
    );
    expect(applyChecklistChange(BUGS, { kind: "add", text: "  \n" })).toBeNull();
  });

  it("keeps CRLF line endings on every line, including moved and new ones", () => {
    const after = applyChecklistChange(crlf(BUGS), {
      kind: "move",
      from: "open",
      to: "done",
      text: "`custom_xp.json` ignores `multiplier: 0`? check (and log) it",
    })!;
    expect(after.replaceAll("\r\n", "")).not.toContain("\n");
    expect(after).toBe(
      crlf(
        applyChecklistChange(BUGS, {
          kind: "move",
          from: "open",
          to: "done",
          text: "`custom_xp.json` ignores `multiplier: 0`? check (and log) it",
        })!,
      ),
    );
    const added = applyChecklistChange(crlf(BUGS), { kind: "add", text: "New one" })!;
    expect(added).toBe(crlf(applyChecklistChange(BUGS, { kind: "add", text: "New one" })!));
  });

  it("returns null when the item is no longer in that section", () => {
    expect(
      applyChecklistChange(BUGS, { kind: "move", from: "open", to: "done", text: "Gone" }),
    ).toBeNull();
    // Same text, other section: a hand edit already moved it.
    expect(
      applyChecklistChange(BUGS, {
        kind: "move",
        from: "open",
        to: "done",
        text: "Orb pickup sound plays twice",
      }),
    ).toBeNull();
  });

  it("creates missing sections in Open, Fixed, Done order", () => {
    const onlyVerify = "# Bugs\r\n\r\nIntro.\r\n\r\n## Fixed, please verify\r\n\r\n- [ ] a\r\n";
    expect(applyChecklistChange(onlyVerify, { kind: "add", text: "b" })).toBe(
      "# Bugs\r\n\r\nIntro.\r\n\r\n## Open\r\n\r\n- [ ] b\r\n\r\n## Fixed, please verify\r\n\r\n- [ ] a\r\n",
    );
    expect(
      applyChecklistChange(onlyVerify, { kind: "move", from: "verify", to: "done", text: "a" }),
    ).toBe("# Bugs\r\n\r\nIntro.\r\n\r\n## Fixed, please verify\r\n\r\n## Done\r\n\r\n- [x] a\r\n");
    const noSections = "# Bugs and open items (01)\nDoc: none yet";
    expect(applyChecklistChange(noSections, { kind: "add", text: "first" })).toBe(
      "# Bugs and open items (01)\nDoc: none yet\n\n## Open\n\n- [ ] first",
    );
  });

  it("puts the first item of an empty section between its heading and the next one", () => {
    const empty = "## Open\n\n## Fixed, please verify\n\n- [ ] a\n\n## Done\n";
    expect(applyChecklistChange(empty, { kind: "add", text: "b" })).toBe(
      "## Open\n\n- [ ] b\n\n## Fixed, please verify\n\n- [ ] a\n\n## Done\n",
    );
    expect(
      applyChecklistChange(empty, { kind: "move", from: "verify", to: "done", text: "a" }),
    ).toBe("## Open\n\n## Fixed, please verify\n\n\n## Done\n\n- [x] a\n");
  });

  it("leaves unknown sections and their checkboxes alone", () => {
    const after = applyChecklistChange(BUGS, { kind: "add", text: "x" })!;
    expect(after).toContain("## Notes\n\n- [ ] not a tracked item\n");
    expect(parseChecklist(BUGS).items.open.map((item) => item.text)).not.toContain(
      "not a tracked item",
    );
  });
});
