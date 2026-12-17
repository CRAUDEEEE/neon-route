#!/bin/sh
# Builds the Windows/Linux launcher packages. Usage: package.sh <electron-win.zip> <electron-linux.zip> <outdir>
# Layout: "Neon Route/" = Neon Route Launcher.exe (Windows) or start.sh (Linux) + the game folders; engine in hidden "useless" (.useless on Linux)
set -e
H="$(cd "$(dirname "$0")" && pwd)"; WZ=$1; LZ=$2; O=$(mkdir -p "$3" && cd "$3" && pwd); T=$(mktemp -d)
W="$T/w/Neon Route"; L="$T/l/Neon Route"; mkdir -p "$W" "$L"
unzip -q "$WZ" -d "$W/useless"; unzip -q "$LZ" -d "$L/.useless"
mv "$W/useless/electron.exe" "$W/useless/Neon Route.exe"; mv "$L/.useless/electron" "$L/.useless/neon-route"
for d in "$W/useless" "$L/.useless"; do rm -f "$d/resources/default_app.asar"; cp -r "$H/app" "$d/resources/app"; (cd "$d/locales" && ls | grep -v -e '^en-US' -e '^pt-BR' | xargs rm -f); done
(cd "$H" && "${GOWINRES:-go-winres}" patch --in winres.json --no-backup "$W/useless/Neon Route.exe")
cp "$H/stub/Neon Route Launcher.exe" "$W/"
# Windows tools (Mod Manager + Map Converter, they update themselves) in "tools"; they find the game folder one level up
if [ -n "$TOOLS" ]; then mkdir -p "$W/tools"; cp "$TOOLS"/*.exe "$W/tools/"; fi
cp "$H/start.sh" "$H/install-shortcut.sh" "$L/"; chmod +x "$L/start.sh" "$L/install-shortcut.sh" "$L/.useless/neon-route"
rm -f "$O/Neon-Route-Launcher-Windows.zip"; (cd "$T/w" && zip -q -9 -r -y "$O/Neon-Route-Launcher-Windows.zip" "Neon Route")
(cd "$T/l" && tar -czf "$O/Neon-Route-Launcher-Linux.tar.gz" "Neon Route")
rm -rf "${T:?}"; ls -la "$O"
