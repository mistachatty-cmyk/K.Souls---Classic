# Kinetic Souls 2: what was found, what is fixed, what comes next

2026-12-23. Modern is the default edition. Classic is a frozen copy of the original build
(`ks2/original/`, served at `classic.html`); only a "Switch to Modern" button was added.

## Fixed in Modern

1. Fights did no damage by default, so matches ended 0-0.
2. Fighters could be duplicated.
3. Fighter AI ran once per fighter each frame instead of once per frame.
4. Pause menu buttons did nothing.
5. Taps fired twice on phones.
6. The XXL button did not start XXL.
7. Time Distortion and Void Storm could wipe the whole arena.
8. Gravity switches did nothing without "Gravity FX".
9. Revive did not work on the dead.
10. P (pause) and Q (auto) keys did nothing.
11. Buttons and panels overlapped, on phones most of all.
12. Emoji replaced with drawn shapes or plain text.
13. Eighteen settings did nothing. All are back and each now has an effect.
14. There was no sound. Hits, knockouts, events and wins are now synthesized.
15. Horde had no way to lose. It is now 50 knockouts before 15 losses.
16. Infection started fighters in pairs and nobody turned. The fallen now change sides; last 90 seconds.
17. Boss Rush existed in code with no menu button and waves never advanced. Five waves now.
18. 1v1 to 4v1 existed in code only. "Squad" on the menu cycles through them.
19. Free-for-all ignored teams 3 and 4. All four are counted and shown.
20. Kill replay was never reachable, and finishing it would have frozen the screen.
21. Damage power-up pickup did nothing.
22. XXL minimap taps assumed 3x at every scale.
23. Live menu was missing newer modifiers, hazards, cameras and weapon styles.
24. Classic Weapons physics could not be picked from Settings.
25. Coins and titles reset on reload and started from a made-up balance. Now saved on the device.
26. Settings reset on reload. Now saved.
27. "Delta Physics" and the developer gravity slider did nothing.
28. Added: update tree (in game and `lok-updates.json`), and the Lok Services / G6 Designs footer links.

## Still open

1. Host Game and Join Game are a mock. There is no networking.
2. "Connect LoK Passport" is local only; it is not the real Passport.
3. Bought titles are saved but shown nowhere except the shop.
4. Phones held upright only see a rotate message.
5. The web app manifest has no icons.
6. Game text is not translated. Your translation gate applies before this reaches main.
7. The hub still calls this game a "soulslike" in every language, which does not match it.
8. No one has played Modern for balance. Boss toughness in particular is a first guess.
9. Sound has on/off only, no volume, and has not been listened to by a person.
10. Not tried on a real phone, only a simulated 844x390 touch screen.
11. Older switches (CRT, VHS, blur and similar) were not checked one by one.
12. Squad takeover timer and the XXL scales were not retested after these changes.

## Sixty things to build next

### Feel and visuals
1. Hit-stop and shake that scale with impact speed.
2. Weapon-specific impact sparks and sounds.
3. Knockout pieces that stay on the floor for a few seconds.
4. A short slow zoom on the match-winning hit.
5. Arena floors with their own art per environment.
6. Fighter spawn-in animation from a portal ring.
7. Health bars that drain in two layers so damage reads.
8. Animated victory screen with the winning fighters on it.
9. A match intro card: side names, rules, countdown.
10. Universal Lok themes and palettes instead of the game's own list.
11. A Muted palette option beside the clean one.
12. Original icons for every menu button and modifier.

### Controls and accessibility
13. Upright phone layout with the arena on top and controls below.
14. Movable and resizable HUD, buttons and minimap.
15. Master, effects and music volume sliders.
16. A reduced-motion switch covering shake, flashes and CRT.
17. Colour-blind team markers (shapes as well as colours).
18. Gamepad support.
19. Hold to spawn on touch, with a spawn-rate dial.
20. Settings search and a "reset to default" button.
21. Plain-language descriptions shown for every live modifier.

### Replay value
22. Daily arena: the same rules and seed for everyone.
23. Speed-run clock for Boss Rush and Horde with local best times.
24. A personal records board.
25. Achievements for odd wins (no spawns after the start, one fighter left).
26. Unlockable fighter looks bought with earned coins.
27. Unlockable arenas and hazards.
28. A campaign ladder of set fights.
29. Draft mode: pick a squad with a points budget.
30. Upgrades between Boss Rush waves.
31. Named bosses with their own attacks.
32. King of the hill, capture the flag and protect-the-core modes.
33. Tournament bracket you can predict before it plays.
34. Weekly modifier mix.

### Social
35. Share a match as a link that carries its rules and seed.
36. Save the best-hit replay as a short video or GIF.
37. Result card image with the Lok Services and G6 Designs credit.
38. Online leaderboard for daily arena and boss times (needs a backend).
39. Real Host and Join rooms (needs a backend).
40. Spectators vote on the next hazard (needs a backend).
41. Challenge a friend with a saved squad.
42. Lok Passport sign-in for coins and titles across games (needs a backend).

### Creating
43. Fighter maker: body, weapon, colour, behaviour.
44. Arena builder using the wall pen, with save slots.
45. Rule presets you can name and reuse.
46. Photo mode with camera controls.
47. Bestiary that fills in as you meet each fighter.
48. Sandbox "what if" panel: spawn any type on any team.

### Under the hood
49. Split the 3,800-line game file into screens, rules and drawing.
50. One shared layout for every menu's drawing and tapping.
51. Automated browser check that plays every mode before a release.
52. Fixed timestep so physics match on every screen.
53. Seeded randomness, needed for daily runs and shared links.
54. Frame-rate meter and an automatic low-effects fallback.
55. Offline install with icons.
56. Move the translations into the shared Lok translator.
57. Put menu extras, sound and profile into shared Lok Kit packages.

### The road to Kinetic Souls 3
58. Release-order shelf on the arcade, dated from the repositories.
59. Carry coins, titles and bestiary from 2 into 3.
60. Start 3 from the Modern rules modules, leaving 2 playable as it is.
