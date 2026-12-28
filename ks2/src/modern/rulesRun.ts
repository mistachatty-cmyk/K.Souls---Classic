/** Runs the switched-on upgrades during a match. Host side only; drawings travel in state.ruleObjects. */
import type { Character, GameState, KineticType } from "../game/types";
import { ARENA_W, ARENA_H, SCOREBOARD_H } from "../game/constants";
import { active } from "./rules";

export interface Host {
  state: GameState;
  chars: Character[];
  spawn(team: 1 | 2, type: KineticType, at?: { x: number; y: number }, boss?: boolean): Character;
  say(text: string): void;
  draft(): void;
  end(): void;
}

export interface Thing { k: "boulder" | "meteor" | "rain" | "zone" | "cure" | "alarm" | "meow" | "slam" | "point" | "mark" | "clash"; x: number; y: number; r: number; t: number; vx?: number; team?: number; n?: number }

const TOP = SCOREBOARD_H;
const midX = () => ARENA_W / 2, midY = () => SCOREBOARD_H + ARENA_H / 2;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const near = (c: Character, o: Thing, pad = 0) => Math.hypot(c.x - o.x, c.y - o.y) < o.r + pad;
const read = <T>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(`kinetic-souls-2.${k}`) ?? "null") ?? d; } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(`kinetic-souls-2.${k}`, JSON.stringify(v)); } catch { /* storage blocked */ } };

const WAVES: [string, KineticType][] = [["The Grunts", "standard"], ["Quick Blades", "assassin"], ["The Wall", "tank"], ["Shadow Step", "ninja"], ["Dead Walk", "zombie"], ["Hex Circle", "mage"], ["The Swarm", "wasp"], ["Heavy Hands", "giant"]];
const LEADERS = ["Vex", "Morrow", "Brackk", "Sable", "Quill", "Ruin"];
const BOSSES = ["Iron Warden", "Glass Tyrant", "Static King", "The Archivist", "Last Signal"];
const WEEKLY = [["Redline", "fast"], ["Colossus", "huge"], ["Bulwark", "armored"]] as const;
export const weekNumber = (now = Date.now()) => Math.floor((now / 86400000 + 3) / 7);
export const deviceCap = () => (typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches ? 160 : 360);

export class RulesRun {
  things: Thing[] = [];
  objective = "";
  hardest = 0;
  wave = 0;
  trophies: string[] = [];
  private clock = 0;
  private mode = "";
  private xl = false;
  private on(id: string) { return active(id, this.mode, this.xl); }
  private timers: Record<string, number> = {};
  private done = new Set<string>();
  private streak = new Map<number, number>();
  private waveIds: Character[] = [];
  private leader: { c: Character; name: string } | null = null;
  private seenBoss = new Map<Character, { name: string; hp: number; charge: number }>();
  private taps = 0;
  private generals: (Character | null)[] = [null, null, null];
  private hold: { x: number; y: number; t: number } | null = null;
  series = { p1: 0, p2: 0, game: 1 };

  reset(mode: string, keepSeries: boolean) {
    const series = keepSeries && mode === "timer" && this.series.p1 < 2 && this.series.p2 < 2 ? this.series : { p1: 0, p2: 0, game: 1 };
    Object.assign(this, new RulesRun(), { series });
  }

  /** True the first time only. */
  private once(key: string) { if (this.done.has(key)) return false; this.done.add(key); return true; }
  private every(key: string, ms: number, dt: number) {
    this.timers[key] = (this.timers[key] ?? 0) + dt;
    if (this.timers[key] < ms) return false;
    this.timers[key] = 0; return true;
  }
  private drop(k: Thing["k"]) { this.things = this.things.filter((o) => o.k !== k); }
  private has(k: Thing["k"]) { return this.things.find((o) => o.k === k); }
  private live(h: Host, team?: number) { return h.chars.filter((c) => !c.dead && (team === undefined || c.team === team)); }
  private hurt(c: Character, n: number) { c.hp -= n; c.flashFrames = 3; }
  full(state: GameState, chars: Character[]) { return !!state.xxlMode && this.on("cap") && chars.filter((c) => !c.dead).length >= deviceCap(); }

