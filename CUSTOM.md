# The custom fork: how it is built

**Installing this fork REPLACES official T3 Code and shares its data.** It ships under T3
Code's name, app id and data folder. It is unofficial and not affiliated with T3 Tools. This
fork ships **latest upstream nightly + the commits on `custom`** as Windows x64 and
macOS desktop builds that auto-update from this fork's releases, an Android APK, and a
Linux x64 CLI archive (the server runtime, and the WSL backend in the Windows installer).
Every build's updater points at this fork, so the clients' "Update everything" action moves
servers to the custom release too.

## Branches

- `main`: pure mirror of `pingdotgg/t3code` main. Never commit to it; the pipeline force-updates it.
- `custom` (default branch): the upstream nightly tag plus our commits. Our commits are
  everything on `custom` that is not on upstream main. CI files live only in new files
  (`.github/workflows/custom-nightly.yml`, `custom-pr-checks.yml`,
  `stock-frontend-follow.yml`, this file), so rebases never conflict on them.

## Pull request checks

`.github/workflows/custom-pr-checks.yml` runs on every pull request to `custom`, on
GitHub-hosted `ubuntu-24.04` runners (free for this public repository, no secrets). It runs
format, lint, types, knip, the generated GraphQL and i18n checks, and the full test suites of
the packages the change affects (`.github/scripts/ci-changes.cjs`, the mapping
`check:changed` uses), split into parallel jobs. `Check` is the one status to read. It does
not build the apps or run the Rust or mobile native checks; the nightly builds the apps.
It has no push trigger, so the nightly's pushes to `custom` do not start it.

Let these runners do the full run. On a shared or small machine, run only quick local checks
before pushing: the test files you touched (`vp test run <files>`) and
`vp run check <paths of the touched packages>`. If you do run `check:changed`, always pass
the base, `vp run check:changed origin/custom`: without one it compares against upstream and
runs hundreds of test files.

## How the pipeline works

`.github/workflows/custom-nightly.yml` runs once a day (08:00 UTC). Pushing/merging to `custom`
(see [Shipping merges](#shipping-merges)) and manual dispatch (`workflow_dispatch` or the
`publish-custom-nightly` tag) still trigger builds immediately when needed:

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

The job also re-disables every workflow on the fork except the custom ones
(`custom-nightly.yml`, `custom-pr-checks.yml`, `stock-frontend.yml` and
`stock-frontend-follow.yml`), so inherited upstream workflows never run here.

## Stock frontend

The `stock-frontend` branch is a separate line: a stock nightly plus a small web layer, taken
forward by merge (`scripts/stock-frontend/README.md` on that branch). Its workflows live there.
`custom` carries only `.github/workflows/stock-frontend-follow.yml`, an hourly trigger that
starts the workflow of the same name on `stock-frontend`, because GitHub runs schedules only
from the default branch.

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

The app is T3 Code to the operating system: the same product name, app id
(`com.t3tools.t3code`, macOS bundle id, Windows AppUserModelID and NSIS GUID), install folder,
Electron profile (`t3code-v2`), `t3code://` scheme, `t3` CLI, background service, default home
`~/.t3` and `T3-Code-*` artifact names. It therefore installs over official T3 Code and reads
its data. Going back to official T3 Code is not supported (the fork numbers database
migrations differently, see above), so back up `~/.t3` before the first install.

The fork's own defaults are in `packages/shared/src/productIdentity.ts`: telemetry (product
analytics and relay tracing) is off unless `T3CODE_TELEMETRY_ENABLED=true`, and the update feed
is this repository even without `T3CODE_DESKTOP_UPDATE_REPOSITORY`.

## Installing

Once installed, desktop apps and the Linux server update themselves from this fork.

### Windows

Download `T3-Code-<version>-x64.exe` from the newest release and run it. SmartScreen warns
because it is unsigned: More info, then Run anyway.

### macOS

Download `T3-Code-<version>-arm64.dmg` (Apple silicon) or `-x64.dmg` (Intel) and drag the app to
Applications, replacing any T3 Code (Nightly). Once: open it, dismiss the "cannot verify"
dialog, then System Settings > Privacy & Security > Open Anyway (or run
`xattr -dr com.apple.quarantine "/Applications/T3 Code (Nightly).app"`).

### Linux (server)

Download `t3-<version>-linux-x64.tar.gz` from the newest release and install it as the
pinned runtime, then let it own the background service:

```bash
V=<version>
mkdir -p "$HOME/.t3/runtime/versions/$V"
tar -xzf "t3-$V-linux-x64.tar.gz" -C "$HOME/.t3/runtime/versions/$V" --strip-components=1
printf '%s\n' "$V" > "$HOME/.t3/runtime/versions/$V/.install-complete"
ln -sfn "$HOME/.t3/runtime/versions/$V/t3" "$HOME/.local/bin/t3"
"$HOME/.local/bin/t3" service install
```

`t3 update` from a terminal, or the desktop/web "Update everything" action, moves every
environment to the newest release; environments already on it are skipped. A server restored
from a stock install first needs the one-time archive install above.

### Android

Download `T3-Code-Custom-<version>-android-arm64.apk` on the phone and open it; allow
"Install unknown apps" for the browser or file manager when asked. It installs as
**T3 Code Preview** (`com.t3tools.t3code.preview`) next to the store app. Scan pairing QR
codes with the app's own scanner (the system camera opens the store app). Updates are manual:
install the newer APK over the old one; data is kept. No push notifications (no Firebase
config).

## Coming from C3 Code (Tots)

For a short time the fork shipped as a separate app, "C3 Code (Tots)"
(`io.github.carsonjf.c3code`, home `~/.c3`, profile `c3code`). Nothing below deletes or moves
any of its data.

**Which home opens.** With `T3CODE_HOME` unset, `~/.t3` opens, except that `~/.c3` opens when
it is the only one with state or its database was written more recently. State means a
database or `settings.json` in `userdata/`. The home is used where it is, never copied: keep
it, because its database records paths inside it. The other home stays on disk untouched; the
two cannot be merged. To open a specific one, set `T3CODE_HOME` to it and restart the app
(macOS: `launchctl setenv T3CODE_HOME "$HOME/.t3"`; Windows: `setx T3CODE_HOME
%USERPROFILE%\.t3`). Run only one server per home.

**Desktop: install T3 Code by hand once**, as under [Installing](#installing), then quit and
uninstall C3 Code (Tots). Uninstalling keeps the data. C3 Code's own updater offers the new
release but cannot turn itself into T3 Code: on macOS the install fails ("Desktop updater
install operation reported an error") and nothing changes; on Windows the downloaded installer
installs T3 Code as a separate app and leaves C3 Code in place.

**What may need pairing or signing in again.** Server pairings, linked machines and saved
settings live in the home, so they carry. A desktop's own saved sign-ins (connections to other
machines, the T3 Connect session) are encrypted per app: on Windows they normally carry; on
macOS and Linux an environment saved or re-paired in C3 Code shows "pair again".

**Linux server** installed from a C3 Code build: nothing to do. Its service sets
`T3CODE_HOME`, and updates keep that home.

**Android:** install the APK over the old one. The app id never changed, so data is kept.

## Signing keys

The macOS certificate and the Android keystore exist only in the repo secrets
(`CUSTOM_MAC_SIGNING_P12`/`_PASSWORD`, `CUSTOM_ANDROID_KEYSTORE`/`_PASSWORD`) and the
owner's offline backup. Keep the backup: with a new key, the installed Mac app stops
accepting updates and the APK no longer installs over the old one, so each needs a one-time
manual reinstall (Android: uninstall first, losing app data).
