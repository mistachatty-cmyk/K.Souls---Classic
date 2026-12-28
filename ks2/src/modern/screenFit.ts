/** Shapes the arena to the screen, so the game fills it edge to edge at the display's own resolution. */
import { SCOREBOARD_H } from "../game/constants";

/** The standard field: scoreboard included. Older builds and online partners on them use this size. */
export const STANDARD = { w: 900, h: 620 };
const MAX_PIXELS = 3840 * 2160;

export interface Fit { w: number; h: number; cssW: number; cssH: number; k: number }

/** Game units for a box of this shape. Wide screens gain width, tall screens gain height; nothing is stretched. */
export function arenaFor(cssW: number, cssH: number): { w: number; h: number } {
  const aspect = cssW / cssH;
  if (aspect >= STANDARD.w / STANDARD.h) return { w: Math.round(STANDARD.h * aspect), h: STANDARD.h };
  // Upright phones get a narrower field, so fighters stay big enough to follow.
  const w = cssW < 700 && aspect < 1 ? 600 : STANDARD.w;
  return { w, h: Math.round(w / aspect) };
}

/** `fixed` keeps a given arena (an online host's) and centres it inside the box. */
export function fitScreen(cssW: number, cssH: number, dpr: number, quality: number, fixed?: { w: number; h: number }): Fit {
  const { w, h } = fixed ?? arenaFor(cssW, cssH);
  const scale = Math.min(cssW / w, cssH / h);
  const outW = fixed ? w * scale : cssW, outH = fixed ? h * scale : cssH;
  const sharp = Math.max(1, Math.min(3, dpr) * quality);
  const k = Math.min(scale * sharp, Math.sqrt(MAX_PIXELS / (w * h)));
  return { w, h, cssW: outW, cssH: outH, k };
}

/** Keeps a point at the same relative spot when the arena changes shape, for example when a phone is turned. */
export function mover(from: { w: number; h: number }, to: { w: number; h: number }) {
  const kx = to.w / from.w, ky = (to.h - SCOREBOARD_H) / (from.h - SCOREBOARD_H);
  return {
    x: (x: number) => x * kx,
    y: (y: number) => SCOREBOARD_H + (y - SCOREBOARD_H) * ky,
    point(p: { x: number; y: number } | null | undefined) { if (p) { p.x = this.x(p.x); p.y = this.y(p.y); } },
  };
}