  step(h: Host, dt: number) {
    const s = h.state;
    this.clock += dt;
    this.objective = "";
    this.mode = s.mode; this.xl = !!s.xxlMode;
    this.timer(h, dt);
    this.score(h);
    this.unlimited(h, dt);
    this.horde(h, dt);
    this.infection(h, dt);
    this.bossRush(h, dt);
    this.xxl(h, dt);
    this.moveThings(h, dt);
    (s as unknown as { ruleObjects: unknown }).ruleObjects = { things: this.things, objective: this.objective };
  }

  private timer(h: Host, dt: number) {
    const s = h.state;
    if (this.on("finalRush") && s.timeLeft <= 30 && this.once("rush")) {
      this.live(h).forEach((c) => { c.vx *= 1.35; c.vy *= 1.35; });
      for (let i = 0; i < 3; i++) { h.spawn(1, "assassin"); h.spawn(2, "assassin"); }
      h.say("FINAL RUSH");
    }
    if (this.done.has("rush")) this.objective = "FINAL RUSH";
    if (this.on("boulder") && this.every("boulder", 22000, dt)) this.boulder(h);
    if (this.on("comeback") && Math.abs(s.p1Score - s.p2Score) >= 3 && this.every("comeback", 8000, dt)) {
      const team = s.p1Score < s.p2Score ? 1 : 2;
      this.live(h, team).forEach((c) => { c.hp = c.maxHp; c.vx *= 1.3; c.vy *= 1.3; });
      h.say(team === 1 ? "PLAYER 1 SURGES" : "PLAYER 2 SURGES");
    }
    if (this.on("bestOf3")) this.objective = `${this.objective}  GAME ${this.series.game} OF 3  (${this.series.p1}-${this.series.p2})`.trim();
  }

  private score(h: Host) {
    const s = h.state, lead = Math.max(s.p1Score, s.p2Score), limit = s.scoreLimit;
    if (s.mode === "score") this.objective = `FIRST TO ${limit}`;
    if (this.on("matchPoint") && lead === limit - 1 && this.once(`mp${s.p1Score}-${s.p2Score}`) && this.once("mp")) { s.timeScale = 0.3; h.say("MATCH POINT"); }
    if (this.on("halftime") && lead >= Math.ceil(limit / 2) && this.once("half")) h.draft();
    this.drop("mark");
    if (this.on("bounty")) {
      let best: Character | undefined, n = 2;
      for (const c of this.live(h)) { const k = this.streak.get(c.id) ?? 0; if (k > n) { n = k; best = c; } }
      if (best) this.things.push({ k: "mark", x: best.x, y: best.y, r: 24, t: 1, team: best.team, n });
    }
  }

  private unlimited(h: Host, dt: number) {
    const s = h.state, total = s.p1Score + s.p2Score, tier = Math.floor(total / 25);
    if (s.mode === "unlimited") this.objective = `KNOCKOUTS ${total}`;
    if (this.on("milestones") && tier > 0 && this.once(`tier${tier}`)) {
      this.live(h).forEach((c) => { c.maxHp = Math.round(c.maxHp * 1.05); c.hp = c.maxHp; });
      h.say(`BLOCK ${tier}  -  EVERYONE TOUGHENS`);
    }
    if (this.on("walls") && tier >= 1 && !s.xxlMode) {
      const wrap = tier >= 2;
      if (this.once(wrap ? "wrap" : "zap")) h.say(wrap ? "THE WALLS OPEN" : "ELECTRIC WALLS");
      this.objective += wrap ? "  -  OPEN WALLS" : "  -  ELECTRIC WALLS";
      for (const c of this.live(h)) {
        const left = c.x < 30, right = c.x > ARENA_W - 30;
        if (!left && !right) continue;
        const inward = left ? c.vx > 0 : c.vx < 0;
        if (!inward) continue;
        if (wrap) { c.x = left ? ARENA_W - 34 : 34; c.vx = -c.vx; }
        else { c.vx = Math.max(-18, Math.min(18, c.vx * 1.5)); c.flashFrames = 3; }
      }
    }
    if (this.on("events") && this.every("events", 25000, dt)) {
      const pick = Math.floor(Math.random() * 3);
      if (pick === 0) this.boulder(h);
      else if (pick === 1) { for (let i = 0; i < 5; i++) this.things.push({ k: "meteor", x: rand(60, ARENA_W - 60), y: rand(TOP + 50, TOP + ARENA_H - 50), r: 55, t: 1200 + i * 250 }); h.say("METEOR SHOWER"); }
      else { this.things.push({ k: "rain", x: midX(), y: midY(), r: 170, t: 5000 }); h.say("HEALING RAIN"); }
    }
    if (this.on("watch") && this.every("watch", 1200, dt)) {
      for (const team of [1, 2] as const) if (this.live(h, team).length < 14) h.spawn(team, (["standard", "tank", "assassin", "ninja", "mage"] as KineticType[])[Math.floor(Math.random() * 5)]);
    }
  }

