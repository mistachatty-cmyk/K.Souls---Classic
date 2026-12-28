/** Every mode upgrade is one switch. A custom mode later is just a different set of switches. */
export type ModeKey = "timer" | "score" | "unlimited" | "horde" | "infection" | "boss_rush" | "xxl";
export interface Rule { id: string; mode: ModeKey; name: string; text: string; off?: boolean }

const r = (mode: ModeKey, id: string, name: string, text: string, off?: boolean): Rule => ({ mode, id, name, text, off });

export const MODE_NAMES: Record<ModeKey, string> = { timer: "Timer", score: "Score", unlimited: "Unlimited", horde: "Horde", infection: "Infection (zombies)", boss_rush: "Boss Rush", xxl: "XL (zoomed out)" };

export const RULES: Rule[] = [
  r("timer", "finalRush", "Final rush", "Last 30 seconds: faster fighters, reinforcements, red edge."),
  r("timer", "boulder", "Boulder", "A boulder rolls through the arena now and then."),
  r("timer", "comeback", "Comeback surge", "A side 3 or more behind is healed and sped up."),
  r("timer", "bestOf3", "Best of three", "Rematches count toward a series of three."),
  r("timer", "bigHit", "Hardest hit", "Results show the hardest knockout."),
  r("score", "pickTarget", "Pick the target", "Play to 5, 10, 25 or 50."),
  r("score", "matchPoint", "Match point", "Slow motion when a side needs one more."),
  r("score", "bounty", "Streak bounty", "A fighter on a streak is marked and worth 2 extra."),
  r("score", "halftime", "Halftime pick", "Choose an upgrade when someone is halfway."),
  r("score", "rivalry", "Rivalry record", "Player 1 and 2 wins are remembered."),
  r("unlimited", "milestones", "Block milestones", "Every 25 knockouts everyone gets tougher."),
  r("unlimited", "walls", "Changing walls", "Walls turn electric at 25, then wrap around at 50."),
  r("unlimited", "events", "Arena events", "Boulders, meteors and healing rain."),
  r("unlimited", "cashOut", "Cash out", "Bank the run for LoK whenever you like."),
  r("unlimited", "watch", "Watch mode", "Both sides fight on their own.", true),
  r("horde", "waves", "Named waves", "Waves with a short breather between them."),
  r("horde", "leaders", "Leaders and grudges", "Every third wave has a leader who remembers you."),
  r("horde", "coop", "Two-player defence", "The P2 button adds allies instead of enemies."),
  r("horde", "meow", "Meow bomb", "A rare drop that blows up nearby enemies."),
  r("horde", "endless", "Endless", "Keep going past 50 knockouts.", true),
  r("infection", "safeZone", "Moving safe zone", "Survivors outside the circle take damage."),
  r("infection", "cure", "Cure pickup", "Turns one zombie back."),
  r("infection", "playZombie", "Play the outbreak", "Your spawn button adds zombies.", true),
  r("infection", "glitch", "Glitch world", "The arena breaks up as the outbreak spreads."),
  r("infection", "alarm", "Panic alarm", "Tap the alarm in time to freeze the zombies."),
  r("boss_rush", "slam", "Slam attack", "Bosses charge a slam and take double damage while charging."),
  r("boss_rush", "clash", "Saber clash", "Tap the arena fast to win the lock."),
  r("boss_rush", "intro", "Boss entrance", "Each boss arrives with a name card."),
  r("boss_rush", "trophy", "Boss trophies", "Each boss leaves a trophy you keep."),
  r("boss_rush", "weekly", "Weekly boss", "The final boss changes every week."),
  r("xxl", "muster", "Muster", "Both sides march in with an army, and each spawn press brings five. Timer, Score and Unlimited."),
  r("xxl", "jump", "Minimap jump", "Tap the minimap to look there."),
  r("xxl", "capture", "Capture points", "Held points send reinforcements."),
  r("xxl", "generals", "Generals", "Fell the enemy general for 10 points."),
  r("xxl", "director", "Director camera", "The camera finds the biggest fight."),
  r("xxl", "cap", "Device limit", "Keeps the fighter count inside what this device can run."),
];

const KEY = "kinetic-souls-2.rules.v1";
/** Upgrades that make sense in any mode, for mixing your own. */
export const PORTABLE = ["finalRush", "boulder", "comeback", "bounty", "milestones", "walls", "events", "watch", "meow", "safeZone", "cure", "glitch", "alarm", "capture", "generals"];
export interface CustomGame { name: string; mode: string; opp: string; xl: boolean; mod: string; env: string; wep: string; speed: number; flips?: Record<string, boolean>; useMix?: boolean; mix?: Record<string, boolean>; target?: number }
interface Saved { flips: Record<string, boolean>; target: number; useMix?: boolean; mix?: Record<string, boolean>; games?: CustomGame[] }
let cache: Saved | null = null;
export function prefs(): Saved {
  if (cache) return cache;
  cache = { flips: {}, target: 10 };
  try { Object.assign(cache, JSON.parse(localStorage.getItem(KEY) ?? "{}")); } catch { /* storage blocked */ }
  return cache;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* storage blocked */ } }
export function isOn(id: string): boolean {
  const flip = prefs().flips[id];
  return flip ?? !RULES.find((x) => x.id === id)?.off;
}
export function setOn(id: string, on: boolean) { prefs().flips[id] = on; save(); }
export function setTarget(n: number) { prefs().target = n; save(); }
export const scoreTarget = () => (isOn("pickTarget") ? prefs().target : 10);
export const mixOn = (id: string) => !!prefs().mix?.[id];
export function setMix(id: string, on: boolean) { const p = prefs(); p.mix = { ...p.mix, [id]: on }; save(); }
export function setUseMix(on: boolean) { prefs().useMix = on; save(); }
export const games = () => prefs().games ?? [];
/** Keeps the current rule switches with the game. Saving under the same name replaces it. */
export function saveGame(g: CustomGame) {
  const p = prefs();
  p.games = [...games().filter((x) => x.name !== g.name), { ...g, flips: { ...p.flips }, mix: { ...p.mix }, useMix: p.useMix, target: p.target }];
  save();
}
export function deleteGame(name: string) { prefs().games = games().filter((x) => x.name !== name); save(); }
export function loadRules(g: CustomGame) {
  const p = prefs();
  p.flips = { ...g.flips }; p.mix = { ...g.mix }; p.useMix = g.useMix; p.target = g.target ?? 10;
  save();
}
/** Is this upgrade running in the match being played? */
export function active(id: string, mode: string, xl: boolean): boolean {
  if (prefs().useMix && PORTABLE.includes(id) && mixOn(id)) return true;
  // Horde, Infection and Boss Rush set their own armies and lose on losses, so no muster there.
  if (id === "muster" && ["horde", "infection", "boss_rush"].includes(mode)) return false;
  const home = RULES.find((x) => x.id === id)?.mode;
  return (home === mode || (home === "xxl" && xl)) && isOn(id);
}
