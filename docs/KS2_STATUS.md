> Updated 2026-12-23: the current fixed, open and next lists are in `KS2_OVERVIEW.md`. Classic is now a frozen copy in `ks2/original/`; the notes below describe the first pass.

# Kinetic Souls 2: status (2026-12-23)

Two editions, switched from the main menu (top left) or Settings. Modern is the default.

| | Modern | Classic |
|---|---|---|
| Menu and HUD | updated | original |
| Fighters damage each other | yes | no unless "AI Aggressive" is on (original behaviour) |

Bug fixes apply to both editions.

## Fixed in this pass
- Default matches did no damage and always ended 0-0 (Modern)
- Reused fighters were added to the list twice, so they moved too fast and counts grew
- AI and abilities ran once per fighter per frame instead of once per frame
- Pause screen buttons could not be pressed
- Taps on phones fired twice, so settings toggles flipped straight back
- XXL button started a normal arena
- Time Dist and Void Storm wiped the arena
- Moon, Anti and Standard gravity needed Gravity FX on; Revive never matched anyone
- P and Q keys were advertised but did nothing
- Overlays covering menus, scores and game-over buttons; emoji removed
- 18 settings toggles with no effect hidden

## Still open before MVP
- Host / Join: screens only, no networking
- Passport, coins and Title Shop: mock data, not saved
- Boss Rush and kill replay: code exists, nothing opens them
- Horde HUD text says 15 kills while the win is at 50
- XXL minimap click assumes 3x scale
- Manifest has no icons; portrait phones only get a "rotate" screen
- Balance pass on Modern combat (playtest)
- Hub card describes a room-to-room soulslike, which is not this game

## Ideas parked for Kinetic Souls 3
Hidden toggles to build properly: pixel perfect, neon afterimage, weapon trails, dynamic arena,
soul echoes, critical flash, audio visualizer, time dilation, gravity inversion, chaos theory,
chaos mode, menu CRT, advanced menu title, Lok background, passport border, arena title,
grid debug, AI dash, dimension knockout.
Also from the roadmap: weather, combo counter, weapon mastery, kinetic fusion, ambient
soundtrack, challenge tower, leaderboards, modding workshop.
Arcade: show each game's release order and creation date from repo history.