  private horde(h: Host, dt: number) {
    const s = h.state;
    if (this.on("waves")) {
      if (!this.waveIds.some((c) => !c.dead)) {
        if (this.every("breather", this.wave ? 3000 : 800, dt)) this.nextWave(h);
        else if (this.wave) this.objective = "BREATHE  -  NEXT WAVE COMING";
      } else this.objective = `WAVE ${this.wave}  -  ${WAVES[(this.wave - 1) % WAVES.length][0].toUpperCase()}`;
    }
    if (this.leader && !this.leader.c.dead) this.objective = `WAVE ${this.wave}  -  LEADER ${this.leader.name.toUpperCase()}`;
    if (this.on("meow") && !this.has("meow") && s.p1Score >= 6 && this.every("meow", 14000, dt)) {
      this.things.push({ k: "meow", x: rand(80, midX()), y: rand(TOP + 60, TOP + ARENA_H - 60), r: 20, t: 12000 });
      h.say("MEOW BOMB DROPPED");
    }
    if (this.on("endless") && s.p1Score >= 50 && this.once("past50")) h.say("SURVIVED  -  NOW ENDLESS");
    if (this.on("endless") && this.done.has("past50")) this.objective = `ENDLESS  -  ${s.p1Score} KNOCKOUTS`;
  }

  private nextWave(h: Host) {
    this.wave++;
    const [name, type] = WAVES[(this.wave - 1) % WAVES.length];
    const count = Math.min(16, 4 + this.wave * 2);
    this.waveIds = [];
    for (let i = 0; i < count; i++) this.waveIds.push(h.spawn(2, type));
    h.say(`WAVE ${this.wave}  -  ${name.toUpperCase()}`);
    if (this.on("leaders") && this.wave % 3 === 0) {
      const grudge = read<string>("grudge", "");
      const who = grudge || LEADERS[(this.wave / 3 - 1) % LEADERS.length];
      const c = h.spawn(2, "juggernaut", undefined, true);
      c.maxHp = c.hp = Math.round(c.maxHp * (1.5 + this.wave * 0.2));
      this.leader = { c, name: who };
      this.waveIds.push(c);
      h.say(grudge ? `${who.toUpperCase()} REMEMBERS YOU` : `${who.toUpperCase()} LEADS THEM`);
    }
  }

  private infection(h: Host, dt: number) {
    const survivors = this.live(h, 1), zombies = this.live(h, 2);
    if (this.on("playZombie")) this.objective = "YOU ARE THE OUTBREAK";
    if (this.on("safeZone")) {
      let z = this.has("zone");
      if (!z || this.every("zone", 15000, dt)) {
        this.drop("zone");
        z = { k: "zone", x: rand(220, ARENA_W - 220), y: rand(TOP + 180, TOP + ARENA_H - 180), r: 170, t: 1 };
        this.things.push(z);
        if (this.clock > 2000) h.say("THE SAFE ZONE MOVES");
      }
      for (const c of survivors) {
        if (near(c, z)) continue;
        this.hurt(c, dt * 0.004);
        c.vx += (z.x - c.x) * 0.0006; c.vy += (z.y - c.y) * 0.0006;
      }
    }
    if (this.on("cure") && !this.has("cure") && this.every("cure", 12000, dt)) this.things.push({ k: "cure", x: rand(100, ARENA_W - 100), y: rand(TOP + 60, TOP + ARENA_H - 60), r: 20, t: 10000 });
    if (this.on("alarm") && !this.has("alarm") && this.every("alarm", 17000, dt)) {
      this.things.push({ k: "alarm", x: rand(100, ARENA_W - 100), y: rand(TOP + 80, TOP + ARENA_H - 80), r: 55, t: 3500 });
      h.say("PANIC ALARM  -  TAP IT");
    }
    if (this.on("glitch")) (h.state as unknown as { glitch: number }).glitch = zombies.length / Math.max(1, zombies.length + survivors.length);
  }

