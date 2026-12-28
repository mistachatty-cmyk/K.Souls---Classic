/** Build a game from the settings you like, name it, and play it again. */
import { useState } from "react";
import { games, saveGame, deleteGame, type CustomGame } from "./rules";

export interface GameChoices { mode: Record<string, string>; opp: Record<string, string>; mod: Record<string, string>; env: Record<string, string>; wep: Record<string, string> }
export type Setup = Pick<CustomGame, "mode" | "opp" | "xl" | "mod" | "env" | "wep" | "speed">;

export default function MyGames({ choices, current, onPlay }: { choices: GameChoices; current: Setup; onPlay(game: CustomGame): void }) {
  const [draft, setDraft] = useState<Setup>(current);
  const [name, setName] = useState("");
  const [sure, setSure] = useState("");
  const [, bump] = useState(0);
  const set = (patch: Partial<Setup>) => setDraft((d) => ({ ...d, ...patch }));
  const field = { width: "100%", minHeight: 42, marginTop: 4, background: "#1d1a33", color: "#fff", border: "1px solid #7a5fd0", borderRadius: 8, font: "13px monospace", boxSizing: "border-box" as const, padding: "0 8px" };
  const button = (bg: string) => ({ minHeight: 44, padding: "8px 14px", background: bg, color: "#fff", border: "1px solid #7a5fd0", borderRadius: 8, font: "bold 13px monospace", cursor: "pointer" });
  const pick = (label: string, value: string, options: Record<string, string>, on: (v: string) => void) => (
    <label style={{ fontSize: 12, color: "#bbb" }}>{label}
      <select style={field} value={value} onChange={(e) => on(e.target.value)}>{Object.entries(options).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
    </label>
  );
  const save = () => { saveGame({ ...draft, name: name.trim() || `My game ${games().length + 1}` }); setName(""); bump((n) => n + 1); };

  return (
    <div>
      {games().map((g) => (
        <div key={g.name} style={{ display: "flex", gap: 8, alignItems: "center", border: "1px solid #ffd700", borderRadius: 10, padding: 10, marginBottom: 8 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <b style={{ overflowWrap: "anywhere" }}>{g.name}</b>
            <div style={{ fontSize: 11, color: "#bbb" }}>{[choices.mode[g.mode], choices.opp[g.opp], g.xl ? "XL field" : "", g.mod !== "none" ? choices.mod[g.mod] : "", g.env !== "none" ? choices.env[g.env] : ""].filter(Boolean).join("  |  ")}</div>
          </div>
          <button type="button" style={button("#6a35c8")} onClick={() => onPlay(g)}>PLAY</button>
          <button type="button" style={button(sure === g.name ? "#8a2525" : "#1d1a33")} onClick={() => { if (sure !== g.name) return setSure(g.name); deleteGame(g.name); setSure(""); bump((n) => n + 1); }}>{sure === g.name ? "SURE?" : "DELETE"}</button>
        </div>
      ))}
      <div style={{ background: "#160f26", borderRadius: 10, padding: 12 }}>
        <b style={{ color: "#ffd700" }}>NEW GAME</b>
        <div style={{ fontSize: 12, color: "#bbb", margin: "4px 0 10px" }}>Saves these choices together with your rule switches and My Mix as they are now.</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {pick("Mode", draft.mode, choices.mode, (mode) => set({ mode }))}
          {pick("Opponent", draft.opp, choices.opp, (opp) => set({ opp }))}
          {pick("Field", draft.xl ? "xl" : "normal", { normal: "Normal", xl: "XL (zoomed out)" }, (v) => set({ xl: v === "xl" }))}
          {pick("Modifier", draft.mod, choices.mod, (mod) => set({ mod }))}
          {pick("Arena", draft.env, choices.env, (env) => set({ env }))}
          {pick("Weapons", draft.wep, choices.wep, (wep) => set({ wep }))}
          {pick("Speed", String(draft.speed), { "0.5": "Half", "0.75": "Slow", "1": "Normal", "1.5": "Fast", "2": "Double" }, (v) => set({ speed: Number(v) }))}
        </div>
        <input aria-label="Name your game" placeholder="Name your game" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} style={{ ...field, marginTop: 10 }} />
        <button type="button" style={{ ...button("#1f8a55"), width: "100%", marginTop: 10 }} onClick={save}>SAVE GAME</button>
      </div>
    </div>
  );
}
