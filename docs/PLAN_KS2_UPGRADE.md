# Kinetic Souls 2 upgrade plan (2026-12-01)

Owner: Eric. Status: PLAN ONLY, nothing built or deployed. Follows DEPLOYMENT_POLICY.md: build and test, then ask before any deploy.

Names: "Connect Souls" in dictation = Kinetic Souls (KS). KS2 (`ks2/`) is the lead build. Classic (`classic/`) stays the stable fallback (bug fixes only).

## 0. What exists today (read from the repos)

| Repo | What it is |
|---|---|
| `K.Souls---Classic` (public) | Main repo: `classic/`, `ks2/` (lead), `page-mode/`, `docs/`, `archive/` (8.9 MB of old builds) |
| `Kinetic-Souls` (public) | Older Replit monorepo (v0.3.0). Superseded. Keep as archive only |
| `OP-SOULS` (private) | Policy stub only, no game code |

KS2 facts: React 19 + Vite + TS, canvas game. ~9k lines, of which `pages/KineticSouls.tsx` is 3,571 lines (game loop, UI, state in one file). 43 themes, 12 LOK modifiers, 18 environments, 32 kinetic types, 5 cameras, 5 weapons. Character styles: `block`, `classic`, `hd`, `sabre`. Latest commit (today) made `block` the default and forces `block` on the arcade card.

Known gaps carried from `docs/KINETIC_SOULS_AUDIT.md` and `ROADMAP.md` (re-verify in KS2 before fixing): God actions revive and infect have no handler; Live Mods panel only opens with the M key (unreachable on phone); Host/Join, XXL, Boss Rush, replay and mobile UI never tested; Passport button is a stub; 3 "page-only" modifiers (gravity_well, time_distortion, chaos_vortex) exist in the type but may not run in the game loop; Sprint 01 and 05 features not built.

## 1. Characters: bring the rounded models back as V2, drop the round cell

My reading: the rounded fighters (`hd`/`classic`/`sabre`) are what you call V3; you want them back as the V2 look, but with the circular head ("round cell") replaced.

- Step 1 (visual first, no decision yet): render a comparison sheet of every style, with the current circle head vs a rounded-square head, side by side, in 3 themes and at phone size. You pick from the picture.
- Step 2: add one new style "V2 Rounded": rounded-corner body and limbs, rounded-square head with square eyes, no `arc()` head, no heavy glow. Keep `block` as the OG look, keep `hd`/`classic`/`sabre` selectable.
- Step 3: make V2 the default for new players; saved choices stay. Decide separately whether the arcade card shows V2 or block.
- Files: `ks2/src/render/DrawEntities.ts` (head drawn with `ctx.arc` near line 770), `game/modelStyle.ts`, `game/types.ts`.
- Check: hit boxes unchanged (art only), performance same or better (avoid per-frame gradients and shadowBlur on phones).

## 2. Bring quality up to Queens N Kings / Survivor 616

Lok baseline (from your standards): fullscreen button (corners-only, fading, position is a setting) plus pop-out window; Xbox Edge and controller support with rumble; phone haptics; shared MP3 player handoff; footer "Powered by Lok Services · Designed by G6 Designs"; real Lok Passport and LokTokens (roadmap already specifies an adapter module so Classic and KS2 share one).

Plan:
1. Split `KineticSouls.tsx` into modules (loop, input, HUD, menus) so features stop breaking each other. This is the cause of the Gemini breakage in `PAUSE_AND_PLAN.md`. No behavior change, typecheck each step.
2. Juice pass: hit-stop, screen shake tuning, impact particles, squash on hit, kill-streak callouts, sound hooks.
3. Menus: scrollable and touch-first; Live Mods reachable by a button, not only the M key.
4. Controller: menu navigation and spawn/god controls on gamepad; test on Xbox Series X in Edge.
5. No source maps and no exposed code in anything shipped (Vite default is off; add a build check so it stays that way).

## 3. LOK game modifier: make it really work

- Build an automated matrix (Playwright, run on demand, not scheduled): for every modifier x environment, start a match, assert the HUD tag, assert the effect is observable (size, pull, shrink, timing), assert no console errors.
- Finish or cut the 3 page-only modifiers; wire each modifier to the Live Mods panel and the LOK menu from one shared definition list so menu and game cannot drift again.
- Per-modifier play test on phone; fix the ones that tank frame rate.

## 4. Director mode

- Define it as: the Director is the player who is not fighting. Tools = Hand of God, God actions, Marionette, spawn controls, camera.
- Fix Hand of God (drag), implement revive and infect, finish Sprint 05 "Director's Marionette" (elastic spring tether).
- Touch version: tool wheel plus drag; gamepad version: cursor stick.
- Director score becomes a real stat, feeds LokCoins later.
- Cheap guardrails: cooldowns, cap on simultaneous god effects.

## 5. G6 Online page, themed for Kinetic Souls

Current: two pages (`/games/kinetic-souls-classic`, `/games/kinetic-souls-2-alpha`) pointing at two Vercel hosts; hub is the `Gsixhub` repo. Plan:
- One themed KS landing page (arena/neon-glass look from KS themes, live canvas hero from the existing `?embed=card` mode, version picker: Classic vs KS2, play button, controls, modifier showcase).
- Matches the GSix nav and the footer credit; no deploy until you approve the batch.
- Retire stray Vercel projects (`kinetic-souls-api-server`).

## 6. All platforms

Targets: iPhone Safari (primary), Android Chrome, desktop, Xbox Edge, plus page-mode overlay. Make a test checklist per target (touch, gamepad, fullscreen, audio unlock, 60 fps, orientation). Fix the "pieces fly when dragged" Classic bug if it reproduces.

## 7. Typing modes (after the main game is solid)

Build as a separate Word Engine module that only emits spawn events, so it plugs into the existing game without touching the loop.
- Creative sandbox: type a story; a local word-to-spawn dictionary (no LLM, free) turns words into spawns and events; you watch it play out.
- Duel (two streamers): shared prompts, speed and accuracy convert into spawn strength; they fight on the same arena.
- Practice: plain typing trainer with the same arena as feedback.
- Twitch: read-only chat in the browser (no server cost) feeding the sandbox or letting chat vote spawns.
- Online versus: later, via the Supabase/Lok Passport stack; the existing Host/Join code stub is the starting point.

## 8. Repo hygiene (do first, quick)

- `.env` with a DATABASE_URL is committed in `K.Souls---Classic`, which is public: rotate that credential and remove the file. (It stays in git history until the repo is private or history is rewritten.)
- You planned to make repos private: do that for both Souls repos.
- Move `archive/` and the `Stable - finally fuck.js` files out of the way; mark `Kinetic-Souls` as archived.

## 9. Order of work

1. Hygiene (section 8). 2. Character comparison sheet, you pick, then V2 (section 1). 3. Module split plus modifier matrix (2, 3). 4. Director mode (4). 5. Quality and controller pass (2). 6. G6 page (5). 7. Platform test pass (6). 8. Typing modes (7).

## Decisions needed from Eric

1. Confirm my reading of "round cell" and V2/V3 after you see the comparison sheet.
2. Should the arcade card show V2 or the block fighters?
3. OK to rotate the committed database credential and make both repos private?