  private bossRush(h: Host, dt: number) {
    const bosses = this.live(h).filter((c) => c.isBoss && c.team === 2);
    this.drop("slam"); this.drop("clash");
    for (const b of bosses) {
      let m = this.seenBoss.get(b);
      if (!m) {
        const weekly = this.on("weekly") && h.state.bossWave >= 5 ? WEEKLY[weekNumber() % WEEKLY.length] : null;
        if (weekly) {
          if (weekly[1] === "fast") { b.vx *= 1.8; b.vy *= 1.8; } else if (weekly[1] === "huge") { b.scale *= 1.5; b.mass *= 2; } else { b.maxHp = b.hp = Math.round(b.maxHp * 1.6); }
        }
        m = { name: weekly ? `${weekly[0]}, Boss of the Week` : BOSSES[(h.state.bossWave - 1) % BOSSES.length], hp: b.hp, charge: 0 };
        this.seenBoss.set(b, m);
        if (this.on("intro")) { h.say(`WAVE ${h.state.bossWave}  -  ${m.name.toUpperCase()}`); h.state.timeScale = 0.25; }
      }
      if (this.on("slam")) {
        const before = this.timers[`slam${b.id}`] ?? 0;
        this.timers[`slam${b.id}`] = before + dt;
        if (this.timers[`slam${b.id}`] > 6000) {
          m.charge = this.timers[`slam${b.id}`] - 6000;
          if (m.charge >= 1500) {
            this.live(h, 1).forEach((c) => { if (Math.hypot(c.x - b.x, c.y - b.y) < 170) { this.hurt(c, 45); c.vx = (c.x - b.x) * 0.12; c.vy = (c.y - b.y) * 0.12; } });
            h.state.shakeFrames += 200; this.timers[`slam${b.id}`] = 0; m.charge = 0;
          } else {
            b.vx *= 0.9; b.vy *= 0.9;
            if (b.hp < m.hp) b.hp -= m.hp - b.hp; // weak point: double damage while charging
            this.things.push({ k: "slam", x: b.x, y: b.y, r: 170, t: m.charge / 1500 });
            this.objective = "SLAM CHARGING  -  WEAK POINT OPEN";
          }
        }
      }
      m.hp = b.hp;
    }
    if (this.on("clash") && bosses.length) {
      let t = this.timers.clashLeft ?? 0;
      if (t <= 0 && this.every("clash", 14000, dt)) { t = 3000; this.taps = 0; h.say("CLASH  -  TAP FAST"); }
      if (t > 0) {
        t -= dt;
        const b = bosses[0];
        this.things.push({ k: "clash", x: b.x, y: b.y, r: 60, t: Math.max(0, t / 3000), n: this.taps });
        this.objective = `CLASH  ${Math.min(this.taps, 6)} OF 6`;
        if (this.taps >= 6) { this.hurt(b, b.maxHp * 0.15); b.stunTime = 1500; h.say("CLASH WON"); t = 0; }
        else if (t <= 0) { this.live(h, 1).forEach((c) => this.hurt(c, 12)); h.say("CLASH LOST"); }
        this.timers.clashLeft = t;
      }
    }
  }

