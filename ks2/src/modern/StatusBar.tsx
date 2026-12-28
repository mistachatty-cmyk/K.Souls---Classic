/** Full screen hides the device's own clock, connection and battery, so the game shows them itself. */
import { useCallback, useEffect, useState } from "react";
import { LokGlyph } from "./LokGlyph";

interface Battery extends EventTarget { level: number; charging: boolean }
type Nav = Navigator & { getBattery?(): Promise<Battery>; connection?: EventTarget & { type?: string }; standalone?: boolean };

const OPT_OUT = "kinetic-souls-2.fullscreen-off.v1";
const canFull = () => typeof document.documentElement.requestFullscreen === "function" && document.fullscreenEnabled;
const framed = () => window.parent !== window;
const hidesSystemBar = () => !!document.fullscreenElement || matchMedia("(display-mode: fullscreen)").matches;

export interface ScreenMode { full: boolean; canExit: boolean; offer: "button" | "home-screen" | null; enter(): void; exit(): void; auto(): void }

export function useScreenMode(): ScreenMode {
  const [full, setFull] = useState(hidesSystemBar);
  const [canExit, setCanExit] = useState(!!document.fullscreenElement);
  useEffect(() => {
    const read = () => { setFull(hidesSystemBar()); setCanExit(!!document.fullscreenElement); };
    const mq = matchMedia("(display-mode: fullscreen)");
    document.addEventListener("fullscreenchange", read);
    mq.addEventListener?.("change", read);
    return () => { document.removeEventListener("fullscreenchange", read); mq.removeEventListener?.("change", read); };
  }, []);
  const request = () => { document.documentElement.requestFullscreen({ navigationUI: "hide" }).catch(() => { /* the browser said no; the game still fills its window */ }); };
  const enter = useCallback(() => {
    try { localStorage.removeItem(OPT_OUT); } catch { /* storage blocked */ }
    if (canFull()) request();
  }, []);
  const exit = useCallback(() => {
    try { localStorage.setItem(OPT_OUT, "1"); } catch { /* storage blocked */ }
    if (document.fullscreenElement) document.exitFullscreen().catch(() => { /* already out */ });
  }, []);
  /** Phones and tablets go full screen when a match starts, unless the player left full screen before. */
  const auto = useCallback(() => {
    if (!canFull() || framed() || hidesSystemBar() || !matchMedia("(pointer: coarse)").matches) return;
    try { if (localStorage.getItem(OPT_OUT)) return; } catch { /* storage blocked */ }
    request();
  }, []);
  const installed = matchMedia("(display-mode: standalone)").matches || !!(navigator as Nav).standalone;
  const offer = full ? null : canFull() ? "button" : !installed && !framed() && navigator.maxTouchPoints > 0 ? "home-screen" : null;
  return { full, canExit, offer, enter, exit, auto };
}

const time = () => new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export function StatusBar({ onExit }: { onExit?: () => void }) {
  const [clock, setClock] = useState(time);
  const [link, setLink] = useState("");
  const [power, setPower] = useState<{ pct: number; charging: boolean } | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setClock(time()), 1000);
    const net = (navigator as Nav).connection;
    const readLink = () => setLink(!navigator.onLine ? "OFFLINE" : net?.type === "wifi" ? "WIFI" : net?.type === "cellular" ? "MOBILE" : "ONLINE");
    readLink();
    window.addEventListener("online", readLink);
    window.addEventListener("offline", readLink);
    net?.addEventListener?.("change", readLink);

    let battery: Battery | null = null, gone = false;
    const readPower = () => { if (battery) setPower({ pct: Math.round(battery.level * 100), charging: battery.charging }); };
    // Safari and Firefox do not share the battery level; the bar then leaves it out.
    (navigator as Nav).getBattery?.().then((b) => {
      if (gone) return;
      battery = b;
      readPower();
      b.addEventListener("levelchange", readPower);
      b.addEventListener("chargingchange", readPower);
    }).catch(() => { /* not shared */ });
    return () => {
      gone = true;
      clearInterval(id);
      window.removeEventListener("online", readLink);
      window.removeEventListener("offline", readLink);
      net?.removeEventListener?.("change", readLink);
      battery?.removeEventListener("levelchange", readPower);
      battery?.removeEventListener("chargingchange", readPower);
    };
  }, []);

  const off = link === "OFFLINE", low = !!power && power.pct <= 20 && !power.charging;
  const item = { display: "inline-flex", alignItems: "center", gap: 4 } as const;
  return (
    <div role="group" aria-label="Device status" style={{ position: "fixed", top: 0, left: 0, right: 0, height: "var(--bar)", zIndex: 1300, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "0 max(12px, env(safe-area-inset-right)) 0 max(12px, env(safe-area-inset-left))", background: "#080814", color: "#e8e4f8", font: "bold 12px monospace", whiteSpace: "nowrap" }}>
      <span style={{ flex: 1 }}>{clock}</span>
      {onExit && <button type="button" onClick={onExit} style={{ height: "100%", padding: "0 14px", background: "transparent", border: 0, color: "#b6a1ff", font: "bold 11px monospace", cursor: "pointer", touchAction: "manipulation" }}>EXIT FULL SCREEN</button>}
      <span style={{ flex: 1, display: "flex", justifyContent: "flex-end", gap: 12 }}>
        <span style={{ ...item, color: off ? "#ff8080" : undefined }}><LokGlyph name={off ? "cross" : "antenna"} />{link}</span>
        {power && <span style={{ ...item, color: low ? "#ff8080" : undefined }} aria-label={`Battery ${power.pct} percent${power.charging ? ", charging" : ""}`}><LokGlyph name={power.charging ? "shock" : "battery"} />{power.pct}%</span>}
      </span>
    </div>
  );
}
