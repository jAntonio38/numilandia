// Sonidos cortos del juego, hechos con Web Audio (sin archivos de audio).
let ctx: AudioContext | null = null;

/** El mismo AudioContext para los sonidos y la voz grabada (se despierta con el primer toque). */
export function audioCtx(): AudioContext {
  ctx = ctx || new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(f: number, d: number, t = 0, type: OscillatorType = "sine") {
  try {
    const ctx = audioCtx();
    const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + t;
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.18, s);
    g.gain.exponentialRampToValueAtTime(0.001, s + d);
    o.connect(g).connect(ctx.destination);
    o.start(s);
    o.stop(s + d);
  } catch {
    /* sin audio: el juego sigue */
  }
}

export const sTap = () => tone(520, 0.12);
export const sLocked = () => tone(180, 0.2, 0, "triangle");
export const sOk = () => { tone(660, 0.15); tone(880, 0.25, 0.1); };
export const sNo = () => tone(220, 0.25, 0, "triangle");
export const sWin = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, i * 0.12));
