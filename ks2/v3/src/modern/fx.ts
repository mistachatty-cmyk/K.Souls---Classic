/** Modern-only effects. Each one is driven by a switch in Settings or Live Mods. */
import { ARENA_W, ARENA_H, SCOREBOARD_H, GRID_CELL_SIZE, CHAR_RADIUS } from "../game/constants";
import type { Character, GameState, Ghost } from "../game/types";
import { getTeamColor } from "../render/DrawEntities";
import { getWeaponTip } from "../core/EngineUtils";
import { levels, play } from "./audio";

interface Ring { x: number; y: number; r: number; max: number; life: number; color: string }
const tails = new WeakMap<Character, { x: number; y: number; tx: number; ty: number }[]>();
let rings: Ring[] = [];
let flash = 0;
let banner = { text: "", life: 0 };
let eventClock = 0;
let chaosClock = 0;
let flipClock = 0;
let dashClock = 0;
let saved: { mod: GameState["modifier"]; env: GameState["environment"] } | null = null;

export function resetFx(state: GameState): void {
  rings = []; flash = 0; banner = { text: "", life: 0 };
  eventClock = 0; chaosClock = 0; flipClock = 0; dashClock = 0;
  restoreChaos(state);
}

function restoreChaos(state: GameState) {
  if (!saved) return;
  state.modifier = saved.mod; state.environment = saved.env; saved = null;
}

export function announce(text: string): void { banner = { text, life: 1800 }; }

export function onImpact(state: GameState, x: number, y: number, speed: number): void {
  play(speed > 9 ? "heavy" : "hit", state.sound);
  if (speed <= 9) return;
  rings.push({ x, y, r: 4, max: 44, life: 1, color: "#ffffff" });
  if (state.criticalFlash) flash = 0.35;
  if (state.timeDilation) state.timeScale = Math.min(state.timeScale, 0.4);
}

export function onKnockout(state: GameState, c: Character): void {
  play("ko", state.sound);
  rings.push({ x: c.x, y: c.y, r: 6, max: 70, life: 1, color: getTeamColor(c.team, state.theme, c.kineticType, 0) });
}

/** Gravity after Gravity Inversion has had its say. */
export function gravitySign(state: GameState): number {
  return state.gravityInversion && Math.floor(flipClock / 6000) % 2 === 1 ? -1 : 1;
}

/** Once per frame while a match is running. */
export function stepFx(state: GameState, chars: Character[], dt: number): void {
  flipClock = state.gravityInversion ? flipClock + dt : 0;
  flash = Math.max(0, flash - dt / 250);
  banner.life -= dt;
  rings = rings.filter((ring) => {
    ring.r += (ring.max - ring.r) * 0.18;
    ring.life -= dt / 420;
    return ring.life > 0;
  });
  const alive = chars.filter((c) => !c.dead);

  if (state.aiDash) {
    dashClock += dt;
    if (dashClock > 1200) {
      dashClock = 0;
      for (const c of alive) {
        const foe = alive.find((o) => o.team !== c.team && Math.hypot(o.x - c.x, o.y - c.y) < 220);
        if (!foe || Math.random() > 0.45) continue;
        const d = Math.hypot(foe.x - c.x, foe.y - c.y) || 1;
        c.vx += ((foe.x - c.x) / d) * 9;
        c.vy += ((foe.y - c.y) / d) * 9;
      }
    }
  }

  if (state.dimKnockout) {
    for (const c of alive) {
      if (c.flashFrames > 0 && Math.hypot(c.vx, c.vy) > 14) {
        c.hp = 0;
        rings.push({ x: c.x, y: c.y, r: 90, max: 2, life: 1, color: "#ff00ff" });
        announce("BANISHED");
      }
    }
  }

  if (state.chaosTheory && alive.length > 1) {
    eventClock += dt;
    if (eventClock > 8000) {
      eventClock = 0;
      play("event", state.sound);
      const pick = Math.floor(Math.random() * 4);
      if (pick === 0) {
        announce("SHOCKWAVE");
        for (const c of alive) {
          const dx = c.x - ARENA_W / 2, dy = c.y - (SCOREBOARD_H + ARENA_H / 2), d = Math.hypot(dx, dy) || 1;
          c.vx += (dx / d) * 12; c.vy += (dy / d) * 12;
        }
      } else if (pick === 1) {
        announce("SECOND WIND");
        for (const c of alive) c.hp = Math.min(c.maxHp, c.hp + c.maxHp * 0.35);
      } else if (pick === 2) {
        announce("OVERCLOCK");
        for (const c of alive) { c.vx *= 2.2; c.vy *= 2.2; c.angularV *= 3; }
      } else {
        announce("SWITCHAROO");
        const a = alive[0], b = alive[alive.length - 1];
        [a.x, a.y, b.x, b.y] = [b.x, b.y, a.x, a.y];
      }
    }
  }

  if (state.chaosMode) {
    chaosClock += dt;
    if (!saved || chaosClock > 10000) {
      chaosClock = 0;
      saved = saved ?? { mod: state.modifier, env: state.environment };
      const mods = ["none", "titans", "magnet", "repel", "gravity_well", "vampire_kiss", "chaos_vortex"] as const;
      const envs = ["none", "ice", "bouncy", "storm", "wrap", "blackhole", "magnetic_fields"] as const;
      state.modifier = mods[Math.floor(Math.random() * mods.length)];
      state.environment = envs[Math.floor(Math.random() * envs.length)];
      announce(`CHAOS: ${state.modifier.replace(/_/g, " ")} / ${state.environment.replace(/_/g, " ")}`.toUpperCase());
      play("event", state.sound);
    }
  } else {
    restoreChaos(state);
  }
}

