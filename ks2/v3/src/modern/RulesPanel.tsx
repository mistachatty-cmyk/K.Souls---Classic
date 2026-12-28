/** The sandbox list: every mode upgrade with its own switch. */
import { useState } from "react";
import { MODE_NAMES, RULES, isOn, setOn, prefs, setTarget, PORTABLE, mixOn, setMix, setUseMix, type ModeKey, type CustomGame } from "./rules";
import MyGames, { type GameChoices, type Setup } from "./MyGames";

export default function RulesPanel({ start, choices, current, onPlay, onClose, onChange }: { start: ModeKey; choices: GameChoices; current: Setup; onPlay(game: CustomGame): void; onClose(): void; onChange(): void }) {
  const [mode, setMode] = useState<ModeKey | "mix" | "games">(start);
  const [, bump] = useState(0);
  const changed = () => { bump((n) => n + 1); onChange(); };
  const chip = (active: boolean) => ({ border: "1px solid #7a5fd0", borderRadius: 8, padding: "10px 12px", minHeight: 40, font: "bold 13px monospace", color: "#fff", background: active ? "#5b36b8" : "#1d1a33", cursor: "pointer" });
  return (
    <div role="dialog" aria-label="Mode rules" style={{ position: "fixed", inset: 0, zIndex: 1300, background: "rgba(14,4,8,0.97)", overflowY: "auto", color: "#fff", fontFamily: "monospace", padding: 14 }}>
      <div style={{ maxWidth: 620, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <strong style={{ fontSize: 18, color: "#ffd700" }}>MODE RULES</strong>
          <button style={chip(true)} onClick={onClose}>DONE</button>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "12px 0" }}>
          {(Object.keys(MODE_NAMES) as ModeKey[]).map((k) => <button key={k} style={chip(k === mode)} aria-pressed={k === mode} onClick={() => setMode(k)}>{MODE_NAMES[k]}</button>)}
          <button style={chip(mode === "mix")} aria-pressed={mode === "mix"} onClick={() => setMode("mix")}>MY MIX</button>
          <button style={chip(mode === "games")} aria-pressed={mode === "games"} onClick={() => setMode("games")}>MY GAMES</button>
        </div>
        {mode === "games" && <MyGames choices={choices} current={current} onPlay={onPlay} />}
        {mode === "mix" && (
          <>
            <label style={{ display: "flex", gap: 12, alignItems: "center", border: "1px solid #ffd700", borderRadius: 10, padding: 12, marginBottom: 10 }}>
              <input type="checkbox" checked={!!prefs().useMix} onChange={(e) => { setUseMix(e.target.checked); changed(); }} style={{ width: 24, height: 24 }} />
              <span><b>Use my mix</b><br /><span style={{ fontSize: 12, color: "#bbb" }}>Adds the ticked upgrades to whichever mode you play.</span></span>
            </label>
            {RULES.filter((x) => PORTABLE.includes(x.id)).map((x) => (
              <label key={x.id} style={{ display: "flex", gap: 12, alignItems: "center", background: "#1d1a33", borderRadius: 10, padding: 12, marginBottom: 8, cursor: "pointer" }}>
                <input type="checkbox" checked={mixOn(x.id)} onChange={(e) => { setMix(x.id, e.target.checked); changed(); }} style={{ width: 24, height: 24, accentColor: "#7a5fd0", flex: "none" }} />
                <span><b style={{ fontSize: 14 }}>{x.name}</b> <span style={{ fontSize: 11, color: "#888" }}>from {MODE_NAMES[x.mode]}</span><br /><span style={{ fontSize: 12, color: "#bbb" }}>{x.text}</span></span>
              </label>
            ))}
          </>
        )}
        {RULES.filter((x) => x.mode === mode).map((x) => (
          <label key={x.id} style={{ display: "flex", gap: 12, alignItems: "center", background: "#1d1a33", borderRadius: 10, padding: 12, marginBottom: 8, cursor: "pointer" }}>
            <input type="checkbox" checked={isOn(x.id)} onChange={(e) => { setOn(x.id, e.target.checked); changed(); }} style={{ width: 24, height: 24, accentColor: "#7a5fd0", flex: "none" }} />
            <span><b style={{ fontSize: 14 }}>{x.name}</b><br /><span style={{ fontSize: 12, color: "#bbb" }}>{x.text}</span></span>
          </label>
        ))}
        {mode === "score" && isOn("pickTarget") && (
          <div style={{ display: "flex", gap: 6 }}>{[5, 10, 25, 50].map((n) => <button key={n} style={{ ...chip(prefs().target === n), flex: 1 }} onClick={() => { setTarget(n); changed(); }}>TO {n}</button>)}</div>
        )}
      </div>
    </div>
  );
}
