## Neon Route 7.3

- Mod creator now has a backup chain:
  1. **Algorithm 1** (the normal one).
  2. **Algorithm 2** (stronger and looser): only for lines algorithm 1 did not understand. Cleans filler words, understands Portuguese ("eu quero que o kaique vire um urso"), and builds orders from loose keywords ("kaique car pfp"). Can make mistakes. The .js shows how it read each line.
  3. **Local AI** (Mod Manager, tools 3.4): only when algorithms 1 and 2 both fail, and only if your PC already runs Ollama or LM Studio. Nothing is downloaded or sent to the internet. Its code is marked "may have bugs".
