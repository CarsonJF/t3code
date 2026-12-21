# Stock frontend

Carson's custom frontend for stock T3 Code desktop builds. It is upstream's web app at a stock nightly tag, plus a small layer.

The layer lives in `apps/web/src/custom/`, with a few hook lines in `AppSidebarLayout`, `Sidebar`, `SidebarThreadRow`, `SidebarThreadGroup`, `ChatView`, `index.css`, and the `/tots` route. It adds:

- **Tots pane:** a **Tots** entry above the thread list opens the Tots web app (Tots Core on Asuna) at `/tots`, embedded with `?embed=1`.
- **Tot faces:** Tot faces appear on sidebar thread rows. They come from Tots Core's read-only roster and faces API, with a sidebar token the Tots pane hands over after you pair it once.
- **Progress board:** the **December videos** board at the top of the sidebar is read from `Mods/NeoForge/2026-12/progress.json` in NestorWork on Carson11. To point it at another file, edit `apps/web/src/custom/config.ts`.
- **Status bar at the bottom:**
  - left: the machine, how many threads are working there, and a new-thread button;
  - right: weekly allowance left and context used for the open thread, then CPU, memory and disk, then Agents and running/waiting counts.
- **Thread groups:** with **Settings → Labs → Thread groups** and **Group color background** on, a group's name also takes its icon's colour. Inside a group, threads that are working or waiting on you come first.

Every piece reads stock T3 APIs or Tots Core. None of it needs fork-only server code. New copy uses `gt`, but the translation catalogs are left alone to keep rebases cheap, so the layer shows English in every locale.

## Install on a desktop

The build must match the desktop's version (**About T3 Code**). The scripts read the installed version and download the release `stock-frontend-v<version>`.

- **Windows (Carson11):** `powershell -ExecutionPolicy Bypass -File install-frontend.ps1 -Register`
- **macOS:** `bash install-frontend.sh --register`

`-Register` and `--register` also run the script at logon and every hour. When the desktop updates, the next run fetches the matching build. If that build is not out yet, the old one stays.

Then do this once in the desktop: **View → Use Custom Frontend…**, paste the folder path, and choose **Trust and Use**.

- Windows: `C:\Users\<you>\.t3\custom-frontend\current`
- macOS: `~/.t3/custom-frontend/current`

**View → Restore Bundled Frontend** switches back. `-Unregister` and `--unregister` remove the hourly task.

## Build and release

`.github/workflows/stock-frontend.yml` runs on every pull request to `stock-frontend` and on every push to it:

- checks the changed files (format, lint, types);
- runs `apps/web/src/custom` unit tests;
- builds `apps/web` and uploads the zip.

A push also publishes, or replaces, the prerelease `stock-frontend-v<version>`, where `<version>` is the stock nightly tag named in `scripts/stock-frontend/BASE`.

## Follow a new stock nightly

`stock-frontend` takes new nightlies by **merge**, never by rebase, so it never needs a force-push.

`.github/workflows/stock-frontend-follow.yml` does this on its own. It merges the newest stock nightly, updates `BASE`, runs the same checks and the build, then pushes, and the build for that version is published. On a conflict, a failed check or a refused push it opens an issue `stock-frontend could not follow v<version>` and pushes nothing.

- **Schedule:** GitHub runs schedules only from the default branch (`custom`). Until the workflow is also there, start it from **Actions → Stock frontend follow → Run workflow** on `stock-frontend`.
- **Workflow changes:** with only the job token, GitHub refuses a push that changes `.github/workflows`, and many nightlies do. Add a fine-grained token with **Contents** and **Workflows** write on this repository as the secret `STOCK_FRONTEND_FOLLOW_TOKEN`. Without it, those nightlies need the manual steps below.

By hand:

```sh
git fetch upstream --tags
git checkout stock-frontend && git pull
git merge --no-edit v<new version>     # resolve conflicts keeping the layer's intent
echo v<new version> > scripts/stock-frontend/BASE && git commit -am "chore: follow v<new version>"
vp i
vp run check $(git diff --name-only --diff-filter=d v<new version> HEAD -- apps/web packages)
git push
```

The push publishes the build for that version. Desktops pick it up within the hour.
