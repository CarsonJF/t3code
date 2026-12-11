# C3 Code (Tots): how the fork is built

C3 Code (Tots) is an unofficial fork of T3 Code, not affiliated with T3 Tools. This fork ships
**latest upstream nightly + the commits on `custom`** as Windows x64 and
macOS desktop builds that auto-update from this fork's releases, an Android APK, and a
Linux x64 CLI archive (the server runtime, and the WSL backend in the Windows installer).
Every build's updater points at this fork, so the clients' "Update everything" action moves
servers to the custom release too.

## Branches

- `main`: pure mirror of `pingdotgg/t3code` main. Never commit to it; the pipeline force-updates it.
- `custom` (default branch): the upstream nightly tag plus our commits. Our commits are
  everything on `custom` that is not on upstream main. CI files live only in new files
  (`.github/workflows/custom-nightly.yml`, this file), so rebases never conflict on them.

## How the pipeline works

`.github/workflows/custom-nightly.yml` runs every 3 hours, on every push to `custom` (see
[Shipping merges](#shipping-merges)), and on demand:

1. Finds the newest published upstream `v*-nightly.*` release and this fork's newest release
   built on it (`<that tag>-custom`, or `<that tag>.<N>-custom`). If `custom` has moved past
   that release's commit, it builds the next `.N` (below). Otherwise, if that release
   already has every platform (`nightly.yml`, `nightly-mac.yml`, an
   `.apk`, and the `t3-*-linux-x64.tar.gz` + `SHA256SUMS` pair), it stops. If it has only
   some, it rebuilds just the missing platforms at that release's commit and attaches them
   (no rebase). A release without the custom Linux CLI is rebuilt in full instead, so an
   old tag cannot publish an updater that still points at upstream.
2. Rebases our commits onto that tag (`git rebase --onto <tag> <old base>`), runs
   `vp run check:changed <tag>` (format, lint, knip, affected typecheck, tests beside our
   changes), then pushes `custom` with `--force-with-lease` and mirrors `main`. When the
   rebase changes nothing (a merge on the current tag), the commit is already on `custom`, so
   the same checks run in their own job beside the builds instead of before them.
3. Builds four platforms in parallel, independently, all with the release's version number
   and the T3 Connect repo variables (`T3CODE_CLERK_*`, `T3CODE_RELAY_URL`):
   - Windows: NSIS installer on `windows-latest`, update feed pointed at this fork
     (`T3CODE_DESKTOP_UPDATE_REPOSITORY`), `dev` telemetry, and this run's Linux CLI
     archive as the WSL runtime.
   - macOS: dmg + zip for arm64 and x64 on `macos-26`, same feed override, signed with the
     fork's self-signed certificate (secret `CUSTOM_MAC_SIGNING_P12`) so updates verify.
     Not notarized.
   - Android: `APP_VARIANT=preview` release APK (arm64) via `expo prebuild` + Gradle, OTA
     updates off, re-signed with the fork's keystore (secret `CUSTOM_ANDROID_KEYSTORE`).
   - Linux x64: the `t3` single-executable plus web client and resource monitor, packaged
     as `t3-<version>-linux-x64.tar.gz` with a `SHA256SUMS` asset. This is the server
     runtime and the WSL backend, so it carries the custom server commits; its updater is
     baked to read this fork's releases.
4. Publishes a prerelease with whatever built, only once the checks passed. A platform that failed is retried by the next
   scheduled run until a newer upstream nightly replaces the release. The release's CLI
   archive and `SHA256SUMS` are what `t3 update` and the clients' "Update everything" action
   download, and the baked release repository is this fork.

## Shipping merges

A merge to `custom` starts a run that waits 1 minute (so merges that land together build
once; a newer push replaces a run still queued), then ships `custom` as
`<upstream version>.<N>`, release tag `v<upstream version>.<N>-custom`: for example
`0.1.15-nightly.20261206.5825.1`, then `.2`. Semver orders that above the plain upstream
version and below the next upstream nightly, so the desktop, CLI and "Update everything"
updaters offer it; every parser of nightly versions accepts the optional `.N`
(`cliReleaseChannelOf`, `isNightlyDesktopVersion`, the web branding, and
`resolveDesktopUpdateChannel` in `scripts/build-desktop-artifact.ts`). The next upstream
nightly starts again without a suffix. The Android `versionCode` is
`(YYMMDD * 100 + run) * 10 + N`, with `N` capped at 9.

The run is a full one (rebase onto the same tag, which changes nothing, then checks beside
the builds, publish), roughly 20 to 30 minutes after the merge; Android is the slowest
build, and its native compiles and Gradle tasks are cached between runs. If `custom` is already at the newest
release's commit, the run stops in seconds. The pipeline's own pushes to `custom` (rebase and
budget commits, committed by `github-actions[bot]`) do not start a run. If a merge lands while
a run is rebasing onto a new upstream tag, that run publishes nothing and the merge's run
builds both.

Any failure opens (or comments on) one issue titled `custom-nightly failed`; a later run
with no failed build closes it. A conflicted rebase is aborted, so `custom` is never pushed
half-rebased. Pushes use the `CUSTOM_NIGHTLY_DEPLOY_KEY` secret (a write deploy key), because
`GITHUB_TOKEN` cannot push commits that touch workflow files.

The job also re-disables every other workflow on the fork, so inherited upstream
workflows never run here.

## Pause / resume

    gh workflow disable custom-nightly.yml -R CarsonJF/t3code
    gh workflow enable custom-nightly.yml -R CarsonJF/t3code

Run now: `gh workflow run custom-nightly.yml -R CarsonJF/t3code` (add `-f force=true` to
rebuild the newest existing release in place, keeping its version, `-f upstream_tag=v...` to
pick a tag). A dispatch still queued when a merge arrives is replaced by the merge's run. Without `gh` auth, push a
throwaway tag instead — it checks out `custom` and runs the same pipeline:
`git push -f origin HEAD:publish-custom-nightly` (or `git tag -f publish-custom-nightly &&
git push -f origin publish-custom-nightly`). If the macOS job fails with "not acquired by
Runner", arm64 runners are out of capacity: rerun with `-f mac_runner=macos-15-intel`.

## Resolving a rebase conflict

    git fetch upstream --tags && git fetch origin
    git switch custom && git reset --hard origin/custom
    git rebase --onto <upstream tag from the issue> $(git merge-base HEAD upstream/main)
    # fix conflicts, git add, git rebase --continue
    git push --force-with-lease origin custom
    gh workflow run custom-nightly.yml -R CarsonJF/t3code

### Migration ids

Fork migrations keep the id they shipped with, forever. Installed databases record each
migration as `<id>, <name>`, and the migrator runs only ids above the highest recorded one,
so renumbering a migration that already shipped breaks every existing database. That is how
the `.4941` custom build failed: it moved `ScheduledTaskCreatedByTot` from 99 to 101, and
every database that had recorded 99 refused to start.

- 99 is `ScheduledTaskCreatedByTot`, 113 is `ScheduledTaskModelPinned`, 122 is
  `ScheduledTaskPrecheck`, 123 is `TotObjectives` and 124 is `ScheduledTaskReadOnly`.
  Upstream's migrations 99 to 111 sit one id higher here (upstream 099 is our 100, and so on);
  upstream 112 to 119 sit two higher; from upstream 120 on they sit five higher
  (upstream 120 `PeerLinkReachabilityErrors` is our 125). When a rebase
  brings a new upstream migration, rename
  its file and manifest entry to its id here, append it after ours, and update any test that
  names its id.
- Every migration from 99 on must be idempotent (`IF NOT EXISTS`, a column check, or a
  drop and rebuild). Startup and the update preflight rewind a history recorded in another
  order (stock upstream, or the `.4941` custom build) and replay it in ours; see
  `withoutReorderedMigrations` in `apps/server/src/persistence/Migrations.ts`.
- A new fork migration takes the next id after the last one in the manifest, and upstream
  migrations that land after it shift one id further. Update the offset above when that
  happens, and keep the new migration idempotent.
- `Migrations.test.ts` holds the regression cases for these histories; keep them passing.

## Identity

Everything that would collide with an official T3 Code install is set in
`packages/shared/src/productIdentity.ts` (plus the preview variant in
`apps/mobile/app.config.ts` and the literals in `apps/desktop/scripts/electron-launcher.mjs`), so a
rebase touches few lines:

- Name "C3 Code (Tots)", app id `io.github.carsonjf.c3code` (macOS bundle id, Windows
  AppUserModelID and NSIS GUID), package name `c3code` (Windows install folder and updater cache),
  Electron profile `c3code`, and artifacts named `C3-Code-*`.
- Default T3 home `~/.c3`, so the fork never migrates an official install's database with its
  renumbered migrations. `T3CODE_HOME` overrides it.
- Telemetry (product analytics and relay tracing) is off unless `T3CODE_TELEMETRY_ENABLED=true`.
- The update feed defaults to this repository even without `T3CODE_DESKTOP_UPDATE_REPOSITORY`.

Kept on purpose, so they are shared with T3 Code:

- The `t3code://` desktop scheme and the Android preview ids (`com.t3tools.t3code.preview`,
  `t3code-preview`): T3 Connect's sign-in allowlist (upstream's Clerk) names them. With both
  apps installed, an OS-level `t3code://` link opens whichever registered last.
- The `t3` CLI, its `t3code.service` / `com.t3tools.t3code.service` background service and the
  default port 3773 (the desktop scans upward when it is taken). Run one T3-family background
  service per machine.
- `@t3tools/*` package names, which keep rebases cheap.

A profile from an earlier build of this fork (or from T3 Code) seeds the new `c3code` one
once, on every platform: `Local State` and `Preferences` are copied from the newest of
`t3code-v2`, `T3 Code (Alpha)` and `t3code`, only while the new profile has no `Local State`
of its own, and Chromium databases are never copied. On Windows that carries the safeStorage
key, so saved sign-ins keep decrypting. On macOS and Linux the key lives in the Keychain or
keyring under the old app's name, so it does not carry; see the migration contract below.
Local Storage is imported from V1 profiles as before.

## Installing

### Windows

Download `C3-Code-<version>-x64.exe` from the newest release and run it. It installs as
**C3 Code (Tots)** next to any official T3 Code. SmartScreen warns because it is unsigned: More
info, then Run anyway. From then on the app updates from this fork's releases.

### macOS

Download `C3-Code-<version>-arm64.dmg` (Apple silicon) or `-x64.dmg` (Intel) and drag the app to
Applications; it sits next to an official T3 Code. Once: open it, dismiss the "cannot verify"
dialog, then System Settings > Privacy & Security > Open Anyway (or run
`xattr -dr com.apple.quarantine "/Applications/C3 Code (Tots).app"`). After that it
auto-updates from this fork.

### Linux (server)

Download `t3-<version>-linux-x64.tar.gz` from the newest release and install it as the
pinned runtime, then let it own the background service:

```bash
V=<version>
mkdir -p "$HOME/.c3/runtime/versions/$V"
tar -xzf "t3-$V-linux-x64.tar.gz" -C "$HOME/.c3/runtime/versions/$V" --strip-components=1
printf '%s\n' "$V" > "$HOME/.c3/runtime/versions/$V/.install-complete"
ln -sfn "$HOME/.c3/runtime/versions/$V/t3" "$HOME/.local/bin/t3"
"$HOME/.local/bin/t3" service install
```

From then on the server follows this fork's nightly releases. `t3 update` from a terminal,
or the desktop/web "Update everything" action, moves every environment to the newest
release; environments already on it are skipped. A server restored from a stock install
first needs the one-time archive install above.

### Upgrading from a build before the rename

Builds before C3 Code (Tots) used `~/.t3` as the T3 home, the same folder as T3 Code. The
renamed build adopts that home in place (never a copy) when `T3CODE_HOME` is unset, `~/.c3`
holds no state yet (no `userdata/settings.json` or `userdata/statev2.sqlite`, in `userdata/`
or `dev/`), and `~/.t3` is provably a fork home: it has `tots/`, `avatars/` or
`userdata/thread-groups-history.json`, or its `statev2.sqlite` (in `userdata/` or `dev/`)
records a fork-only migration
(`FORK_ONLY_MIGRATION_NAMES` in `packages/shared/src/productIdentity.ts`, read read-only by
`forkHomeDatabase.ts`). A stock upstream home records none of those, so it is never adopted;
a fresh empty `~/.c3` left by a first launch does not block adoption, and a `~/.c3` with real
state always wins. `T3CODE_HOME` overrides everything. The Windows and macOS apps install as
a new app next to the old one; uninstall "T3 Code (Nightly)" once the new one shows your
threads (uninstalling keeps the data).

#### Migration contract

What carries over automatically:

- The adopted home itself: settings, the database (threads, Tots, groups, schedules), and
  the host identity files pairing depends on (environment id, host signing key, peer-link
  credentials). Because the home is used in place, not cloned, machines linked to this one
  stay linked, and this machine's links to pre-rename fork builds keep working: the wire
  protocol did not change with the rename. Run one T3-family server per home at a time; two
  apps sharing one adopted home would present one identity twice.
- The Electron profile preferences above, and on Windows the safeStorage key inside
  `Local State`, so connection-catalog tokens and the T3 Connect sign-in decrypt as before.
- Every saved environment stays listed even when its sign-in cannot be read: each catalog
  save also writes a secret-free `connection-catalog.routes.json` next to the encrypted
  catalog (targets, profiles, pinned and disabled ids; credentials and relay tokens are
  emptied), backfilled on the first successful read. When the catalog cannot be decrypted
  under the current app identity, the store serves those routes (or, for catalogs saved
  before routes existed, the routes in the legacy `saved-environments.json` registry) with
  no credentials, after preserving the undecryptable catalog as a `.undecryptable` backup.

What needs one action from the user:

- On macOS and Linux, sign-ins in the old Electron profile (connection-catalog tokens, the
  T3 Connect session) are tied to the old app's Keychain/keyring entry and cannot be read by
  the renamed app. Each affected environment shows as disconnected with a "pair again"
  prompt instead of disappearing: pair it again with a new pairing link from that host, and
  sign in to T3 Connect again. Links _to_ an upgraded machine are unaffected, because they
  depend on the home's host identity, not on the Electron profile.
- If neither a routes file nor a legacy registry names an environment (a catalog saved
  before routes existed, with no registry), add it again from its host as usual.

What never carries:

- Chromium databases, cookies and caches (the V1 Local Storage import excepted, as before),
  and Keychain/keyring secrets issued to the old app identity.
- A home copied or cloned to a second folder while the old app still runs: two copies of
  one host identity invalidate pairing. Adopt in place, or stop the old app first.

### Android

Download `C3-Code-Tots-<version>-android-arm64.apk` on the phone and open it; allow
"Install unknown apps" for the browser or file manager when asked. It installs as
**C3 Code (Tots)** (`com.t3tools.t3code.preview`) next to the store app, so pair it again
and sign in to T3 Connect again. Scan pairing QR codes with the app's own scanner (the
system camera opens the store app). Updates are manual: install the newer APK over the old
one; data is kept. No push notifications (no Firebase config).

## Signing keys

The macOS certificate and the Android keystore exist only in the repo secrets
(`CUSTOM_MAC_SIGNING_P12`/`_PASSWORD`, `CUSTOM_ANDROID_KEYSTORE`/`_PASSWORD`) and the
owner's offline backup. Keep the backup: with a new key, the installed Mac app stops
accepting updates and the APK no longer installs over the old one, so each needs a one-time
manual reinstall (Android: uninstall first, losing app data).
