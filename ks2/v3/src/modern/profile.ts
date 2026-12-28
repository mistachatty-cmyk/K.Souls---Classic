/** Coins, titles and records, saved on this device only (no server, no cost). */
export interface Profile { coins: number; titles: string[]; title: string; wins: number; matches: number; bestWave: number }
const KEY = "kinetic-souls-2.profile.v1";
const blank: Profile = { coins: 0, titles: ["default"], title: "default", wins: 0, matches: 0, bestWave: 0 };

export function loadProfile(): Profile {
  try { return { ...blank, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { return { ...blank }; }
}

export function saveProfile(patch: Partial<Profile>): Profile {
  const next = { ...loadProfile(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
  return next;
}

const SETTINGS_KEY = "kinetic-souls-2.settings.v1";
type Bag = Record<string, unknown>;

/** Keep the player's switches between visits. */
export function saveSettings(state: object, keys: string[]): void {
  const bag: Bag = {};
  for (const k of keys) bag[k] = (state as Bag)[k];
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(bag)); } catch { /* storage blocked */ }
}

export function loadSettings(state: object, keys: string[]): void {
  let bag: Bag = {};
  try { bag = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}"); } catch { return; }
  for (const k of keys) if (k in bag && typeof bag[k] === typeof (state as Bag)[k]) (state as Bag)[k] = bag[k];
}

const RECORDS_KEY = "kinetic-souls-2.records.v1";
export const clock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}.${Math.floor(ms / 100) % 10}`;

/** Personal bests: fastest clear for Horde and Boss Rush, most survivors for Infection. */
export function scoreRun(mode: string, won: boolean, ms: number, survivors: number): string {
  if (mode !== "horde" && mode !== "boss_rush" && mode !== "infection") return `Match time ${clock(ms)}`;
  let bag: Record<string, number> = {};
  try { bag = JSON.parse(localStorage.getItem(RECORDS_KEY) ?? "{}"); } catch { /* storage blocked */ }
  const most = mode === "infection";
  const value = most ? survivors : ms;
  const best = bag[mode];
  const beat = won && (best === undefined || (most ? value > best : value < best));
  if (beat) { bag[mode] = value; try { localStorage.setItem(RECORDS_KEY, JSON.stringify(bag)); } catch { /* storage blocked */ } }
  const show = (n: number) => (most ? `${n} survivors` : clock(n));
  const now = most ? `${survivors} survivors  |  ${clock(ms)}` : `Time ${clock(ms)}`;
  return beat ? `${now}  |  NEW RECORD` : bag[mode] === undefined ? now : `${now}  |  Best ${show(bag[mode])}`;
}
