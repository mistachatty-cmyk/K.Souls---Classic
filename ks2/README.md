# Kinetic Souls 2 (alpha)

Next-generation Kinetic Souls: **Classic look**, modular engine, and all content merged into one build.
Source lineage: local build v0.1.9.x (`archive/local-builds-2026-10-11/K.Souls---Classic/artifacts/kinetic-souls`).
Kinetic Souls (Classic) lives separately in `../classic/` and stays the stable, finished game.

## Run
```
cd ks2
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # 0 errors
npm run build      # -> dist/
```
Vercel: project `ksouls2`, **Root Directory = `ks2`** (uses `ks2/vercel.json`). No env vars required.

## Builds in this folder
`index.html` + `src/` is the current build. `classic.html` + `original/` and `v3.html` + `v3/` (3.0, the last build before
full screen) are frozen: do not edit them. All are reached from CLASSIC BUILDS on the menu (`src/modern/OlderBuilds.tsx`).

## Screen size
`ARENA_W`, `ARENA_H` and `VIEW_K` in `src/game/constants.ts` change with the screen. Read them when you use them; never copy
them into a module-level constant. `src/modern/screenFit.ts` picks the shape. Online, the host's arena wins.

## Layout
`src/pages/KineticSouls.tsx` (React shell, game loop) · `src/render/` (DrawUI, DrawEntities, DrawWorld) ·
`src/systems/` (Input, Behaviors, Spawner, Particles) · `src/game/` (types, constants, utils) · `src/core/`.

## What the MVP pass changed
- Restored the missing dev dependencies (vite, @vitejs/plugin-react, typescript) so it builds again.
- Repaired 59 garbled UTF-8 strings in `src/render/DrawUI.ts` (e.g. `âš¡` -> `⚡`).
- LOK menu: scrollable content is clipped above a solid footer, so BACK no longer covers list items and
  hidden buttons can't be clicked.
- Merged 13 splash messages from older builds.
- Removed stray files; `manifest.json` no longer references missing icons (fixes the page-load 404).

## Verified in a browser (Chromium/Playwright)
Classic-look menu; LOK menu pick (Titans) -> match HUD shows `[MOD: TITANS ...]`; scrolling shows every environment
(Solar Flares, Magnetic, Void Storm) and AI Aggression; **LOK MODS** side panel changes the modifier live
(`[MOD: MAGNET ...]`); two fighters spawn and fight; no console errors.

## Not yet tested / known gaps
Host/Join Game (network UI), XXL mode, Mobile UI button on a real phone, replay, Boss Rush. See `../docs/ROADMAP.md`.

## Character models
Default style = **block** (original square characters). The style cycle button (Mobile UI) still offers
`classic`, `hd` and `sabre` (the newer rounded models). Style is passed through to every character draw call.
