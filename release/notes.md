## Neon Route 7.9

**🤖 BOT sibling (offline co-op)**
- Dial **#0987654321#** on the phone: a BOT sibling joins you as a co-op player. It runs on your own device, with no server and no internet.
- It follows you on foot and in a car or bike, counts as your sibling in the campaign (co-op lines, arriving at story spots) and comments on what happens (cops, Mom…).
- Dial the number again to send it home. It can't join while you're in an online room.

**💬 Quick chat (Y)**
- Quick phrases (Hi, Let's go, Wait, Thanks, Where are you?, Let's go to Mom) plus free text.
- Goes to the real players in your Online NOW room and to the BOT.
- The BOT replies with the local Qwen (Local AIs, 3B if installed, otherwise 0.5B); without it, it uses ready-made replies.

**⚡ Far fewer draw calls**
- Every part of every person (legs, head, eyes…) and of every car (body, glass, wheels, lights) is drawn in one batch, with the color per instance. In a busy street: 892 → 193 draw calls, same look.
- Parts changed by mods (textures, paint) are still drawn the old way, so mods keep working.

**Fixes**
- Online players on foot (and the BOT) were invisible: they now always get a body.
