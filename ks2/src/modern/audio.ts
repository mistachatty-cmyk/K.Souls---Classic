/** Synthesized sound for Modern: no audio files, nothing to download. */
export type Sfx = "hit" | "heavy" | "ko" | "spawn" | "win" | "event" | "click";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let analyser: AnalyserNode | null = null;
let bins = new Uint8Array(32);
const last: Partial<Record<Sfx, number>> = {};

/** Browsers only allow audio after a press, so call this from input handlers. */
export function unlockAudio(): void {
  if (!ctx) {
    try {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0.25;
      analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      bins = new Uint8Array(analyser.frequencyBinCount);
      master.connect(analyser);
      analyser.connect(ctx.destination);
    } catch { ctx = null; return; }
  }
  if (ctx.state === "suspended") void ctx.resume();
}

function tone(type: OscillatorType, from: number, to: number, seconds: number, volume: number, delay = 0) {
  if (!ctx || !master) return;
  const at = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + seconds);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + seconds);
  osc.connect(gain).connect(master);
  osc.start(at);
  osc.stop(at + seconds);
}

export function play(name: Sfx, enabled: boolean): void {
  if (!enabled || !ctx) return;
  const now = performance.now();
  const gap = name === "hit" ? 70 : name === "ko" ? 90 : 40;
  if (now - (last[name] ?? 0) < gap) return;
  last[name] = now;
  if (name === "hit") tone("triangle", 220 + Math.random() * 60, 90, 0.07, 0.25);
  else if (name === "heavy") tone("sawtooth", 150, 40, 0.2, 0.4);
  else if (name === "ko") { tone("square", 420, 60, 0.25, 0.3); tone("sine", 90, 30, 0.3, 0.5); }
  else if (name === "spawn") tone("sine", 300, 700, 0.1, 0.2);
  else if (name === "event") { tone("sine", 520, 520, 0.12, 0.3); tone("sine", 780, 780, 0.2, 0.3, 0.12); }
  else if (name === "win") [523, 659, 784, 1047].forEach((f, i) => tone("triangle", f, f, 0.22, 0.35, i * 0.13));
  else tone("sine", 660, 440, 0.05, 0.2);
}

export function levels(): Uint8Array {
  analyser?.getByteFrequencyData(bins);
  return bins;
}
