/** Host Game / Join Game. The host runs the match; the guest sends spawns and draws what the host sends. */
import type { Character, Projectile, GameState } from "../game/types";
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
const SHARED = ["mode", "theme", "p1Score", "p2Score", "timeLeft", "scoreLimit", "winner", "over", "running", "paused", "xxlMode", "environment", "modifier"] as const;

export interface Snapshot { state: Record<string, unknown>; chars: Character[]; projs: Projectile[] }

const slim = (c: Character) => {
  const out: Record<string, unknown> = { parts: [], trail: [], dead: false };
  for (const k of FIELDS) { const v = c[k]; out[k] = typeof v === "number" ? Math.round(v * 100) / 100 : v; }
  return out;
};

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
  constructor(private hooks: Hooks) {}

  get guest() { return this.status.role === "guest"; }
  get hosting() { return this.status.role === "host" && this.status.peer; }

  private set(patch: Partial<OnlineStatus>) { this.status = { ...this.status, ...patch }; this.hooks.status(this.status); }

  open(role: "host" | "guest", code: string) {
    this.close();
    this.set({ role, code, peer: false, note: "Connecting..." });
    this.link = openLink(code, (m) => this.receive(m), (ok) => {
      this.set({ note: ok ? (role === "host" ? "Waiting for your challenger..." : "Looking for the host...") : "Cannot reach the server. Check your connection." });
      if (ok && role === "guest") this.link?.send({ t: "hello" });
    });
    this.timers.push(window.setInterval(() => {
      if (this.status.role === "guest" && !this.status.peer) this.link?.send({ t: "hello" });
      if (this.status.peer) {
        this.link?.send({ t: "ping" });
        if (Date.now() - this.lastHeard > 12000) { this.set({ peer: false, note: "The other player dropped." }); this.hooks.peerLeft(); }
      }
    }, 1500));
  }

  private receive(m: NetMessage) {
    this.lastHeard = Date.now();
    const role = this.status.role;
    if (role === "host" && m.t === "hello") {
      this.link?.send({ t: "welcome" });
      if (!this.status.peer) this.set({ peer: true, note: "Challenger connected." });
    } else if (role === "guest" && m.t === "welcome") {
      if (!this.status.peer) this.set({ peer: true, note: "Connected. Waiting for the host to start." });
    } else if (role === "host" && m.t === "spawn") this.hooks.remoteSpawn();
    else if (role === "guest" && m.t === "snap") this.hooks.applySnapshot(m as unknown as Snapshot);
    else if (m.t === "bye") { this.set({ peer: false, note: "The other player left." }); this.hooks.peerLeft(); }
  }

  /** Host: call every frame. Sends the match about ten times a second. */
  tick(dt: number, state: GameState, chars: Character[], projs: Projectile[]) {
    if (!this.hosting) return;
    this.sinceSnap += dt;
    if (this.sinceSnap < 100) return;
    this.sinceSnap = 0;
    this.link?.send(packSnapshot(state, chars, projs));
  }

  spawn() { this.link?.send({ t: "spawn" }); }

  close() {
    if (this.link && this.status.peer) this.link.send({ t: "bye" });
    this.timers.forEach(clearInterval);
    this.timers = [];
    this.link?.close();
    this.link = null;
    if (this.status.role !== "off") this.set({ ...offline });
  }
}
