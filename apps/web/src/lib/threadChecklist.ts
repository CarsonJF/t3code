// A thread's checklist is a hand-edited Markdown file (BUGS.md). Items are grouped by their
// `## Open`, `## Fixed, please verify` and `## Done` headings, not by their checkboxes, and every
// change rewrites only the lines of the one item it moves, so the rest stays byte for byte.

export type ChecklistSection = "open" | "verify" | "done";

/** Canonical order, used when a missing section has to be created. */
const SECTION_ORDER: ReadonlyArray<ChecklistSection> = ["open", "verify", "done"];

const SECTION_HEADING: Readonly<Record<ChecklistSection, string>> = {
  open: "## Open",
  verify: "## Fixed, please verify",
  done: "## Done",
};

export interface ChecklistItem {
  readonly section: ChecklistSection;
  /** The first line after its checkbox, exactly as written; it identifies the item. */
  readonly text: string;
  /** Indented lines under the item, as written. */
  readonly continuation: ReadonlyArray<string>;
}

export interface Checklist {
  readonly items: Readonly<Record<ChecklistSection, ReadonlyArray<ChecklistItem>>>;
  /** The first URL on the `Doc:` line, if there is one. */
  readonly docUrl: string | null;
}

export type ChecklistChange =
  | {
      readonly kind: "move";
      readonly from: ChecklistSection;
      readonly to: ChecklistSection;
      readonly text: string;
    }
  | { readonly kind: "add"; readonly text: string };

interface Line {
  readonly text: string;
  /** "\r\n", "\n" or "" for a last line without one. */
  readonly eol: string;
}

interface ParsedItem extends ChecklistItem {
  /** Index of the item's first line. */
  readonly start: number;
  /** Index after its last continuation line. */
  readonly end: number;
}

interface ParsedSection {
  readonly heading: number;
  /** Index of the next heading of level 1 or 2, or the line count. */
  readonly end: number;
}

interface Parsed {
  readonly lines: ReadonlyArray<Line>;
  readonly eol: string;
  readonly sections: Partial<Record<ChecklistSection, ParsedSection>>;
  readonly items: ReadonlyArray<ParsedItem>;
}

const ITEM = /^([-*+][ \t]+\[)([ xX])(\][ \t]?)(.*)$/;
const SECTION_BOUNDARY = /^#{1,2}(?:[ \t]|$)/;
const CONTINUATION = /^[ \t]+\S/;

function splitLines(contents: string): Line[] {
  const lines: Line[] = [];
  const pattern = /\r\n|\n/g;
  let start = 0;
  for (let match = pattern.exec(contents); match !== null; match = pattern.exec(contents)) {
    lines.push({ text: contents.slice(start, match.index), eol: match[0] });
    start = match.index + match[0].length;
  }
  if (start < contents.length || lines.length === 0) {
    lines.push({ text: contents.slice(start), eol: "" });
  }
  return lines;
}

function joinLines(lines: ReadonlyArray<Line>): string {
  return lines.map((line) => line.text + line.eol).join("");
}

function sectionOfHeading(text: string): ChecklistSection | null {
  const match = /^##[ \t]+(.*?)[ \t#]*$/.exec(text);
  if (!match) return null;
  const name = match[1]!
    .toLowerCase()
    .replace(/[^a-z ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (name === "open") return "open";
  if (name === "fixed please verify") return "verify";
  if (name === "done") return "done";
  return null;
}

function parse(contents: string): Parsed {
  const lines = splitLines(contents);
  const crlf = lines.filter((line) => line.eol === "\r\n").length;
  const lf = lines.filter((line) => line.eol === "\n").length;
  const eol = crlf > lf ? "\r\n" : "\n";
  const sections: Partial<Record<ChecklistSection, ParsedSection>> = {};
  const items: ParsedItem[] = [];
  let current: { readonly section: ChecklistSection; readonly heading: number } | null = null;
  const close = (end: number) => {
    if (current && sections[current.section] === undefined) {
      sections[current.section] = { heading: current.heading, end };
    }
  };
  let index = 0;
  while (index < lines.length) {
    const text = lines[index]!.text;
    if (SECTION_BOUNDARY.test(text)) {
      close(index);
      const section = sectionOfHeading(text);
      // A repeated heading's items stay where they are, unread.
      current = section && sections[section] === undefined ? { section, heading: index } : null;
      index += 1;
      continue;
    }
    const item = current ? ITEM.exec(text) : null;
    if (current && item) {
      let end = index + 1;
      while (end < lines.length && CONTINUATION.test(lines[end]!.text)) end += 1;
      items.push({
        section: current.section,
        text: item[4]!,
        continuation: lines.slice(index + 1, end).map((line) => line.text),
        start: index,
        end,
      });
      index = end;
      continue;
    }
    index += 1;
  }
  close(lines.length);
  return { lines, eol, sections, items };
}

const URL_PATTERN = /https?:\/\/[^\s<>()[\]]+/;

function docUrlOf(lines: ReadonlyArray<Line>): string | null {
  for (const line of lines) {
    const doc = /^\s*Doc:(.*)$/i.exec(line.text);
    if (!doc) continue;
    // A Markdown link's target comes before any bare URL in its label.
    const link = /\]\((https?:\/\/[^\s)]+)\)/.exec(doc[1]!);
    return link?.[1] ?? URL_PATTERN.exec(doc[1]!)?.[0] ?? null;
  }
  return null;
}

