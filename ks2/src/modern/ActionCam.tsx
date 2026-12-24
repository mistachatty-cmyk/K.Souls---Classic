/** Upright phones: a close-up of the busiest fight, cut from the arena canvas. Taps count as arena taps. */
import { useEffect, useRef, type PointerEvent, type RefObject } from "react";
import type { Character } from "../game/types";
import { ARENA_W, ARENA_H, SCOREBOARD_H } from "../game/constants";

export interface Cam { x: number; y: number; zoom: number }
interface Props { source: RefObject<HTMLCanvasElement | null>; chars(): Character[]; cam(): Cam; onTap(x: number, y: number): void }

export default function ActionCam({ source, chars, cam, onTap }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const crop = useRef({ x: 0, y: 0, w: 1, h: 1 });
  const get = useRef({ chars, cam });
  get.current = { chars, cam };

  useEffect(() => {
    let raf = 0, frame = 0;
    const at = { x: ARENA_W / 2, y: SCOREBOARD_H + ARENA_H / 2 }, want = { ...at };
    const paint = () => {
      raf = requestAnimationFrame(paint);
      const el = ref.current, src = source.current, ctx = el?.getContext("2d");
      if (!el || !src || !ctx || !el.clientWidth || !el.clientHeight) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const dw = Math.round(el.clientWidth * dpr), dh = Math.round(el.clientHeight * dpr);
      if (el.width !== dw || el.height !== dh) { el.width = dw; el.height = dh; }
      const c = get.current.cam();
      const toScreen = (p: Character) => ({ x: (p.x - c.x) * c.zoom + ARENA_W / 2, y: (p.y - c.y) * c.zoom + SCOREBOARD_H + ARENA_H / 2, team: p.team });
      const w = Math.max(230, Math.min(420, 340 * c.zoom)), h = Math.min(ARENA_H, (w * dh) / dw);
      if (frame++ % 20 === 0) {
        const live = get.current.chars().filter((p) => !p.dead).map(toScreen).filter((p) => p.x > 0 && p.x < ARENA_W && p.y > SCOREBOARD_H && p.y < SCOREBOARD_H + ARENA_H);
        const step = Math.max(1, Math.floor(live.length / 60));
        let best = -1;
        for (let i = 0; i < live.length; i += step) {
          const a = live[i];
          let score = 0;
          for (const b of live) if (Math.abs(a.x - b.x) < w / 2 && Math.abs(a.y - b.y) < h / 2) score += b.team !== a.team ? 3 : 1;
          // Prefer the spot already being watched, so the view does not jump about.
          if (Math.hypot(a.x - at.x, a.y - at.y) < 90) score *= 1.35;
          if (score > best) { best = score; want.x = a.x; want.y = a.y; }
        }
      }
      at.x += (want.x - at.x) * 0.08; at.y += (want.y - at.y) * 0.08;
      const x = Math.max(0, Math.min(ARENA_W - w, at.x - w / 2));
      const y = Math.max(SCOREBOARD_H, Math.min(SCOREBOARD_H + ARENA_H - h, at.y - h / 2));
      crop.current = { x, y, w, h };
      ctx.drawImage(src, x, y, w, h, 0, 0, dw, dh);
    };
    raf = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(raf);
  }, [source]);

  const tap = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), k = crop.current;
    onTap(k.x + ((e.clientX - r.left) / r.width) * k.w, k.y + ((e.clientY - r.top) / r.height) * k.h);
  };

  return (
    <div style={{ position: "relative", width: "100%", maxWidth: 420, flex: "1 1 150px", minHeight: 150 }}>
      <canvas ref={ref} onPointerDown={tap} aria-label="Close-up of the fight. Tap it the same as the arena." style={{ position: "absolute", inset: 0, width: "100%", height: "100%", borderRadius: 10, border: "1px solid #6b2020", background: "#0d0204", touchAction: "none" }} />
      <span style={{ position: "absolute", top: 6, left: 8, font: "bold 10px monospace", color: "#ffd70099", pointerEvents: "none" }}>CLOSE-UP</span>
    </div>
  );
}
