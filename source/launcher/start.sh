#!/bin/sh
# Neon Route Launcher (Linux). Double-click or run: ./start.sh
D="$(cd "$(dirname "$0")" && pwd)"
exec "$D/.useless/neon-route" --no-sandbox "$@"
