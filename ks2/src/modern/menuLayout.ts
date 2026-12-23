/** Main menu geometry, shared by the drawing and the hit testing so they cannot drift. */
export const MENU = { top: 144, rows: 6, bw: 160, bh: 32, gap: 6, bbW: 340, bbH: 32 };
export const bigTop = () => MENU.top + MENU.rows * (MENU.bh + MENU.gap) + 8;
export const SQUADS = ["1v1", "2v2", "3v1", "4v1"] as const;
export function nextSquad(current: string): string {
  return SQUADS[(SQUADS.indexOf(current as never) + 1) % SQUADS.length];
}
