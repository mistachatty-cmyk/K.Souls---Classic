/** Sideways phones: controls sit beside the arena instead of on top of the fight. */
import type { CSSProperties } from "react";

interface Props {
  auto: boolean; paused: boolean; tools: boolean; cashOut: boolean;
  onSpawn(team: 1 | 2): void; onAuto(): void; onPause(): void; onMods(): void; onTools(): void; onMenu(): void; onCashOut(): void; onFull?(): void;
}

export default function SideRails(p: Props) {
  const rail = (side: "left" | "right"): CSSProperties => ({ position: "fixed", top: "var(--bar)", bottom: 0, [side]: 0, width: `calc(100px + env(safe-area-inset-${side}))`, zIndex: 900, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 6, padding: `6px ${side === "right" ? "calc(6px + env(safe-area-inset-right))" : "6px"} calc(6px + env(safe-area-inset-bottom)) ${side === "left" ? "calc(6px + env(safe-area-inset-left))" : "6px"}`, boxSizing: "border-box" });
  const btn = (bg: string, extra: CSSProperties = {}): CSSProperties => ({ minHeight: 42, padding: 4, background: bg, color: "#fff", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 10, font: "bold 12px monospace", cursor: "pointer", touchAction: "manipulation", userSelect: "none", ...extra });
  const big: CSSProperties = { minHeight: 110, fontSize: 15 };
  return (
    <>
      <div style={rail("left")}>
        <button type="button" style={btn("#222244")} onClick={p.onMenu}>MENU</button>
        <button type="button" style={btn(p.tools ? "#5b36b8" : "#222244")} aria-pressed={p.tools} onClick={p.onTools}>TOOLS</button>
        {p.cashOut && <button type="button" style={btn("#0c3320", { color: "#7dffb0" })} onClick={p.onCashOut}>CASH OUT</button>}
        <div style={{ flex: 1 }} />
        <button type="button" style={btn(p.auto ? "#1f8a55" : "#222244")} onClick={p.onAuto}>{p.auto ? "AUTO ON" : "AUTO OFF"}</button>
        <button type="button" style={btn("#a82a2a", big)} onClick={() => p.onSpawn(1)}>P1<br />SPAWN</button>
      </div>
      <div style={rail("right")}>
        <button type="button" style={btn("#2a1f05", { color: "#ffd700" })} onClick={p.onMods}>LIVE MODS</button>
        {p.onFull && <button type="button" style={btn("#222244")} onClick={p.onFull}>FULL SCREEN</button>}
        <div style={{ flex: 1 }} />
        <button type="button" style={btn("#222244")} onClick={p.onPause}>{p.paused ? "RESUME" : "PAUSE"}</button>
        <button type="button" style={btn("#2a44a8", big)} onClick={() => p.onSpawn(2)}>P2<br />SPAWN</button>
      </div>
    </>
  );
}
