/** One small message link between two players. Nothing is stored: messages are only relayed. */
import { RealtimeClient } from "@supabase/realtime-js";

// The LokServices project's publishable key: made to ship in browser code.
const URL_ = "wss://jfavkudihasswkhkouxq.supabase.co/realtime/v1";
const KEY = "sb_publishable_ipcGPahvt2-j2YwBFBbvUQ_EJo2WJID";

export interface NetMessage { t: string; [k: string]: unknown }
export interface Link { send(m: NetMessage): void; close(): void }

export function openLink(code: string, onMessage: (m: NetMessage) => void, onState: (ok: boolean) => void): Link {
  // On a development machine, two tabs talk to each other directly (no server).
  if (location.hostname === "localhost") {
    const bc = new BroadcastChannel(`ks2-${code}`);
    bc.onmessage = (e) => onMessage(e.data as NetMessage);
    queueMicrotask(() => onState(true));
    return { send: (m) => bc.postMessage(m), close: () => bc.close() };
  }
  const client = new RealtimeClient(URL_, { params: { apikey: KEY, eventsPerSecond: 20 } });
  const channel = client.channel(`ks2-room-${code}`, { config: { broadcast: { self: false } } });
  channel.on("broadcast", { event: "m" }, ({ payload }) => onMessage(payload as NetMessage));
  channel.subscribe((status) => onState(status === "SUBSCRIBED"));
  return {
    send: (m) => { void channel.send({ type: "broadcast", event: "m", payload: m }); },
    close: () => { void client.removeChannel(channel); client.disconnect(); },
  };
}
