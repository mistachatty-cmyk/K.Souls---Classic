/** Host Game / Join Game. The host runs the match; the guest sends spawns and draws what the host sends. */
import type { Character, Projectile, GameState } from "../game/types";
import { BASE_PARTS } from "../game/constants";
import { openLink, type Link, type NetMessage } from "./net";

export type Role = "off" | "host" | "guest";
export interface OnlineStatus { role: Role; code: string; peer: boolean; note: string }
export const offline: OnlineStatus = { role: "off", code: "", peer: false, note: "" };

export interface Hooks {
  status(s: OnlineStatus): void;
  remoteSpawn(): void;
  applySnapshot(m: Snapshot): void;
  peerLeft(): void;
}

const FIELDS = ["id", "team", "x", "y", "vx", "vy", "angle", "hp", "maxHp", "flashFrames", "scale", "weapon", "originalWeapon", "kineticType", "skin", "shieldHp", "isBoss", "stunTime", "mass"] as const;
const SHARED = ["mode", "theme", "p1Score", "p2Score", "timeLeft", "scoreLimit", "winner", "over", "running", "paused", "xxlMode", "environment", "modifier", "ruleObjects", "glitch"] as const;

export interface Snapshot { state: Record<string, unknown>; chars: Character[]; projs: Projectile[] }

const slim = (c: Character) => {
  const out: Record<string, unknown> = { parts: [], trail: [], dead: false };
  for (const k of FIELDS) { const v = c[k]; out[k] = typeof v === "number" ? Math.round(v * 100) / 100 : v; }
  return out;
};

/** Bodies never change shape after spawning, so they are rebuilt here instead of being sent. */
export function rebuildBodies(chars: Character[]) {
  for (const c of chars) c.parts = BASE_PARTS.map((p) => ({ ...p, ox: p.ox * c.scale, oy: p.oy * c.scale, r: p.r * c.scale }));
}

export function packSnapshot(state: GameState, chars: Character[], projs: Projectile[]): NetMessage {
  const shared: Record<string, unknown> = {};
  for (const k of SHARED) shared[k] = (state as unknown as Record<string, unknown>)[k];
  if (shared.timeLeft === Infinity) shared.timeLeft = -1;
  if (shared.scoreLimit === Infinity) shared.scoreLimit = -1;
  return { t: "snap", state: shared, chars: chars.filter((c) => !c.dead).slice(0, 80).map(slim), projs: projs.filter((p) => (p as { active?: boolean }).active !== false).slice(0, 40) };
}

export class Online {
  status: OnlineStatus = { ...offline };
  private link: Link | null = null;
  private timers: number[] = [];
  private lastHeard = 0;
  private sinceSnap = 0;
  private inMatch = false;
  private readonly me = Math.random().toString(36).slice(2, 10);
  private them = "";
  private refused = false;
  constructor(private hooks: Hooks) {}

  get guest() { return this.status.role === "guest"; }
  get hosting() { return this.status.role === "host" && this.status.peer; }

  private set(patch: Partial<OnlineStatus>) { this.status = { ...this.status, ...patch }; this.hooks.status(this.status); }

  open(role: "host" | "guest", code: string) {
    this.close();
    this.set({ role, code, peer: false, note: "Connecting..." });
    this.link = openLink(code, (m) => this.receive(m), (ok) => {
      this.set({ note: ok ? (role === "host" ? "Waiting for your challenger..." : "Looking for the host...") : "Cannot reach the server. Check your connection." });
      if (ok && role === "guest") this.hello();
    });
    this.timers.push(window.setInterval(() => {
      if (this.status.role === "guest" && !this.status.peer) this.hello();
      if (this.status.peer) {
        this.link?.send({ t: "ping", from: this.me });
        if (Date.now() - this.lastHeard > 12000) { this.them = ""; this.set({ peer: false, note: "The other player dropped." }); this.hooks.peerLeft(); }
      }
    }, 1500));
  }

  private hello() { if (!this.refused) this.link?.send({ t: "hello", from: this.me }); }

  /** A room holds two players: the host talks to one challenger, and each side ignores everyone else. */
  private receive(m: NetMessage) {
    const role = this.status.role, from = String(m.from ?? "");
    if (role === "host" && m.t === "hello") {
      if (this.them && this.them !== from) { this.link?.send({ t: "full", to: from, from: this.me }); return; }
      this.them = from;
      this.lastHeard = Date.now();
      this.link?.send({ t: "welcome", to: from, from: this.me });
      if (!this.status.peer) this.set({ peer: true, note: "Challenger connected." });
      return;
    }
    if (role === "guest" && (m.t === "welcome" || m.t === "full")) {
      if (m.to !== this.me || this.status.peer) return;
      if (m.t === "full") { this.refused = true; this.set({ note: "That room already has two players." }); return; }
      this.them = from;
      this.lastHeard = Date.now();
      this.set({ peer: true, note: "Connected. Waiting for the host to start." });
      return;
    }
    if (!this.them || from !== this.them) return;
    this.lastHeard = Date.now();
    if (role === "host" && m.t === "spawn") this.hooks.remoteSpawn();
    else if (role === "guest" && m.t === "snap") { const snap = m as unknown as Snapshot; rebuildBodies(snap.chars); this.hooks.applySnapshot(snap); }
    else if (role === "guest" && m.t === "lobby") { this.set({ note: "The host is in the menu." }); this.hooks.peerLeft(); }
    else if (m.t === "bye") { this.them = ""; this.set({ peer: false, note: "The other player left." }); this.hooks.peerLeft(); }
  }

  /** Host: tell the challenger once that the match was left for the menu. */
  lobby() {
    if (!this.inMatch || !this.hosting) return;
    this.inMatch = false;
    this.link?.send({ t: "lobby", from: this.me });
  }

  /** Host: call every frame. Sends the match about ten times a second. */
  tick(dt: number, state: GameState, chars: Character[], projs: Projectile[]) {
    if (!this.hosting) return;
    this.sinceSnap += dt;
    if (this.sinceSnap < 100) return;
    this.sinceSnap = 0;
    this.inMatch = true;
    this.link?.send({ ...packSnapshot(state, chars, projs), from: this.me });
  }

  spawn() { this.link?.send({ t: "spawn", from: this.me }); }

  close() {
    if (this.link && this.status.peer) this.link.send({ t: "bye", from: this.me });
    this.timers.forEach(clearInterval);
    this.timers = [];
    this.link?.close();
    this.link = null;
    this.them = "";
    this.refused = false;
    this.inMatch = false;
    if (this.status.role !== "off") this.set({ ...offline });
  }
}