export function parseChecklist(contents: string): Checklist {
  const parsed = parse(contents);
  const pick = (section: ChecklistSection) =>
    parsed.items
      .filter((item) => item.section === section)
      .map(({ section, text, continuation }) => ({ section, text, continuation }));
  return {
    items: { open: pick("open"), verify: pick("verify"), done: pick("done") },
    docUrl: docUrlOf(parsed.lines),
  };
}

function isBlank(line: Line | undefined) {
  return line !== undefined && line.text.trim() === "";
}

/**
 * Inserts `block` at `index`. A file whose last line has no line break keeps ending without one:
 * the line before the insertion gains the break and the block's last line goes without.
 */
function insertLines(lines: Line[], index: number, block: ReadonlyArray<string>, eol: string) {
  const atEnd = index === lines.length;
  const previous = lines[index - 1];
  const endsWithoutBreak = atEnd && previous !== undefined && previous.eol === "";
  if (endsWithoutBreak) lines[index - 1] = { ...previous, eol };
  const inserted = block.map((text, position) => ({
    text,
    eol: endsWithoutBreak && position === block.length - 1 ? "" : eol,
  }));
  lines.splice(index, 0, ...inserted);
}

/** Lines of an item with its checkbox set for `section`; nothing else on them changes. */
function itemLines(
  item: Pick<ParsedItem, "text" | "continuation">,
  source: string,
  to: ChecklistSection,
) {
  const match = ITEM.exec(source)!;
  const mark = to === "done" ? (match[2] === " " ? "x" : match[2]!) : " ";
  return [`${match[1]}${mark}${match[3]}${item.text}`, ...item.continuation];
}

function appendToSection(
  parsed: Parsed,
  lines: Line[],
  section: ChecklistSection,
  block: ReadonlyArray<string>,
) {
  // Files that put items right under their headings get no blank line there either.
  const gap = Object.values(parsed.sections).some((known) =>
    ITEM.test(lines[known.heading + 1]?.text ?? ""),
  )
    ? []
    : [""];
  const existing = parsed.sections[section];
  if (existing) {
    const last = parsed.items.filter((item) => item.section === section).at(-1);
    if (last) {
      insertLines(lines, last.end, block, parsed.eol);
      return;
    }
    let index = existing.heading + 1;
    const blankAfterHeading = isBlank(lines[index]);
    if (blankAfterHeading) index += 1;
    const lead = blankAfterHeading ? [] : gap;
    // The first item keeps a blank line between it and the heading after it.
    const trail = index < lines.length && !isBlank(lines[index]) ? [""] : [];
    insertLines(lines, index, [...lead, ...block, ...trail], parsed.eol);
    return;
  }
  // A missing section goes after the canonical sections before it, or before the ones after it.
  const order = SECTION_ORDER.indexOf(section);
  const before = SECTION_ORDER.slice(0, order)
    .map((name) => parsed.sections[name])
    .filter((value) => value !== undefined)
    .at(-1);
  const after = SECTION_ORDER.slice(order + 1)
    .map((name) => parsed.sections[name])
    .find((value) => value !== undefined);
  const index = before?.end ?? after?.heading ?? lines.length;
  const lead = index > 0 && !isBlank(lines[index - 1]) ? [""] : [];
  const trail = index < lines.length && !isBlank(lines[index]) ? [""] : [];
  insertLines(
    lines,
    index,
    [...lead, SECTION_HEADING[section], ...gap, ...block, ...trail],
    parsed.eol,
  );
}

/**
 * Applies one change to freshly read contents. Returns null when the item to move is no longer
 * where it was, so the caller can show the file as it is now.
 */
export function applyChecklistChange(contents: string, change: ChecklistChange): string | null {
  const parsed = parse(contents);
  const lines = [...parsed.lines];
  if (change.kind === "add") {
    const text = change.text.replace(/\s*[\r\n]+\s*/g, " ").trim();
    if (text === "") return null;
    appendToSection(parsed, lines, "open", [`- [ ] ${text}`]);
    return joinLines(lines);
  }
  const item = parsed.items.find(
    (candidate) => candidate.section === change.from && candidate.text === change.text,
  );
  if (!item || change.from === change.to) return null;
  const moved = itemLines(item, lines[item.start]!.text, change.to);
  // A removed last line takes its missing line break with it, so the file's ending stays as it was.
  const removedLast =
    item.end === lines.length && item.start > 0 && lines[item.end - 1]!.eol === "";
  lines.splice(item.start, item.end - item.start);
  if (removedLast) lines[item.start - 1] = { ...lines[item.start - 1]!, eol: "" };
  appendToSection(parse(joinLines(lines)), lines, change.to, moved);
  return joinLines(lines);
}