  private xxl(h: Host, dt: number) {
    const s = h.state, m = s.xxlMode ? parseInt(s.xxlScale) || 3 : 1;
    const w = ARENA_W * m, hh = ARENA_H * m, x0 = -ARENA_W * ((m - 1) / 2), y0 = TOP - ARENA_H * ((m - 1) / 2);
    if (this.on("capture")) {
      if (!this.has("point")) for (const f of [0.3, 0.5, 0.7]) this.things.push({ k: "point", x: x0 + w * f, y: y0 + hh * (f === 0.5 ? 0.3 : 0.65), r: 130, t: 1, team: 0 });
      for (const p of this.things.filter((o) => o.k === "point")) {
        let a = 0, b = 0;
        for (const c of this.live(h)) if (near(c, p)) { if (c.team === 1) a++; else if (c.team === 2) b++; }
        if (a !== b) p.team = a > b ? 1 : 2;
      }
      if (this.every("reinforce", 8000, dt)) for (const p of this.things.filter((o) => o.k === "point" && o.team)) if (!this.full(s, h.chars)) for (let i = 0; i < 2; i++) h.spawn(p.team as 1 | 2, "standard", { x: p.x + rand(-40, 40), y: p.y + rand(-40, 40) });
    }
    if (this.on("generals") && this.once("generals")) {
      for (const team of [1, 2] as const) { const g = h.spawn(team, "giant", undefined, true); g.maxHp = g.hp = g.maxHp * 4; this.generals[team] = g; }
      h.say("THE GENERALS TAKE THE FIELD");
    }
    this.things = this.things.filter((o) => !(o.k === "mark" && o.r === 50));
    for (const team of [1, 2]) { const g = this.generals[team]; if (g && !g.dead) this.things.push({ k: "mark", x: g.x, y: g.y, r: 50, t: 1, team }); }
    if (this.hold) { this.hold.t -= dt; if (this.hold.t <= 0) this.hold = null; }
    if (this.on("cap") && this.full(s, h.chars)) this.objective = `ARMY LIMIT ${deviceCap()}`;
  }

  private boulder(h: Host) {
    const wide = this.xl ? ARENA_W : 0; // the XL field reaches further left
    this.things.push({ k: "boulder", x: -40 - wide, y: rand(TOP + 90, TOP + ARENA_H - 90), r: 38, t: this.xl ? 15000 : 9000, vx: 0.22 });
    h.say("BOULDER");
  }

  private moveThings(h: Host, dt: number) {
    for (const o of this.things) {
      if (o.k === "boulder") {
        o.x += (o.vx ?? 0.2) * dt; o.t -= dt;
        for (const c of this.live(h)) if (near(c, o, 14)) { this.hurt(c, dt * 0.09); c.vx = 9; c.vy = c.y < o.y ? -8 : 8; }
      } else if (o.k === "meteor") {
        o.t -= dt;
        if (o.t <= 0) { this.live(h).forEach((c) => { if (near(c, o)) this.hurt(c, 40); }); h.state.shakeFrames += 120; }
      } else if (o.k === "rain") {
        o.t -= dt;
        for (const c of this.live(h)) if (near(c, o)) c.hp = Math.min(c.maxHp, c.hp + dt * 0.012);
      } else if (o.k === "cure") {
        o.t -= dt;
        const taker = this.live(h, 1).find((c) => near(c, o, 14));
        if (taker) {
          let z: Character | undefined, d = Infinity;
          for (const c of this.live(h, 2)) { const k = Math.hypot(c.x - o.x, c.y - o.y); if (k < d) { d = k; z = c; } }
          if (z) { z.dead = true; h.spawn(1, "standard", { x: z.x, y: z.y }); h.say("CURED"); }
          o.t = 0;
        }
      } else if (o.k === "alarm") o.t -= dt;
      else if (o.k === "meow") {
        o.t -= dt;
        if (this.live(h, 1).some((c) => near(c, o, 14))) {
          this.live(h, 2).forEach((c) => { if (Math.hypot(c.x - o.x, c.y - o.y) < 190) this.hurt(c, 80); });
          h.state.shakeFrames += 200; h.say("MEOW"); o.t = 0;
        }
      }
    }
    this.things = this.things.filter((o) => o.t > 0 && o.x < ARENA_W + 60 + (h.state.xxlMode ? ARENA_W * 3 : 0));
  }

