## Neon Route 7.8

**💡 Optimized lighting** (Graphics → Optimized lighting, off by default)
- Street lamps become a 4-sided light pyramid with a light texture, plus a soft light texture on the ground. No real lights, so it costs almost nothing, even in alleys full of lamps.
- Cars light up where the lamp's (invisible) pyramid touches them, mostly on the roof and hood. It's done in the car's shader with the 8 nearest lamps, so there are no real lights and no extra shadows.
- While it's on, it overrides lighting mods (for example "luz do poste realista"): their real lights are switched off, then come back when you turn the setting off.
- Not available with the WebGPU renderer (the pyramids still show there, but cars aren't lit).
