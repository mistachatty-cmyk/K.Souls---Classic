/** Every earlier build stays playable. This is the one place that opens them. */
import { openClassic } from "../game/edition";

const BUILDS: { name: string; text: string; open(): void }[] = [
  { name: "KINETIC SOULS 2, 3.0", text: "The build from before full screen, kept as it was on December 23.", open: () => { location.href = "./v3.html"; } },
  { name: "KINETIC SOULS 2 CLASSIC", text: "The original Kinetic Souls 2 look and menus.", open: openClassic },
  { name: "KINETIC SOULS CLASSIC", text: "The first game. Opens on its own page.", open: () => { window.open("https://kinetic-souls-classic.vercel.app", "_blank", "noopener"); } },
];

// The one-file test build carries only the current and Classic versions.
const SHOWN = import.meta.env.MODE === "single" ? BUILDS.slice(1) : BUILDS;

export default function OlderBuilds({ onClose }: { onClose(): void }) {
  return (
    <div role="dialog" aria-modal="true" aria-label="Classic builds" onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }} style={{ position: "fixed", inset: 0, zIndex: 1250, display: "grid", placeItems: "center", padding: 16, background: "rgba(0,0,0,0.8)" }}>
      <section style={{ width: "min(480px, 100%)", maxHeight: "calc(100dvh - 32px)", overflowY: "auto", boxSizing: "border-box", padding: 20, background: "#10101c", border: "1px solid #8c76d9", color: "#f5f3ff", fontFamily: "monospace" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <h2 style={{ margin: 0, fontSize: 20 }}>Classic builds</h2>
          <button type="button" autoFocus onClick={onClose} style={{ minHeight: 44, padding: "8px 14px", background: "transparent", color: "#d4d0e5", border: "1px solid #514d66", cursor: "pointer", font: "bold 12px monospace" }}>CLOSE</button>
        </div>
        {SHOWN.map((b) => (
          <button key={b.name} type="button" onClick={b.open} style={{ display: "block", width: "100%", minHeight: 60, padding: "12px 0", background: "transparent", color: "#fff", border: 0, borderTop: "1px solid #35324a", textAlign: "left", font: "bold 14px monospace", cursor: "pointer" }}>
            {b.name}
            <span style={{ display: "block", marginTop: 4, color: "#bdb7d6", font: "12px/1.4 monospace" }}>{b.text}</span>
          </button>
        ))}
      </section>
    </div>
  );
}
