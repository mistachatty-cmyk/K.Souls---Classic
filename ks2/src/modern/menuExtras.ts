/** Optional menu dressing: each block answers to one setting. */
import { ARENA_W, ARENA_H, SCOREBOARD_H } from "../game/constants";
import type { GameState } from "../game/types";

export function drawMenuExtras(ctx: CanvasRenderingContext2D, state: GameState, screen: string, ts: number): void {
  const W = ARENA_W, H = ARENA_H + SCOREBOARD_H;
  ctx.save();
  if (state.lokBackgroundEnabled) {
    ctx.globalAlpha = 0.06;
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 44px monospace";
    ctx.textAlign = "center";
    const drift = (ts * 0.02) % 180;
    for (let y = -90; y < H + 90; y += 90) for (let x = -180; x < W + 180; x += 180) {
      ctx.fillText("LOK", x + drift + (y % 180 ? 90 : 0), y);
    }
    ctx.globalAlpha = 1;
  }
  if (state.menuAdvancedTitle && screen === "menu") {
    ctx.strokeStyle = "rgba(154,134,240,0.8)";
    ctx.lineWidth = 2;
    const reach = 214 + Math.sin(ts / 400) * 8;
    for (const side of [-1, 1]) {
      const x = W / 2 + side * reach;
      ctx.beginPath(); ctx.moveTo(x - side * 18, 30); ctx.lineTo(x, 30); ctx.lineTo(x, 80); ctx.lineTo(x - side * 18, 80); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + side * 22, 55, 10, ts / 300 * side, ts / 300 * side + 4.4); ctx.stroke();
    }
  }
  if (state.menuCRT) {
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
    ctx.fillStyle = "rgba(120,255,160,0.05)";
    ctx.fillRect(0, (ts * 0.09) % H, W, 36);
  }
  ctx.restore();
}
