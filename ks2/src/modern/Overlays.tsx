/** DOM layers for Modern: the between-wave pick and the upright phone layout. */
import { useEffect, useRef, type CSSProperties } from "react";
import type { GameState } from "../game/types";
import { menuButtons } from "./menuLayout";
import { drawStackedTitle } from "./redArena";
import type { BuffId, UPGRADES } from "./upgrades";

const btn = (bg: string, extra: CSSProperties = {}): CSSProperties => ({ minHeight: 48, padding: "8px 10px", background: bg, color: "#fff", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 8, font: "bold 14px monospace", cursor: "pointer", touchAction: "manipulation", ...extra });
const red = "radial-gradient(circle at 50% 15%, #4a0b0b, #1d0303 70%)";

export function DraftPanel({ cards, onPick }: { cards: typeof UPGRADES; onPick: (id: BuffId) => void }) {
  return (
    <div role="dialog" aria-label="Choose an upgrade" style={{ position: "fixed", inset: 0, zIndex: 1200, background: "rgba(20,0,0,0.78)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: 16 }}>
      <div style={{ color: "#ffd700", font: "bold 20px monospace" }}>CHOOSE ONE</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
        {cards.map((c) => (
          <button key={c.id} type="button" onClick={() => onPick(c.id)} style={btn(c.color, { width: 180, minHeight: 84 })}>
            {c.name}
            <div style={{ fontWeight: "normal", fontSize: 11, marginTop: 6 }}>{c.text}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function Title({ state }: { state: GameState }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let id = 0;
    const paint = (ts: number) => {
      const ctx = ref.current?.getContext("2d");
      if (ctx) { ctx.clearRect(0, 0, 440, 172); drawStackedTitle(ctx, state, 210, ts); }
      id = requestAnimationFrame(paint);
    };
    id = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(id);
  }, [state]);
  return <canvas ref={ref} width={440} height={172} aria-label="Kinetic Souls 2" style={{ width: "min(88vw, 360px)", flex: "none" }} />;
}

export interface PortraitProps {
  screen: string;
  state: GameState;
  mode: string;
  opp: string;
  onChoose(group: "mode" | "opp", id: string): void;
  onStart(xxl: boolean): void;
  onScreen(screen: string): void;
  onSpawn(team: 1 | 2): void;
  onAuto(): void;
  onPause(): void;
  onClassic(): void;
  onUpdates(): void;
  onHowTo(): void;
  onCashOut?(): void;
  onFull?(): void;
}

export function PortraitShell(p: PortraitProps) {
  const shell: CSSProperties = { position: "fixed", left: 0, right: 0, bottom: 0, top: "var(--bar)", zIndex: 900, overflowY: "auto", background: red, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: "12px 12px calc(20px + env(safe-area-inset-bottom))", boxSizing: "border-box", color: "#fff", fontFamily: "monospace" };
  const grid: CSSProperties = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, width: "100%", maxWidth: 560, flex: "none" };
  const label = (t: string) => <div style={{ fontWeight: "bold", color: "#c9b8b8", marginTop: 4 }}>{t}</div>;

  if (p.screen === "game") {
    return (
      <div style={{ flex: "none", order: 2, zIndex: 900, background: "#12050a", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "8px 8px calc(8px + env(safe-area-inset-bottom))" }}>
        <div style={{ ...grid, maxWidth: "none" }}>
          <button type="button" style={btn("#a82a2a", { minHeight: 76, fontSize: 18 })} onClick={() => p.onSpawn(1)}>P1 SPAWN</button>
          <button type="button" style={btn("#2a44a8", { minHeight: 76, fontSize: 18 })} onClick={() => p.onSpawn(2)}>P2 SPAWN</button>
        </div>
        <div style={{ display: "flex", gap: 8, width: "100%" }}>
          <button type="button" style={btn(p.state.p1Auto ? "#1f8a55" : "#222244", { flex: 1 })} onClick={p.onAuto}>{p.state.p1Auto ? "AUTO ON" : "AUTO OFF"}</button>
          <button type="button" style={btn("#222244", { flex: 1 })} onClick={p.onPause}>{p.state.paused ? "RESUME" : "PAUSE"}</button>
          <button type="button" style={btn("#222244", { flex: 1 })} onClick={() => p.onScreen("menu")}>MENU</button>
          {p.onCashOut && <button type="button" style={btn("#0c3320", { flex: 1, color: "#7dffb0" })} onClick={p.onCashOut}>CASH OUT</button>}
        </div>
      </div>
    );
  }
  if (p.screen === "over") {
    return (
      <div style={{ ...shell, justifyContent: "center" }}>
        <div style={{ font: "bold 34px monospace", color: "#ffd700" }}>GAME OVER</div>
        <div style={{ font: "bold 20px monospace", textAlign: "center" }}>{p.state.winner}</div>
        <div>P1 {p.state.p1Score}  |  P2 {p.state.p2Score}</div>
        <div style={{ fontSize: 13, color: "#c9b8b8", textAlign: "center" }}>{p.state.record}</div>
        <div style={grid}>
          <button type="button" style={btn("#443388")} onClick={() => p.onStart(false)}>REMATCH</button>
          <button type="button" style={btn("#222244")} onClick={() => p.onScreen("menu")}>MAIN MENU</button>
        </div>
      </div>
    );
  }
  if (p.screen !== "menu") {
    if (p.screen === "replay" || window.innerWidth >= 700) return null; // drawn on the canvas, which fits here
    return (
      <div style={{ ...shell, justifyContent: "center", textAlign: "center" }}>
        <div style={{ font: "bold 22px monospace", color: "#ffd700" }}>TURN SIDEWAYS</div>
        <div style={{ maxWidth: 300 }}>This screen needs the wide view.</div>
        <button type="button" style={btn("#443388", { minWidth: 200 })} onClick={() => p.onScreen("menu")}>BACK TO MENU</button>
      </div>
    );
  }
  const list = menuButtons(p.opp);
  const pick = (group: "mode" | "opp") => (
    <div style={grid}>
      {list.filter((b) => b.group === group).map((b) => {
        const on = (group === "mode" ? p.mode : p.opp) === b.id;
        return <button type="button" key={b.label} aria-pressed={on} style={btn(on ? "#443388" : "#222244", { borderColor: on ? "#9966ff" : "#445566" })} onClick={() => p.onChoose(group, b.id)}>{b.label}</button>;
      })}
    </div>
  );
  // Tablets held upright: grow the menu to use the height.
  const zoom = window.innerWidth >= 700 ? Math.max(1, Math.min(1.6, window.innerHeight / 1010)) : 1;
  return (
    <div style={{ ...shell, zoom }}>
      <Title state={p.state} />
      {label("GAME MODE")}{pick("mode")}
      {label("OPPONENT")}{pick("opp")}
      <div style={{ ...grid, position: "sticky", bottom: 0, zIndex: 2 }}>
        <button type="button" style={btn("#6a35c8", { minHeight: 56, fontSize: 17 })} onClick={() => p.onStart(false)}>START GAME</button>
        <button type="button" style={btn("#2f2458", { minHeight: 56 })} onClick={() => p.onStart(true)}>XL MODE</button>
      </div>
      <div style={grid}>
        <button type="button" style={btn("#6b1f3a", { minHeight: 56, gridColumn: "1 / -1" })} onClick={() => window.dispatchEvent(new Event("ks2:swarm"))}>XXL SWARM</button>
        <button type="button" style={btn("#2a1f05", { gridColumn: "1 / -1", color: "#ffd700" })} onClick={() => window.dispatchEvent(new Event("ks2:rules"))}>MODE RULES</button>
      </div>
      <div style={grid}>
        <button type="button" style={btn("#222244")} onClick={() => p.onScreen("bestiary")}>BESTIARY</button>
        <button type="button" style={btn("#222244")} onClick={p.onHowTo}>HOW TO PLAY</button>
        <button type="button" style={btn("#222244")} onClick={() => p.onScreen("settings_menu")}>SETTINGS</button>
        <button type="button" style={btn("#222244")} onClick={() => p.onScreen("lok_menu")}>MODIFIERS</button>
        <button type="button" style={btn("#222244")} onClick={p.onUpdates}>UPDATES</button>
        <button type="button" style={btn("#5947a4")} onClick={p.onClassic}>CLASSIC BUILDS</button>
        {p.onFull && <button type="button" style={btn("#222244", { gridColumn: "1 / -1" })} onClick={p.onFull}>FULL SCREEN</button>}
      </div>
      <div style={{ display: "flex", gap: 14, fontSize: 11, flex: "none" }}>
        <a href="https://lokservices.gsix.online/" style={{ color: "#b9a8ff" }}>Powered by Lok Services</a>
        <a href="https://keepsakes.gsix.online/" style={{ color: "#b9a8ff" }}>Designed by GSix Designs</a>
      </div>
    </div>
  );
}
