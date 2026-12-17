# 🌃 NEON ROUTE

**Late-night neon racing + a whole open city to roam.** Cops on your tail, street races with Kaique, a phone with real apps inside the game, islands, bikes, a garage, weather, a story about saving your mom, online rooms with up to 10 friends, Neon Station mini-games… all in one original game that runs in your browser.

▶️ **Play now in your browser:** https://sobt-games.github.io/neon-route/

🔓 **100% open source (MIT).** All the code is right here: the game, the launcher, the Windows tools and the Android app. Read it, build it yourself, mod it. Nothing hidden.

---

## ⬇️ Downloads

| Platform | Download | How to open |
|---|---|---|
| 🪟 **Windows launcher** | [Neon-Route-Launcher-Windows.zip](https://github.com/sobt-games/neon-route/releases/latest/download/Neon-Route-Launcher-Windows.zip) | unzip and open `Neon Route Launcher.exe` |
| 🐧 **Linux launcher** | [Neon-Route-Launcher-Linux.tar.gz](https://github.com/sobt-games/neon-route/releases/latest/download/Neon-Route-Launcher-Linux.tar.gz) | `tar -xzf`, then `./start.sh` (optional: `./install-shortcut.sh`) |
| 🤖 **Android (APK)** | [Neon-Route-Android.apk](https://github.com/sobt-games/neon-route/releases/latest/download/Neon-Route-Android.apk) | install and play. **NEEDS A DUALSENSE OR A KEYBOARD + MOUSE** (see below) |
| 🌐 **Browser (HTML5)** | [https://sobt-games.github.io/neon-route/](https://sobt-games.github.io/neon-route/) | just open it |

### 🖥️ The launcher (Windows + Linux)
- **No browser needed**: it has its own engine built in (Chromium/ANGLE), with a **software mode** for very old GPUs
- **DOWNLOAD** first, then **PLAY** unlocks
- **Renderer** next to the button: **WebGL 2.0**, **WebGL 1.0** (old GPUs) or **WebGPU** (experimental)
- **Old versions** you downloaded stay in the version list
- **Updates itself**: the game, and the launcher itself, update automatically from this GitHub
- The APK also tells you when a new version is out
- **Clean folder**: next to the launcher you only get `Neon Route Launcher.exe` and your game folders (`exdata` = saves, `mods`, `maps`…). The engine sits in a hidden `useless` folder. A desktop shortcut is made for you on first run.

> ⚠️ **Windows SmartScreen / "Windows protected your PC"?** That's because the app isn't signed with a paid certificate (this is a free open-source game). It is safe — all the code is right here in this repo. Just click **More info → Run anyway**. Tip: if Windows blocks it, right-click the downloaded `.zip` → **Properties** → tick **Unblock** → OK, then unzip.

Old offline packages (HTML file that updates itself): [Windows](https://sobt-games.github.io/neon-route/downloads/Rota-Neon-Windows.zip) · [Linux](https://sobt-games.github.io/neon-route/downloads/Rota-Neon-Linux.tar.gz)

---

## ✨ What's inside
- 🏙️ **Free roam city + islands**: traffic, people, police with stars, roadblocks, robberies, parked cars, your house and garage
- 💛 **Campaign: "Mom's cough"**: story missions in chapters, saved per chapter. Your money is kept aside while you play it and comes back when you leave
- 🌐 **Online NOW (multiplayer, crossplay)**: rooms for up to **10 players**, public or private (password). Windows, Linux, Android and browser play together
  - 🕶️ **Blind host**: a device becomes a "server without a server": plain gray screen, renders nothing, only simulates and sends positions. Everyone runs the 3D on their own device
  - Join by online list, by Wi‑Fi (LAN) search or by **IP**
  - The strongest device simulates the cars and NPCs, picked by real frame time
  - Too slow (800 ms+ per frame)? The host can render the 3D for you and send it as video
  - In a room you are **siblings**: 10 skins (clothes + haircut)
- 🔧 **Official Neon Workshop**: engine, turbo and paint (one in the city, one on the island)
- 🏆 **Achievements**, side jobs, races, bikes with wheelies
- 📱 **In-game phone**: InstaCraude, Morube, bank with Pix, maps, camera, music, WhatCraude, Craude AI chat…
- 🌎 **English and Português (BR)**: picked on first launch
- 🧩 **Mods and custom maps** (Windows tools: Mod Manager + Map Converter, in English or Portuguese)

---

## 📱 Playing on a phone

### Option 1: browser in desktop mode
1. Open the game link in Chrome/Brave on your phone
2. Menu ⋮ → **Desktop site**
3. Connect a **DualSense controller** (PS5) over Bluetooth, or a keyboard and mouse
4. Play 🎮 (the controller even moves the cursor in menus and in the in-game phone)

### Option 2: APK (native Android, no browser)
> ⚠️ **THE APK NEEDS A DUALSENSE CONTROLLER OR AN EXTERNAL KEYBOARD + MOUSE.** It has **no touch buttons**. Without one of them you can't play.

- Runs the game **natively**, full screen, no browser
- Works with a **DualSense** (Bluetooth) or an **external keyboard and mouse** (USB/Bluetooth), just like on PC
- **Just the game itself:** things phones can't do were removed (mods, mod folder, .exe tools, folder backup)
- Connect your controller/keyboard **before** opening

---

## 🎮 Controls
Shown in the pause menu (**Esc → 🎮 Controls**). The DualSense is already mapped.
- **WASD**: drive and walk · **Space**: handbrake · **Shift**: run / wheelie
- **E**: enter/exit, rob, sleep (save) · **G**: phone · **M**: map
- **J**: journal (missions, achievements) · **N**: multiplayer · **T**: workshop

## 🥔 Weak PC?
- **Esc → Graphics → Renderer → WebGL 1.0 basic** (3D only, no effects)
- **🥔 Potato mode**: everything below minimum, 720p, 30 fps
- PCs without WebGL 2.0 switch to the basic mode **by themselves**

---

## 🔓 Open source

Neon Route is **open source under the [MIT license](LICENSE)**. Everything that ships is built from the code in this repo:

| Folder | What it is |
|---|---|
| `source/game/` | the game (HTML + JavaScript, three.js). `npm install` then `./build.sh` |
| `source/launcher/` | the Windows/Linux launcher (Electron app: `app/`) |
| `source/tools/` | Mod Manager + Map Converter (Go + WebView2) |
| `source/android/` | the Android app (WebView wrapper, plain Java) |
| root files | the live site (GitHub Pages) the game and launchers update from |

Pull requests, forks, mods and bug reports are welcome. 💜

Made with three.js. CC0 music (OpenGameArt). Original game and art.


## FUN PART!

**NEON ROUTE: a whole neon city in your browser. Free.** 🌃

🥔 Runs at **30 fps on a 2010 mid-range laptop (integrated graphics)** in potato mode.
🚓 Race, escape the cops, save your mom. **With up to 10 friends.**
🕶️ No server? No problem: one device turns into a blind host and everybody else plays.
📱 PC, Linux, Android and browser, all in the same room.

> Grab a friend, open **Online NOW**, pick your sibling, hit **READY**. BOOM. 💥
