import { useEffect, useState } from "react";

interface Entry { number: number; version: string; date: string; categoryLabel: string; categoryColor: string; title: string; body: string[] }

/** The same notes file the arcade cabinet reads, shown inside the game. */
export function UpdateTree({ onClose }: { onClose: () => void }) {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetch("./lok-updates.json").then((r) => r.json()).then((d) => setEntries(d.updates)).catch(() => setFailed(true));
  }, []);
  return (
    <div role="dialog" aria-modal="true" aria-label="Update tree" style={{ position: "fixed", inset: 0, zIndex: 1000, display: "grid", placeItems: "center", padding: 12, background: "rgba(0,0,0,0.8)" }}>
      <section style={{ width: "min(560px, 100%)", maxHeight: "calc(100dvh - 24px)", overflowY: "auto", padding: 20, background: "#10101c", border: "1px solid #8c76d9", color: "#f5f3ff", font: "13px/1.6 monospace" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 20 }}>Update tree</h2>
          <button type="button" autoFocus onClick={onClose} style={{ padding: "8px 14px", background: "transparent", color: "#d4d0e5", border: "1px solid #514d66", cursor: "pointer", fontFamily: "monospace" }}>CLOSE</button>
        </div>
        {failed && <p>The notes could not be loaded. Check your connection and open this again.</p>}
        <ol style={{ listStyle: "none", margin: "14px 0 0", padding: 0 }}>
          {entries?.map((u) => (
            <li key={u.number} style={{ borderLeft: `3px solid ${u.categoryColor}`, padding: "0 0 16px 14px", position: "relative" }}>
              <span aria-hidden style={{ position: "absolute", left: -8, top: 4, width: 13, height: 13, borderRadius: "50%", background: u.categoryColor }} />
              <div style={{ color: u.categoryColor, fontSize: 11 }}>{u.categoryLabel} · v{u.version} · {u.date}</div>
              <strong>{u.title}</strong>
              <ul style={{ margin: "4px 0 0", paddingLeft: 18, color: "#d4d0e5" }}>{u.body.map((line) => <li key={line}>{line}</li>)}</ul>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
