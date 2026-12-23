/** The April 2026 look: blood-red arena floor, halo, stacked title. The 2 is the new part. */
import type { GameState } from "../game/types";

export function drawRedArena(ctx: CanvasRenderingContext2D, ts: number, w: number, h: number, yOff: number): void {
  ctx.fillStyle = "#1d0303";
  ctx.fillRect(0, yOff, w, h);
  const glow = ctx.createRadialGradient(w / 2, yOff + h * 0.25, 20, w / 2, yOff + h / 2, w * 0.65);
  glow.addColorStop(0, "#4a0b0b");
  glow.addColorStop(1, "rgba(20,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, yOff, w, h);
  ctx.strokeStyle = "rgba(255,110,90,0.07)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 20; x < w; x += 40) { ctx.moveTo(x, yOff); ctx.lineTo(x, yOff + h); }
  for (let y = 20; y < h; y += 40) { ctx.moveTo(0, yOff + y); ctx.lineTo(w, yOff + y); }
  ctx.stroke();
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = `rgba(150,90,190,${0.12 + 0.1 * Math.sin(ts * 0.002 + i)})`;
    ctx.fillRect((i * 151 + 40) % w, yOff + ((i * 97 + 30) % h), 4, 4);
  }
}

const INK: Record<string, [string, string, string, string]> = {
  // top word, top shadow, bottom word, bottom shadow
  standard: ["#ccaaff", "#441188", "#ff9944", "#883300"],
  advanced: ["#ccaaff", "rgba(0,0,0,0.7)", "#ff9944", "rgba(0,0,0,0.7)"],
  neon: ["#ff55ff", "#66006a", "#33ffff", "#00555f"],
  retro: ["#33ff33", "#064006", "#33ff33", "#064006"],
  glitch: ["#ffffff", "#ff0000", "#ff9944", "#00aa55"],
  pixel: ["#ccaaff", "#441188", "#ff9944", "#883300"],
};

export function drawStackedTitle(ctx: CanvasRenderingContext2D, state: GameState, cx: number, ts: number): void {
  ctx.save();
  // Halo behind the words.
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.strokeStyle = "rgba(190,110,200,0.28)";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, 82, 82, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  if (state.menuPulse && state.titleStyle !== "minimal") {
    const s = 1 + Math.sin(ts / 150) * 0.03;
    ctx.translate(cx, 80); ctx.scale(s, s); ctx.translate(-cx, -80);
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (state.titleStyle === "minimal") {
    ctx.fillStyle = "#fff";
    ctx.font = "bold 40px monospace";
    ctx.fillText("KINETIC SOULS 2", cx, 80);
    ctx.restore();
    return;
  }
  const [top, topShade, low, lowShade] = INK[state.titleStyle] ?? INK.standard;
  const jitter = state.titleStyle === "glitch" ? Math.sin(ts * 0.01) * 3 : 0;
  const bob = Math.sin(ts * 0.002) * 3;
  const word = (text: string, x: number, y: number, ink: string, shade: string) => {
    ctx.fillStyle = shade;
    ctx.fillText(text, x + 4 + jitter, y + 4);
    ctx.fillStyle = ink;
    ctx.fillText(text, x - jitter, y);
  };
  ctx.font = "bold 66px monospace";
  if (state.titleStyle === "neon") { ctx.shadowBlur = 18; ctx.shadowColor = top; }
  word("KINETIC", cx - 26, 52 + bob, top, topShade);
  word("SOULS", cx - 26, 110 + Math.sin(ts * 0.002 + 0.5) * 3, low, lowShade);
  ctx.shadowBlur = 0;

  // The 2: a tall slab numeral spanning both words, extruded, with a travelling glint.
  const two = new Path2D("M0 24C0 8 14 0 33 0S66 9 66 30C66 46 56 56 42 68L26 84H66V106H0V88L32 55C40 47 43 41 43 33C43 25 39 21 33 21S23 26 22 36H0Z");
  ctx.translate(cx + 116, 28 + bob);
  ctx.lineJoin = "round";
  ctx.fillStyle = lowShade;
  for (let d = 7; d > 0; d--) { ctx.save(); ctx.translate(d, d); ctx.fill(two); ctx.restore(); }
  const face = ctx.createLinearGradient(0, 0, 0, 106);
  face.addColorStop(0, top);
  face.addColorStop(1, low);
  ctx.fillStyle = face;
  ctx.fill(two);
  ctx.save();
  ctx.clip(two);
  const glint = ((ts * 0.09) % 260) - 80;
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.beginPath(); ctx.moveTo(glint, 0); ctx.lineTo(glint + 14, 0); ctx.lineTo(glint - 26, 106); ctx.lineTo(glint - 40, 106); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#1d0303";
  ctx.lineWidth = 2;
  ctx.stroke(two);
  if (state.disgustStamp) drawDisgustStamp(ctx, ts);
  ctx.restore();
}

/** Slime sticker slapped across the 2 (drawn in the 2's own 66 x 106 space). */
function drawDisgustStamp(ctx: CanvasRenderingContext2D, ts: number): void {
  ctx.save();
  ctx.translate(36, 54);
  ctx.rotate(-1.02 + Math.sin(ts / 520) * 0.04);
  ctx.fillStyle = "#9be22d";
  ctx.strokeStyle = "#1d3306";
  ctx.lineWidth = 3;
  const slab = new Path2D("M-70-16L66-18Q76 0 68 15L40 14Q36 30 29 14L-4 16Q-9 36-17 16L-68 17Q-77 2-70-16Z");
  ctx.fill(slab);
  ctx.stroke(slab);
  ctx.font = "24px Impact, 'Arial Black', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#fff6c2";
  ctx.strokeText("DISGUSTING", 0, 0, 126);
  ctx.fillStyle = "#2a0b3d";
  ctx.fillText("DISGUSTING", 0, 0, 126);
  ctx.restore();
}