  onKill(h: Host, victim: Character, killer: Character | undefined) {
    const s = h.state;
    this.hardest = Math.max(this.hardest, Math.round(Math.hypot(victim.vx, victim.vy) * 10));
    if (killer) {
      this.streak.set(killer.id, (this.streak.get(killer.id) ?? 0) + 1);
      if (this.on("bounty") && (this.streak.get(victim.id) ?? 0) >= 3) {
        if (killer.team === 1) s.p1Score += 2; else if (killer.team === 2) s.p2Score += 2;
        h.say("BOUNTY CLAIMED  +2");
      }
    }
    const boss = this.seenBoss.get(victim);
    if (boss && this.on("trophy")) {
      const shelf = read<string[]>("trophies", []);
      if (!shelf.includes(boss.name)) write("trophies", [...shelf, boss.name]);
      this.trophies.push(boss.name);
      h.say(`TROPHY  -  ${boss.name.toUpperCase()}`);
    }
    if (this.leader?.c === victim) { write("grudge", ""); h.say(`${this.leader.name.toUpperCase()} FALLS`); this.leader = null; }
    const g = this.generals.indexOf(victim);
    if (g > 0) {
      if (g === 1) s.p2Score += 10; else s.p1Score += 10;
      this.live(h, g).forEach((c) => (c.stunTime = 1200));
      this.generals[g] = null;
      h.say(g === 1 ? "YOUR GENERAL FALLS" : "ENEMY GENERAL FALLS  +10");
    }
  }

  /** A tap on the arena, in world coordinates. */
  tap(h: Host, x: number, y: number) {
    this.mode = h.state.mode;
    this.taps++;
    const a = this.has("alarm");
    if (a && Math.hypot(a.x - x, a.y - y) < a.r + 15) {
      this.live(h, 2).forEach((c) => { c.stunTime = 2500; c.vx *= 0.1; c.vy *= 0.1; });
      a.t = 0; h.say("ZOMBIES FROZEN");
    }
  }

  look(x: number, y: number) { if (this.on("jump")) this.hold = { x, y, t: 4000 }; }
  camera(state: GameState, chars: Character[]): { x: number; y: number; zoom: number } | null {
    if (!state.xxlMode) return null;
    const m = parseInt(state.xxlScale) || 3;
    if (this.hold) return { x: this.hold.x, y: this.hold.y, zoom: 1 };
    if (!this.on("director")) return null;
    const live = chars.filter((c) => !c.dead);
    let best: Character | null = null, most = 0;
    for (let i = 0; i < live.length; i += 3) {
      const a = live[i];
      let n = 0;
      for (const b of live) if (b.team !== a.team && Math.abs(a.x - b.x) < 320 && Math.abs(a.y - b.y) < 220) n++;
      if (n > most) { most = n; best = a; }
    }
    return best ? { x: best.x, y: best.y, zoom: Math.max(0.5, 1.5 / m) } : null;
  }

  /** Called once when the match ends. Returns an extra line for the results screen. */
  finish(state: GameState, won: boolean): string {
    this.mode = state.mode; this.xl = !!state.xxlMode;
    const out: string[] = [];
    if (state.mode === "timer" && this.on("bestOf3")) {
      if (state.p1Score > state.p2Score) this.series.p1++; else if (state.p2Score > state.p1Score) this.series.p2++;
      out.push(this.series.p1 >= 2 ? "P1 takes the series" : this.series.p2 >= 2 ? "P2 takes the series" : `Series ${this.series.p1}-${this.series.p2}`);
      this.series.game++;
    }
    if (state.mode === "timer" && this.on("bigHit") && this.hardest) out.push(`Hardest hit ${this.hardest}`);
    if (state.mode === "score" && this.on("rivalry") && state.opponent === "pvp") {
      const rv = read("rivalry", { p1: 0, p2: 0 });
      if (state.p1Score > state.p2Score) rv.p1++; else if (state.p2Score > state.p1Score) rv.p2++;
      write("rivalry", rv); out.push(`All time P1 ${rv.p1} - P2 ${rv.p2}`);
    }
    if (state.mode === "horde") {
      if (!won && this.leader && !this.leader.c.dead) write("grudge", this.leader.name);
      if (this.on("endless")) { const best = Math.max(read("endless", 0), state.p1Score); write("endless", best); out.push(`Endless best ${best}`); }
      else if (this.wave) out.push(`Reached wave ${this.wave}`);
    }
    if (state.mode === "boss_rush") {
      if (this.on("trophy")) out.push(`Trophies ${read<string[]>("trophies", []).length}`);
      if (this.on("weekly")) {
        const wk = read("weekly", { week: 0, wave: 0 }), now = weekNumber();
        const wave = Math.max(wk.week === now ? wk.wave : 0, Math.min(5, state.bossWave));
        write("weekly", { week: now, wave }); out.push(`Week best wave ${wave}`);
      }
    }
    return out.join("  |  ");
  }
}

