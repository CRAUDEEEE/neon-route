## Neon Route 7.4 · Launcher 1.11

- **🤖 Local AIs** (new launcher button): free AIs that run inside the game, offline. Pick them and press **Download selected AI**:
  - **Multilingual E5 small** (129 MB, MIT): translator / corrector for mod orders (PT + EN). Doesn't write code.
  - **Qwen2.5-Coder 0.5B** (620 MB, Apache-2.0): writes mod code when the algorithms fail. Slower, may have bugs.
- Mod creator order: algorithm 1 + 2 → algorithm 3 (finds what in the log matches your order; nothing matches = AIs are skipped) → E5 → algorithm 1 → algorithm 2 → Qwen writes code.
- The game writes `local ais/what-the-algorithms-understand.txt` (the log the AIs get).
- **Settings → AI test** (off by default): Qwen checks what the AI understood before the mod uses it. If it's on and Qwen isn't installed, the game shows a popup asking you to download it.
- Portuguese dictionary for mods: cavalo → horse, vaca → cow, tubarão → shark, dragão → dragon and ~40 more.
