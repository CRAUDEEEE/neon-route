## Neon Route 8.4 - Performance

- **Dynamic resolution (new option in Graphics):** when FPS drops, the image gets slightly smaller (down to 50%) and goes back up on its own when there is headroom. It is on by default on phones and tablets and off by default on PC.
- **Lighter phone and tablet defaults:** on the first run on a touch device (no saved settings yet), the game starts with optimized lighting, no reflections, less traffic and fewer people, and a shorter draw distance. You can change all of these in Graphics.
- **Faster opening:** the 4 embedded songs are no longer parsed as code at startup. Each one is read only when it plays.
- **Faster world build:** the 3D clouds are calculated once and saved, so the next time you open the game they load ready-made.