/** World-space drawings for the things above. */
export function drawThings(ctx: CanvasRenderingContext2D, state: GameState, time: number) {
  const data = (state as unknown as { ruleObjects?: { things: Thing[] } }).ruleObjects;
  if (!data) return;
  const ring = (o: Thing, color: string, width = 3, r = o.r) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, Math.PI * 2); ctx.stroke(); };
  const disc = (x: number, y: number, r: number, color: string) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
  const label = (o: Thing, text: string, dy: number, color = "#fff") => { ctx.fillStyle = color; ctx.font = "bold 13px monospace"; ctx.textAlign = "center"; ctx.fillText(text, o.x, o.y + dy); };
  ctx.save();
  for (const o of data.things) {
    if (o.k === "boulder") {
      ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.x / o.r);
      const g = ctx.createRadialGradient(-12, -12, 4, 0, 0, o.r);
      g.addColorStop(0, "#c9b8a8"); g.addColorStop(1, "#4a3a34");
      ctx.fillStyle = g; ctx.beginPath();
      for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2, r = o.r * (0.88 + ((i * 7) % 5) * 0.04); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#1d1210"; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-16, 4); ctx.lineTo(0, -6); ctx.lineTo(8, 10); ctx.lineTo(20, 2); ctx.stroke();
      ctx.restore();
    } else if (o.k === "meteor") {
      ring(o, "rgba(255,120,40,0.8)"); disc(o.x, o.y, o.r * Math.max(0, 1 - o.t / 1400), "rgba(255,120,40,0.3)");
      disc(o.x + o.t * 0.08, o.y - o.t * 0.2, 10, "#ffb347");
    } else if (o.k === "rain") {
      disc(o.x, o.y, o.r, "rgba(60,255,150,0.08)"); ctx.strokeStyle = "rgba(140,255,190,0.6)"; ctx.lineWidth = 2;
      for (let i = 0; i < 40; i++) { const x = o.x - o.r + ((i * 83) % (o.r * 2)), y = o.y - o.r + ((i * 47 + time * 0.3) % (o.r * 2)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 9); ctx.stroke(); }
    } else if (o.k === "zone") {
      disc(o.x, o.y, o.r, "rgba(80,220,255,0.07)"); ctx.setLineDash([12, 8]); ctx.lineDashOffset = -time * 0.03; ring(o, "#5fe0ff"); ctx.setLineDash([]); label(o, "SAFE ZONE", -o.r - 6, "#5fe0ff");
    } else if (o.k === "cure") {
      ring(o, "#7dffb0", 2, o.r + Math.sin(time * 0.008) * 4);
      ctx.fillStyle = "#e9fff2"; ctx.fillRect(o.x - 7, o.y - 12, 14, 24); ctx.fillStyle = "#2fbf6a"; ctx.fillRect(o.x - 7, o.y - 2, 14, 14); ctx.fillStyle = "#88a"; ctx.fillRect(o.x - 4, o.y - 18, 8, 6);
      label(o, "CURE", 34, "#7dffb0");
    } else if (o.k === "alarm") {
      disc(o.x, o.y, 26, Math.floor(time / 150) % 2 ? "#ff3b3b" : "#ffb020"); ring(o, "#ff3b3b", 4, o.r * Math.max(0.3, o.t / 3500));
      ctx.fillStyle = "#1a0505"; ctx.fillRect(o.x - 3, o.y - 12, 6, 15); disc(o.x, o.y + 11, 4, "#1a0505"); label(o, "TAP", o.r + 16);
    } else if (o.k === "meow") {
      disc(o.x, o.y, o.r, "#ffd166"); ctx.fillStyle = "#ffd166";
      for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(o.x + side * 6, o.y - 17); ctx.lineTo(o.x + side * 19, o.y - 30); ctx.lineTo(o.x + side * 19, o.y - 6); ctx.fill(); disc(o.x + side * 7, o.y - 3, 3, "#2a1600"); }
      disc(o.x, o.y + 6, 3, "#c4455a"); label(o, "MEOW BOMB", 36, "#ffd166");
    } else if (o.k === "slam") {
      disc(o.x, o.y, o.r * o.t, "rgba(255,60,60,0.18)"); ring(o, "#ff4d4d"); label(o, "WEAK", -52, "#ffe066");
    } else if (o.k === "clash") {
      ring(o, "#8ef0ff", 6, o.r * (0.5 + o.t / 2));
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(o.x - 34, o.y - 34); ctx.lineTo(o.x + 34, o.y + 34); ctx.moveTo(o.x + 34, o.y - 34); ctx.lineTo(o.x - 34, o.y + 34); ctx.stroke();
      label(o, "TAP FAST", -70);
    } else if (o.k === "point") {
      const c = o.team === 1 ? "#ff5a5a" : o.team === 2 ? "#5a8cff" : "#bbbbbb";
      disc(o.x, o.y, o.r, o.team === 1 ? "rgba(255,90,90,0.12)" : o.team === 2 ? "rgba(90,140,255,0.12)" : "rgba(200,200,200,0.07)"); ring(o, c, 5);
      ctx.fillStyle = c; ctx.fillRect(o.x - 3, o.y - 40, 6, 60); ctx.beginPath(); ctx.moveTo(o.x + 3, o.y - 40); ctx.lineTo(o.x + 36, o.y - 28); ctx.lineTo(o.x + 3, o.y - 16); ctx.fill();
    } else if (o.k === "mark") {
      ring(o, "#ffd700", 3, o.r + Math.sin(time * 0.01) * 3);
      ctx.fillStyle = "#ffd700"; ctx.beginPath(); const y = o.y - o.r - 8;
      ctx.moveTo(o.x - 11, y); ctx.lineTo(o.x - 11, y - 11); ctx.lineTo(o.x - 5, y - 5); ctx.lineTo(o.x, y - 13); ctx.lineTo(o.x + 5, y - 5); ctx.lineTo(o.x + 11, y - 11); ctx.lineTo(o.x + 11, y); ctx.fill();
    }
  }
  ctx.restore();
}

