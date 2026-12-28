/** Between-wave picks for Horde, Infection and Boss Rush. */
import type { Character } from "../game/types";

export type BuffId = "reinforce" | "harden" | "frenzy" | "heavy" | "rally";
export interface Buffs { hp: number; speed: number; size: number }
export const noBuffs = (): Buffs => ({ hp: 1, speed: 1, size: 1 });

export const UPGRADES: { id: BuffId; name: string; text: string; color: string }[] = [
  { id: "reinforce", name: "Reinforcements", text: "Six new fighters join your side", color: "#4466ff" },
  { id: "harden", name: "Iron Souls", text: "Your side gets 40% more health", color: "#aa8800" },
  { id: "frenzy", name: "Frenzy", text: "Your side moves 25% faster", color: "#cc3355" },
  { id: "heavy", name: "Giant Blood", text: "Your fighters grow and hit heavier", color: "#7a3fc0" },
  { id: "rally", name: "Rally", text: "Full heal and two new fighters", color: "#1f8a55" },
];

export function draft(): typeof UPGRADES {
  return [...UPGRADES].sort(() => Math.random() - 0.5).slice(0, 3);
}

function boost(c: Character, b: Buffs) {
  c.maxHp = Math.round(c.maxHp * b.hp); c.hp = Math.round(c.hp * b.hp);
  c.vx *= b.speed; c.vy *= b.speed;
  c.scale *= b.size; c.mass *= b.size * b.size;
}

/** Applies a pick to the living squad; `add` brings in new fighters (they inherit earlier picks). */
export function applyUpgrade(id: BuffId, chars: Character[], buffs: Buffs, add: (n: number) => Character[]): void {
  const squad = () => chars.filter((c) => !c.dead && c.team === 1);
  const step: Buffs = { hp: id === "harden" ? 1.4 : 1, speed: id === "frenzy" ? 1.25 : 1, size: id === "heavy" ? 1.15 : 1 };
  squad().forEach((c) => boost(c, step));
  buffs.hp *= step.hp; buffs.speed *= step.speed; buffs.size *= step.size;
  const newcomers = id === "reinforce" ? 6 : id === "rally" ? 2 : 0;
  if (newcomers) add(newcomers).forEach((c) => boost(c, buffs));
  if (id === "rally") squad().forEach((c) => (c.hp = c.maxHp));
}

/** How many picks the player should have been offered by now. */
export function picksDue(mode: string, kills: number, wave: number, timeLeft: number): number {
  if (mode === "horde") return Math.min(4, Math.floor(kills / 10));
  if (mode === "boss_rush") return Math.max(0, Math.min(wave, 5) - 1);
  if (mode === "infection") return (timeLeft <= 60 ? 1 : 0) + (timeLeft <= 30 ? 1 : 0);
  return 0;
}
