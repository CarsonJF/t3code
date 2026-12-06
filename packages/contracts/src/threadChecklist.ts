import * as Schema from "effect/Schema";

import { CommandId, ThreadId, TrimmedNonEmptyString } from "./baseSchemas.ts";

/** A checklist file inside the thread's workspace, relative to its folder, such as `docs/BUGS.md`. */
export const ThreadChecklistPath = TrimmedNonEmptyString.check(Schema.isMaxLength(1024)).check(
  Schema.makeFilter((path) =>
    /^(?:[/\\]|[A-Za-z]:)/.test(path) || path.split(/[/\\]/).includes("..")
      ? "The checklist path must be relative to the thread's workspace and stay inside it."
      : true,
  ),
);
export type ThreadChecklistPath = typeof ThreadChecklistPath.Type;

export const ThreadChecklistMcpSetInput = Schema.Struct({
  threadId: Schema.optional(ThreadId),
  path: Schema.NullOr(
    ThreadChecklistPath.annotate({
      description:
        "Workspace-relative Markdown file with `## Open`, `## Fixed, please verify` and `## Done` sections. null detaches.",
    }),
  ),
});
export type ThreadChecklistMcpSetInput = typeof ThreadChecklistMcpSetInput.Type;

export const ThreadChecklistMcpSetResult = Schema.Struct({
  threadId: ThreadId,
  commandId: CommandId,
  checklistPath: Schema.NullOr(ThreadChecklistPath),
});
export type ThreadChecklistMcpSetResult = typeof ThreadChecklistMcpSetResult.Type;
