import * as Effect from "effect/Effect";

// The fork ships under T3 Code's identity: installing it replaces an official install and shares
// its data. These are the few defaults where it differs, kept in one file so rebases stay cheap.

/** Product analytics and relay tracing stay off unless `T3CODE_TELEMETRY_ENABLED=true`. */
export const TELEMETRY_ON_BY_DEFAULT = false;
/** Where packaged builds look for updates when the build sets no repository. */
export const UPDATE_REPOSITORY = "CarsonJF/t3code";

/** Written while the fork was briefly a separate "C3 Code" app; never written now. */
const C3_HOME_DIR_NAME = ".c3";
const DATABASE_FILES = ["statev2.sqlite", "statev2.sqlite-wal", "state.sqlite"];

/**
 * `~/.t3`, unless `~/.c3` is the only home with state, or the one used more recently. The home is
 * used in place, never copied or moved: its host identity must stay with one server, and the
 * database records absolute paths into it. Nothing in the other home is touched.
 */
export const resolveDefaultHomeDir = Effect.fn("productIdentity.resolveDefaultHomeDir")(function* <
  E,
  R,
>(input: {
  readonly homeDirectory: string;
  readonly joinPath: (first: string, ...segments: string[]) => string;
  /** Modification time in milliseconds, or undefined when the file does not exist. */
  readonly modifiedAt: (path: string) => Effect.Effect<number | undefined, E, R>;
}) {
  /** When the home's database was last written; 0 with only settings, undefined with neither. */
  const lastUsed = Effect.fnUntraced(function* (home: string) {
    let newest: number | undefined;
    for (const name of DATABASE_FILES) {
      const time = yield* input.modifiedAt(input.joinPath(home, "userdata", name));
      if (time !== undefined) newest = Math.max(newest ?? 0, time);
    }
    if (newest !== undefined) return newest;
    const settings = yield* input.modifiedAt(input.joinPath(home, "userdata", "settings.json"));
    return settings === undefined ? undefined : 0;
  });

  const home = input.joinPath(input.homeDirectory, ".t3");
  const c3Home = input.joinPath(input.homeDirectory, C3_HOME_DIR_NAME);
  const c3 = yield* lastUsed(c3Home);
  if (c3 === undefined) return home;
  const t3 = yield* lastUsed(home);
  return t3 === undefined || c3 > t3 ? c3Home : home;
});
