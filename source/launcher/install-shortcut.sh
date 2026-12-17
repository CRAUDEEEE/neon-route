#!/bin/sh
# adds "Neon Route" to your app menu
D="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$HOME/.local/share/applications"
cat > "$HOME/.local/share/applications/neon-route.desktop" <<E
[Desktop Entry]
Type=Application
Name=Neon Route
Comment=Neon Route Launcher
Exec="$D/start.sh"
Icon=$D/.useless/resources/app/core/icon.png
Categories=Game;
Terminal=false
E
echo "Done! Neon Route is in your app menu."
