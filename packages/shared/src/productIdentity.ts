import * as Effect from "effect/Effect";

// C3 Code (Tots) is an unofficial fork of T3 Code. These are the names and identifiers that
// would otherwise collide with an official install, kept in one file so rebases stay cheap.
export const PRODUCT_BASE_NAME = "C3 Code";
export const PRODUCT_STAGE_LABEL = "Tots";
export const PRODUCT_DISPLAY_NAME = `${PRODUCT_BASE_NAME} (${PRODUCT_STAGE_LABEL})`;
/** Bundle id, Windows AppUserModelID and (hashed) NSIS GUID of the packaged desktop app. */
export const DESKTOP_APP_ID = "io.github.carsonjf.c3code";
/** Electron profile directory under the OS app-data folder. */
export const DESKTOP_USER_DATA_DIR_NAME = "c3code";
/** Default T3 home under the user's home directory; T3CODE_HOME overrides it. */
export const DEFAULT_HOME_DIR_NAME = ".c3";
const PRE_RENAME_HOME_DIR_NAME = ".t3";
// Paths only this fork writes, so an official T3 Code home is never adopted by them alone.
const FORK_HOME_MARKERS = [["tots"], ["avatars"], ["userdata", "thread-groups-history.json"]];
// A first launch can leave an empty home behind; only these make one worth keeping.
const HOME_STATE_FILES = [
  ["userdata", "settings.json"],
  ["userdata", "statev2.sqlite"],
  ["dev", "settings.json"],
  ["dev", "statev2.sqlite"],
];
/** Migrations only this fork records. Every fork database since migration 99 holds one. */
export const FORK_ONLY_MIGRATION_NAMES: ReadonlyArray<string> = [
  "ScheduledTaskCreatedByTot",
  "ScheduledTaskModelPinned",
  "ScheduledTaskPrecheck",
  "TotObjectives",
  "ScheduledTaskReadOnly",
];

/**
 * `~/.c3`, unless it holds no state yet and `~/.t3` is a pre-rename fork home. The old home is
 * used in place, never copied: its environment id, signing key and peer-link credentials must
 * stay with exactly one running server, or linked machines see one identity twice.
 */
export const resolveDefaultHomeDir = Effect.fn("productIdentity.resolveDefaultHomeDir")(function* <
  E,
  R,
>(input: {
  readonly homeDirectory: string;
  readonly joinPath: (first: string, ...segments: string[]) => string;
  readonly exists: (path: string) => Effect.Effect<boolean, E, R>;
  /** Whether the database records one of FORK_ONLY_MIGRATION_NAMES; false when unreadable. */
  readonly recordsForkMigrations: (databasePath: string) => Effect.Effect<boolean, E, R>;
}) {
  const home = input.joinPath(input.homeDirectory, DEFAULT_HOME_DIR_NAME);
  for (const segments of HOME_STATE_FILES) {
    if (yield* input.exists(input.joinPath(home, ...segments))) return home;
  }
  const preRename = input.joinPath(input.homeDirectory, PRE_RENAME_HOME_DIR_NAME);
  for (const segments of FORK_HOME_MARKERS) {
    if (yield* input.exists(input.joinPath(preRename, ...segments))) return preRename;
  }
  for (const subdir of ["userdata", "dev"]) {
    const database = input.joinPath(preRename, subdir, "statev2.sqlite");
    if ((yield* input.exists(database)) && (yield* input.recordsForkMigrations(database))) {
      return preRename;
    }
  }
  return home;
});
/** Product analytics and relay tracing stay off unless `T3CODE_TELEMETRY_ENABLED=true`. */
export const TELEMETRY_ON_BY_DEFAULT = false;
/** Where packaged builds look for updates when the build sets no repository. */
export const UPDATE_REPOSITORY = "CarsonJF/t3code";
