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
/** Where packaged builds look for updates when the build sets no repository. */
export const UPDATE_REPOSITORY = "CarsonJF/t3code";
