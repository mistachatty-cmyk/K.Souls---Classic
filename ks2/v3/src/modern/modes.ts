/** Win and loss rules for the Modern game loops. */
import type { Character, GameState } from "../game/types";

export const BOSS_WAVES = 5;
export const INFECTION_SECONDS = 90;

export interface Tally { teams: number[] }
export const emptyTally = (): Tally => ({ teams: [0, 0, 0, 0, 0, 0] });

export function alive(chars: Character[], team: number): number {
  let n = 0;
  for (const c of chars) if (!c.dead && c.team === team) n++;
  return n;
}

export function winnerText(state: GameState, tally: Tally, chars: Character[]): string {
  if (state.mode === "horde") return state.p1Score >= state.scoreLimit ? "You Survived!" : "The Horde Consumed You";
  if (state.mode === "infection") return alive(chars, 1) > 0 ? "Survivors Held Out!" : "Everyone Is Infected";
  if (state.mode === "boss_rush") return state.bossWave > BOSS_WAVES ? "All Bosses Down!" : `Fell at Wave ${state.bossWave}`;
  if (state.mode === "unlimited") return "Match Concluded";
  if (state.opponent === "ffa") {
    const best = Math.max(...tally.teams.slice(1, 5));
    const leaders = [1, 2, 3, 4].filter((t) => tally.teams[t] === best);
    return leaders.length === 1 ? `Team ${leaders[0]} Wins!` : "It's a Draw!";
  }
  if (state.p1Score > state.p2Score) return "Player 1 Wins!";
  if (state.p2Score > state.p1Score) return "The Enemy Wins!";
  return "It's a Draw!";
}
