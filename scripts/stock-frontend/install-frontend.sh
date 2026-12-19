#!/usr/bin/env bash
# Installs or updates Carson's custom T3 frontend for the T3 Code desktop installed on this Mac.
#
# Reads the installed desktop's version, downloads the matching build from the CarsonJF/t3code
# release "stock-frontend-v<version>", checks its SHA-256 and copies it into
# ~/.t3/custom-frontend/current, writing index.html last so the desktop reloads once. When no
# build exists for that version yet, the current one is kept.
#
# Point the desktop at the folder once: View > Use Custom Frontend..., paste the folder path,
# Trust and Use. View > Restore Bundled Frontend switches back.
#
#   install-frontend.sh                 install or update now
#   install-frontend.sh --register      also run at login and hourly (launchd agent)
#   install-frontend.sh --unregister    remove that agent
#   install-frontend.sh --version V     install the build for version V
set -euo pipefail

REPO="CarsonJF/t3code"
ROOT="$HOME/.t3/custom-frontend"
CURRENT="$ROOT/current"
LABEL="com.carsonjf.t3-custom-frontend"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
VERSION=""
REGISTER=0

while [ $# -gt 0 ]; do
  case "$1" in
    --register) REGISTER=1 ;;
    --unregister)
      launchctl bootout "gui/$(id -u)" "$PLIST" 2>/dev/null || true
      rm -f "$PLIST"
      echo "Removed the $LABEL agent."
      exit 0
      ;;
    --version) VERSION="$2"; shift ;;
    *) echo "Unknown option: $1" >&2; exit 2 ;;
  esac
  shift
done

if [ "$REGISTER" = 1 ]; then
  mkdir -p "$ROOT" "$(dirname "$PLIST")"
  script="$ROOT/install-frontend.sh"
  [ "$(cd "$(dirname "$0")" && pwd)/$(basename "$0")" = "$script" ] || cp "$0" "$script"
  chmod +x "$script"
  cat > "$PLIST" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key><array><string>/bin/bash</string><string>$script</string></array>
  <key>RunAtLoad</key><true/>
  <key>StartInterval</key><integer>3600</integer>
  <key>StandardOutPath</key><string>$ROOT/update.log</string>
  <key>StandardErrorPath</key><string>$ROOT/update.log</string>
</dict></plist>
PLIST
  launchctl bootout "gui/$(id -u)" "$PLIST" 2>/dev/null || true
  launchctl bootstrap "gui/$(id -u)" "$PLIST"
  echo "Registered $LABEL (at login and hourly)."
fi

desktop_version() {
  for app in "/Applications/T3 Code (Nightly).app" "/Applications/T3 Code.app" \
    "$HOME/Applications/T3 Code (Nightly).app" "$HOME/Applications/T3 Code.app"; do
    [ -d "$app" ] || continue
    local v
    v="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$app/Contents/Info.plist" 2>/dev/null || true)"
    if [[ "$v" =~ ^[0-9]+\.[0-9]+\.[0-9]+-(nightly|preview)\.[0-9]{8}\.[0-9]+$ ]]; then
      echo "$v"
      return 0
    fi
    # Fall back to the asar's package.json, which keeps the full version.
    v="$(LC_ALL=C grep -a -o -m1 -E '"version": *"[0-9]+\.[0-9]+\.[0-9]+-(nightly|preview)\.[0-9]{8}\.[0-9]+"' \
      "$app/Contents/Resources/app.asar" 2>/dev/null | head -n1 | sed -E 's/.*"([^"]+)"$/\1/')"
    if [ -n "$v" ]; then
      echo "$v"
      return 0
    fi
  done
  echo "Could not find an installed T3 Code nightly desktop." >&2
  return 1
}

[ -n "$VERSION" ] || VERSION="$(desktop_version)"
TAG="stock-frontend-v$VERSION"
ZIP="t3-frontend-$VERSION.zip"
BASE="https://github.com/$REPO/releases/download/$TAG"

if [ -f "$CURRENT/.version" ] && [ "$(cat "$CURRENT/.version")" = "$VERSION" ] && [ "$REGISTER" = 0 ]; then
  echo "Frontend $VERSION is already installed."
  exit 0
fi

WORK="$(mktemp -d "${TMPDIR:-/tmp}/t3-frontend.XXXXXX")"
trap 'rm -rf "$WORK"' EXIT
if ! curl -fsSL -o "$WORK/$ZIP" "$BASE/$ZIP" || ! curl -fsSL -o "$WORK/SHA256SUMS" "$BASE/SHA256SUMS"; then
  echo "No frontend build for $VERSION yet; keeping the current one."
  exit 0
fi
expected="$(grep -F "$ZIP" "$WORK/SHA256SUMS" | awk '{print $1}' | head -n1)"
actual="$(shasum -a 256 "$WORK/$ZIP" | awk '{print $1}')"
if [ -z "$expected" ] || [ "$expected" != "$actual" ]; then
  echo "Checksum mismatch for $ZIP." >&2
  exit 1
fi

mkdir -p "$WORK/dist" "$CURRENT"
unzip -q "$WORK/$ZIP" -d "$WORK/dist"
[ -f "$WORK/dist/index.html" ] || { echo "$ZIP has no index.html." >&2; exit 1; }

# Assets first, index.html last: the desktop reloads when index.html changes.
rsync -a --exclude /index.html "$WORK/dist/" "$CURRENT/"
cp "$WORK/dist/index.html" "$CURRENT/index.html"
printf '%s' "$VERSION" > "$CURRENT/.version"

# Old hashed assets stay a day, for a window that has not reloaded yet.
(cd "$CURRENT" && find . -type f ! -name .version -mtime +1 -print) | while read -r file; do
  [ -e "$WORK/dist/$file" ] || rm -f "$CURRENT/$file"
done

echo "Installed frontend $VERSION in $CURRENT"