/** Screen-space: the objective line, final-rush edge and outbreak glitch. */
export function drawRuleHud(ctx: CanvasRenderingContext2D, state: GameState, time: number) {
  const data = (state as unknown as { ruleObjects?: { objective: string }; glitch?: number });
  const text = data.ruleObjects?.objective ?? "";
  ctx.save();
  if (active("glitch", state.mode, !!state.xxlMode) && (data.glitch ?? 0) > 0.25) {
    const amount = data.glitch ?? 0;
    for (let i = 0; i < amount * 12; i++) {
      const y = TOP + (((i * 97 + Math.floor(time / 90) * 53) % ARENA_H));
      ctx.fillStyle = i % 2 ? "rgba(0,255,190,0.16)" : "rgba(255,0,140,0.16)";
      ctx.fillRect((i * 211) % ARENA_W - 80, y, 160 + amount * 200, 3 + (i % 4));
    }
  }
  if (text.startsWith("FINAL RUSH")) { ctx.strokeStyle = `rgba(255,50,50,${0.5 + Math.sin(time * 0.01) * 0.3})`; ctx.lineWidth = 10; ctx.strokeRect(5, TOP + 5, ARENA_W - 10, ARENA_H - 10); }
  if (text) {
    ctx.font = "bold 14px monospace"; ctx.textAlign = "center";
    const w = ctx.measureText(text).width + 24;
    ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillRect(ARENA_W / 2 - w / 2, TOP + 6, w, 24);
    ctx.fillStyle = "#ffe066"; ctx.fillText(text, ARENA_W / 2, TOP + 23);
  }
  ctx.restore();
}
