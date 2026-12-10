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
// Folders only this fork writes, so an official T3 Code home is never adopted.
const FORK_HOME_MARKERS = ["tots", "avatars"];

/** `~/.c3`, unless only a pre-rename fork home (`~/.t3` with fork state) exists. */
export const resolveDefaultHomeDir = Effect.fn("productIdentity.resolveDefaultHomeDir")(function* <
  E,
  R,
>(input: {
  readonly homeDirectory: string;
  readonly joinPath: (first: string, ...segments: string[]) => string;
  readonly exists: (path: string) => Effect.Effect<boolean, E, R>;
}) {
  const home = input.joinPath(input.homeDirectory, DEFAULT_HOME_DIR_NAME);
  if (yield* input.exists(home)) return home;
  const preRename = input.joinPath(input.homeDirectory, PRE_RENAME_HOME_DIR_NAME);
  for (const marker of FORK_HOME_MARKERS) {
    if (yield* input.exists(input.joinPath(preRename, marker))) return preRename;
  }
  return home;
});
/** Product analytics and relay tracing stay off unless `T3CODE_TELEMETRY_ENABLED=true`. */
export const TELEMETRY_ON_BY_DEFAULT = false;
/** Where packaged builds look for updates when the build sets no repository. */
export const UPDATE_REPOSITORY = "CarsonJF/t3code";