/** Under the fighters, in world space. */
export function drawUnder(ctx: CanvasRenderingContext2D, state: GameState, chars: Character[], ghosts: Ghost[], ts: number): void {
  const cx = ARENA_W / 2, cy = SCOREBOARD_H + ARENA_H / 2;
  if (state.dynamicArena) {
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const r = ((ts * 0.03 + i * 90) % 540) + 10;
      ctx.strokeStyle = `rgba(140,110,255,${0.22 * (1 - r / 550)})`;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // Centre ring gives the floor a focal point.
  ctx.strokeStyle = "rgba(255,255,255,0.10)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, 74, 0, Math.PI * 2); ctx.stroke();
  if (state.arenaTitle) {
    ctx.fillStyle = "rgba(255,255,255,0.09)";
    ctx.font = "bold 78px monospace";
    ctx.textAlign = "center";
    ctx.fillText("KINETIC SOULS", cx, cy + 26);
  }
  if (state.optGridDebug) {
    const counts = new Map<string, number>();
    for (const c of chars) if (!c.dead) {
      const key = `${Math.floor(c.x / GRID_CELL_SIZE)},${Math.floor(c.y / GRID_CELL_SIZE)}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    ctx.font = "10px monospace";
    ctx.textAlign = "left";
    for (const [key, n] of counts) {
      const [gx, gy] = key.split(",").map(Number);
      ctx.strokeStyle = "#00ff88"; ctx.lineWidth = 1;
      ctx.strokeRect(gx * GRID_CELL_SIZE, gy * GRID_CELL_SIZE, GRID_CELL_SIZE, GRID_CELL_SIZE);
      ctx.fillStyle = "#00ff88";
      ctx.fillText(String(n), gx * GRID_CELL_SIZE + 3, gy * GRID_CELL_SIZE + 11);
    }
  }
  if (state.soulEchoes) {
    for (const g of ghosts) {
      if (!g.active) continue;
      const age = 1 - g.life / g.maxLife;
      ctx.strokeStyle = getTeamColor(g.team, state.theme);
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const p = age - i * 0.16;
        if (p <= 0) continue;
        ctx.globalAlpha = Math.max(0, 1 - p);
        ctx.beginPath(); ctx.arc(g.x, g.y, 8 + p * 46, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
  for (const c of chars) {
    if (c.dead) continue;
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath(); ctx.ellipse(c.x, c.y + CHAR_RADIUS * c.scale, CHAR_RADIUS * c.scale, 5 * c.scale, 0, 0, Math.PI * 2); ctx.fill();
    if (!state.neonAfterimage && !state.weaponTrails) continue;
    const trail = tails.get(c) ?? [];
    const [tx, ty] = getWeaponTip(c);
    // A fighter slot reused from the pool starts somewhere else: drop the old tail.
    if (trail.length && Math.hypot(trail[trail.length - 1].x - c.x, trail[trail.length - 1].y - c.y) > 80) trail.length = 0;
    trail.push({ x: c.x, y: c.y, tx, ty });
    if (trail.length > 10) trail.shift();
    tails.set(c, trail);
    const color = getTeamColor(c.team, state.theme, c.kineticType, ts);
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    for (let i = 1; i < trail.length; i++) {
      ctx.globalAlpha = (i / trail.length) * 0.55;
      if (state.neonAfterimage) {
        ctx.shadowBlur = 14; ctx.shadowColor = color; ctx.lineWidth = 10 * c.scale * (i / trail.length);
        ctx.beginPath(); ctx.moveTo(trail[i - 1].x, trail[i - 1].y); ctx.lineTo(trail[i].x, trail[i].y); ctx.stroke();
        ctx.shadowBlur = 0;
      }
      if (state.weaponTrails && c.weapon !== "none") {
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(trail[i - 1].tx, trail[i - 1].ty); ctx.lineTo(trail[i].tx, trail[i].ty); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
}

/** Over the fighters, in world space. */
export function drawOverWorld(ctx: CanvasRenderingContext2D): void {
  for (const ring of rings) {
    ctx.globalAlpha = Math.max(0, ring.life);
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = 1 + 3 * ring.life;
    ctx.beginPath(); ctx.arc(ring.x, ring.y, Math.max(1, ring.r), 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** Screen space, after the camera. */
export function drawScreen(ctx: CanvasRenderingContext2D, state: GameState, ts: number): void {
  const top = SCOREBOARD_H, cx = ARENA_W / 2, cy = top + ARENA_H / 2;
  const vignette = ctx.createRadialGradient(cx, cy, ARENA_H * 0.45, cx, cy, ARENA_W * 0.62);
  vignette.addColorStop(0, "transparent");
  vignette.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, top, ARENA_W, ARENA_H);
  if (state.environment === "sandstorm" || state.environment === "dense_fog") {
    const sand = state.environment === "sandstorm";
    ctx.fillStyle = sand ? "rgba(194,178,128,0.22)" : "rgba(190,200,210,0.34)";
    ctx.fillRect(0, top, ARENA_W, ARENA_H);
  }
  if (state.audioVisualizer) {
    const data = levels();
    const w = ARENA_W / data.length;
    for (let i = 0; i < data.length; i++) {
      const h = 3 + (data[i] / 255) * 80;
      ctx.fillStyle = `hsla(${200 + i * 5},90%,62%,0.45)`;
      ctx.fillRect(i * w + 1, top + ARENA_H - h, w - 2, h);
    }
  }
  if (flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${flash * 0.6})`;
    ctx.fillRect(0, top, ARENA_W, ARENA_H);
  }
  if (state.passportBorder) {
    ctx.strokeStyle = `hsl(${(ts * 0.08) % 360},95%,62%)`;
    ctx.lineWidth = 5;
    ctx.shadowBlur = 16; ctx.shadowColor = ctx.strokeStyle as string;
    ctx.strokeRect(3, top + 3, ARENA_W - 6, ARENA_H - 6);
    ctx.shadowBlur = 0;
  }
  if (banner.life > 0) {
    ctx.globalAlpha = Math.min(1, banner.life / 400);
    ctx.font = "bold 24px monospace";
    ctx.textAlign = "center";
    const w = ctx.measureText(banner.text).width + 36;
    ctx.fillStyle = "rgba(10,8,24,0.85)";
    ctx.fillRect(cx - w / 2, top + 40, w, 40);
    ctx.fillStyle = "#ffd700";
    ctx.fillText(banner.text, cx, top + 68);
    ctx.globalAlpha = 1;
  }
}
