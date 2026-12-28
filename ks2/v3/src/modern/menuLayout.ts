/** Main menu geometry, shared by the drawing and the hit testing so they cannot drift. */
import { ARENA_W, ARENA_H, SCOREBOARD_H } from "../game/constants";
import { scoreTarget } from "./rules";

export const SQUADS = ["1v1", "2v2", "3v1", "4v1"] as const;
export function nextSquad(current: string): string {
  return SQUADS[(SQUADS.indexOf(current as never) + 1) % SQUADS.length];
}

export interface MenuButton {
  group: "mode" | "opp" | "action";
  id: string;
  label: string;
  x: number; y: number; w: number; h: number;
}

export function menuButtons(opp: string): MenuButton[] {
  const cx = ARENA_W / 2, H = ARENA_H + SCOREBOARD_H;
  const squad = (SQUADS as readonly string[]).includes(opp) ? opp : null;
  const grid = (group: "mode" | "opp", top: number, items: [string, string][]): MenuButton[] =>
    items.map(([id, label], i) => ({ group, id, label, x: cx - 236 + (i % 3) * 161, y: top + Math.floor(i / 3) * 36, w: 150, h: 30 }));
  const action = (id: string, label: string, x: number, y: number, w: number, h: number): MenuButton => ({ group: "action", id, label, x, y, w, h });
  return [
    ...grid("mode", 232, [["timer", "Timer: 2 Mins"], ["score", `Score: ${scoreTarget()} Pts`], ["unlimited", "Unlimited"], ["horde", "Horde"], ["infection", "Infection"], ["boss_rush", "Boss Rush"]]),
    ...grid("opp", 332, [["pvp", "Player vs Player"], ["bot", "Player vs Bot"], ["ffa", "Free For All"], [squad ?? "1v1", squad ? `Squad ${squad}` : "Squad"], ["host", "Host Game"], ["join", "Join Game"]]),
    action("start", "START GAME", cx - 160, 420, 155, 44),
    action("xxl", "XL MODE", cx + 5, 420, 155, 44),
    action("bestiary", "BESTIARY", cx - 160, 478, 155, 30),
    action("swarm", "XXL SWARM", cx + 5, 478, 155, 30),
    action("settings", "Menu Settings", 10, H - 40, 150, 30),
    action("lok", "LoK Game Modifiers", ARENA_W - 160, H - 40, 150, 30),
  ];
}
