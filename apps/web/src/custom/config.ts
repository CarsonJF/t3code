// Carson's own setup. Stock T3 has no server setting for these; change them here and rebuild.

export interface ProgressBoardConfig {
  readonly environmentId: string;
  readonly projectId: string;
  /** Relative to the project's folder. */
  readonly path: string;
  readonly title: string;
}

/** NestorWork on Carson11. */
export const PROGRESS_BOARD: ProgressBoardConfig = {
  environmentId: "3609843f-1ff8-430e-8e02-2e99be7d8844",
  projectId: "5eee1e46-fb17-470f-ac8b-a38473d43b4e",
  path: "Mods/NeoForge/2026-12/progress.json",
  // oxlint-disable-next-line t3code/no-untranslated-copy -- the board's own name, data like a project name
  title: "December videos",
};

/** The Tots web app on Asuna, reached over Tailscale. */
export const TOTS_URL = "http://100.66.179.9:8795/";
