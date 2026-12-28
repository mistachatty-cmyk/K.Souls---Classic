/** XXL: armies of thousands. No pair-by-pair collisions: fighters share a grid, so cost grows in a straight line. */
import { useEffect, useRef, useState } from "react";
import { createSwarm, stepSwarm, strike, reinforce, renderSwarm, type SwarmState } from "./swarmSim";

const SIZES = [
  { label: "10,000", dots: 10000, per: 1 },
  { label: "50,000", dots: 50000, per: 1 },
  { label: "100,000", dots: 100000, per: 1 },
  { label: "1 MILLION", dots: 100000, per: 10 },
];

export default function Swarm({ onClose }: { onClose(): void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sim = useRef<SwarmState | null>(null);
  const [size, setSize] = useState(0);
  const [run, setRun] = useState(0);
  const [hud, setHud] = useState({ red: 0, blue: 0, fps: 0 });
  const per = SIZES[size].per;

  useEffect(() => {
    const el = canvas.current, ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    // Same amount of ground on every screen, in the shape of the screen.
    const aspect = Math.max(0.3, Math.min(3.6, el.clientWidth / Math.max(1, el.clientHeight)));
    const h = Math.round(Math.sqrt(518400 / aspect)), w = Math.round(h * aspect);
    el.width = w; el.height = h;
    const s = createSwarm(w, h, SIZES[size].dots);
    sim.current = s;
    const img = ctx.createImageData(w, h);
    let raf = 0, last = performance.now(), frames = 0, since = 0;
    const loop = (t: number) => {
      const dt = Math.min(t - last, 50); last = t;
      stepSwarm(s, dt);
      renderSwarm(s, img);
      ctx.putImageData(img, 0, 0);
      frames++; since += dt;
      if (since >= 400) { setHud({ red: s.count[0], blue: s.count[1], fps: Math.round((frames * 1000) / since) }); frames = 0; since = 0; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [size, run]);

  const tap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const el = canvas.current, s = sim.current;
    if (!el || !s) return;
    const r = el.getBoundingClientRect(), k = Math.min(r.width / el.width, r.height / el.height);
    strike(s, (e.clientX - r.left - (r.width - el.width * k) / 2) / k, (e.clientY - r.top - (r.height - el.height * k) / 2) / k, 34);
  };

  const fmt = (n: number) => (n * per).toLocaleString("en-US");
  const start = SIZES[size].dots / 2;
  const winner = hud.fps && (hud.red < start * 0.01 ? "BLUE TAKES THE FIELD" : hud.blue < start * 0.01 ? "RED TAKES THE FIELD" : "");
  const b = (bg: string) => ({ flex: 1, minHeight: 44, border: "1px solid #ffffff44", borderRadius: 10, background: bg, color: "#fff", font: "bold 13px monospace", cursor: "pointer" });

  return (
    <div role="dialog" aria-label="XXL swarm" style={{ position: "fixed", inset: "var(--bar) 0 0", zIndex: 1250, background: "#0a0307", display: "flex", flexDirection: "column", color: "#fff", fontFamily: "monospace", userSelect: "none" }}>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px", fontWeight: "bold" }}>
        <span style={{ color: "#ff6b6b" }}>RED {fmt(hud.red)}</span>
        <span style={{ color: "#888", fontSize: 12 }}>{per > 1 ? `each dot is ${per}  |  ` : ""}{hud.fps} fps</span>
        <span style={{ color: "#6ba2ff" }}>BLUE {fmt(hud.blue)}</span>
      </div>
      <canvas ref={canvas} onPointerDown={tap} aria-label="Battlefield. Tap to call a meteor." style={{ flex: 1, minHeight: 0, width: "100%", objectFit: "contain", imageRendering: "pixelated", touchAction: "none" }} />
      <div aria-live="polite" style={{ textAlign: "center", color: "#ffd700", fontSize: 13, padding: 4 }}>{winner || "Tap the field to call a meteor"}</div>
      <div style={{ display: "flex", gap: 6, padding: "0 8px 6px" }}>
        {SIZES.map((x, i) => <button key={x.label} style={b(i === size ? "#5b36b8" : "#1d1a33")} aria-pressed={i === size} onClick={() => setSize(i)}>{x.label}</button>)}
      </div>
      <div style={{ display: "flex", gap: 6, padding: "0 8px 10px" }}>
        <button style={b("#8a2525")} onClick={() => sim.current && reinforce(sim.current, 0, start * 0.2)}>+ RED</button>
        <button style={b("#25408a")} onClick={() => sim.current && reinforce(sim.current, 1, start * 0.2)}>+ BLUE</button>
        <button style={b("#1d1a33")} onClick={() => setRun((n) => n + 1)}>NEW BATTLE</button>
        <button style={b("#1d1a33")} onClick={onClose}>EXIT</button>
      </div>
    </div>
  );
}
