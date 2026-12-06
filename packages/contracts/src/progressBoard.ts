import * as Schema from "effect/Schema";

import { EnvironmentId, ProjectId, TrimmedNonEmptyString } from "./baseSchemas.ts";

/** A JSON file inside the project's folder, relative to it, such as `progress.json`. */
export const ProgressBoardPath = TrimmedNonEmptyString.check(Schema.isMaxLength(1024)).check(
  Schema.makeFilter((path) =>
    /^(?:[/\\]|[A-Za-z]:)/.test(path) || path.split(/[/\\]/).includes("..")
      ? "The progress board path must be relative to the project's folder and stay inside it."
      : true,
  ),
);
export type ProgressBoardPath = typeof ProgressBoardPath.Type;

export const ProgressBoardTitle = TrimmedNonEmptyString.check(Schema.isMaxLength(80));

/** The JSON file the sidebar's Progress section reads, on the environment that owns the project. */
export const ProgressBoardSettings = Schema.Struct({
  environmentId: EnvironmentId,
  projectId: ProjectId,
  path: ProgressBoardPath,
  title: Schema.optionalKey(ProgressBoardTitle),
  /** Hidden from the sidebar but kept, so Settings can show it again without retyping. */
  hidden: Schema.optionalKey(Schema.Boolean),
});
export type ProgressBoardSettings = typeof ProgressBoardSettings.Type;

export const ProgressBoardMcpSetInput = Schema.Struct({
  environmentId: Schema.optional(
    EnvironmentId.annotate({
      description: "Environment that owns the project. Omit for this one.",
    }),
  ),
  projectId: ProjectId,
  path: Schema.NullOr(
    ProgressBoardPath.annotate({
      description:
        "Project-relative JSON file: an array of `{id, title, percent, stage?, updated?, threadId?}`. null removes the board.",
    }),
  ),
  title: Schema.optional(ProgressBoardTitle),
});
export type ProgressBoardMcpSetInput = typeof ProgressBoardMcpSetInput.Type;

export const ProgressBoardMcpSetResult = Schema.Struct({
  progressBoard: Schema.NullOr(ProgressBoardSettings),
});
export type ProgressBoardMcpSetResult = typeof ProgressBoardMcpSetResult.Type;
