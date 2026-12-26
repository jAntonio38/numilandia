// Voz que lee las preguntas.
// 1) Voz grabada (Ximena, ElevenLabs): cada frase se arma con trozos de static/voz (speechPlan.ts).
// 2) Si a una frase le falta algún trozo, o el audio no carga, se usa la voz del teléfono:
//    en Android el motor de voz (plugin de Capacitor); en el navegador, speechSynthesis.
import { Capacitor } from "@capacitor/core";
import { TextToSpeech } from "@capacitor-community/text-to-speech";
import { audioCtx } from "./sound";
import { plan, type Step } from "./speechPlan";

type Listener = (s: { speaking: boolean; note: string }) => void;
const listeners = new Set<Listener>();
let speaking = false;
let note = "";
let seq = 0;

function emit() {
  listeners.forEach((f) => f({ speaking, note }));
}
function setNote(t: string) {
  note = t;
  emit();
}

export function onVoice(f: Listener): () => void {
  listeners.add(f);
  f({ speaking, note });
  return () => listeners.delete(f);
}

const native = Capacitor.isNativePlatform();
/** Velocidad: un poco más despacio que lo normal, para niños. */
const RATE = 0.9;

/* ---- Android: idioma español que tenga el teléfono ---- */
let nativeLang: Promise<string | null> | null = null;
function pickNativeLang(): Promise<string | null> {
  nativeLang ??= (async () => {
    for (const lang of ["es-MX", "es-US", "es-419", "es-ES", "es"]) {
      try {
        const { supported } = await TextToSpeech.isLanguageSupported({ lang });
        if (supported) return lang;
      } catch {
        /* prueba el siguiente */
      }
    }
    return null;
  })();
  return nativeLang;
}

/* ---- Navegador ---- */
const SS: SpeechSynthesis | undefined = typeof window !== "undefined" ? window.speechSynthesis : undefined;
let esVoice: SpeechSynthesisVoice | null = null;
let current: SpeechSynthesisUtterance | null = null; // referencia viva: Chrome corta las que el recolector borra
function pickVoice() {
  try {
    const v = SS?.getVoices() ?? [];
    esVoice = v.find((x) => /^es[-_](MX|US|419)/i.test(x.lang)) ?? v.find((x) => /^es/i.test(x.lang)) ?? null;
  } catch {
    esVoice = null;
  }
}
if (!native && SS) {
  pickVoice();
  SS.addEventListener?.("voiceschanged", pickVoice);
}

/* ---- Voz grabada ---- */
let clips: Record<string, string> | null = null;
let clipsLoad: Promise<Record<string, string> | null> | null = null;
function loadClips() {
  clipsLoad ??= fetch("voz/clips.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((j: Record<string, string> | null) => (clips = j))
    .catch(() => null)
    .then((j) => { if (!j) clipsLoad = null; return j; }); // si falló, se vuelve a intentar la próxima vez
  return clipsLoad;
}

/* Trozos que no cargaron (para «Para familias»): así se sabe si el teléfono tuvo problemas. */
const FAILS = "numilandia-voz-fallos";
function logFail(file: string, why: unknown) {
  try {
    const l: string[] = JSON.parse(localStorage.getItem(FAILS) || "[]");
    l.unshift(`${new Date().toLocaleString("es")} · ${file} · ${why instanceof Error ? why.message : String(why)}`.slice(0, 160));
    localStorage.setItem(FAILS, JSON.stringify(l.slice(0, 20)));
  } catch { /* nada */ }
}
export function voiceFailures(): string[] {
  try { return JSON.parse(localStorage.getItem(FAILS) || "[]"); } catch { return []; }
}

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));
async function fetchAudio(file: string): Promise<ArrayBuffer> {
  let last: unknown;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(`voz/${file}`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.arrayBuffer();
    } catch (e) { last = e; await wait(120 * (i + 1)); }
  }
  throw last;
}
// Los trozos se decodifican de uno en uno: algunos teléfonos fallan si se piden muchos a la vez.
let decodeQ: Promise<unknown> = Promise.resolve();
function decode(data: ArrayBuffer): Promise<AudioBuffer> {
  const job = decodeQ.then(() => audioCtx().decodeAudioData(data.slice(0)).catch(async () => {
    await wait(150);
    return audioCtx().decodeAudioData(data.slice(0)); // un segundo intento
  }));
  decodeQ = job.catch(() => undefined);
  return job;
}
const buffers = new Map<string, Promise<AudioBuffer>>();
function buffer(file: string): Promise<AudioBuffer> {
  let b = buffers.get(file);
  if (!b) {
    b = fetchAudio(file).then(decode);
    b.catch((e) => { buffers.delete(file); logFail(file, e); });
    buffers.set(file, b);
  }
  return b;
}
let sources: AudioBufferSourceNode[] = [];
let endTimer: number | undefined;
function stopRecorded() {
  window.clearTimeout(endTimer);
  for (const s of sources) try { s.stop(); } catch { /* ya parado */ }
  sources = [];
}
/** Precarga la lista de trozos (y los más usados) para que la primera frase no tarde. */
export function preloadVoice() {
  void loadClips().then((c) => {
    if (!c) return;
    for (const k of ["muy bien", "genial", "casi", "eso es", "bravo", "lo lograste"]) if (c[k]) void buffer(c[k]).catch(() => undefined);
  });
}
/** Prepara todas las frases del guía (Mía o Leo) para que suenen al momento. */
export function preloadGuide(who: string) {
  void loadClips().then((c) => {
    if (!c) return;
    for (const [k, f] of Object.entries(c)) if (k.startsWith(`@${who}/`)) void buffer(f).catch(() => undefined);
  });
}

/** Intenta decirlo con la voz grabada. Devuelve false si falta algo (y entonces se usa la del teléfono). */
async function speakRecorded(parts: string[], my: number): Promise<boolean> {
  const c = clips ?? (await loadClips());
  if (!c || my !== seq) return !!c && my !== seq;
  const plans: Step[][] = [];
  for (const p of parts) {
    // "@mia/hola": frase grabada de un guía (Mía o Leo), entera.
    if (p.startsWith("@")) { if (c[p]) plans.push([{ key: p, pause: 0.3 }]); continue; }
    const pl = plan(p, (k) => k in c);
    if (!pl) return false;
    plans.push(pl);
  }
  if (!plans.length) return true;
  const steps = plans.flatMap((pl, i) => pl.map((s, j) => (j === pl.length - 1 && i < plans.length - 1 ? { ...s, pause: Math.max(s.pause, 0.38) } : s)));
  // Si un trozo no carga, se dicen los demás con la voz grabada (no se cambia toda la frase a la del teléfono).
  const got = await Promise.allSettled(steps.map((s) => buffer(c[s.key])));
  const ok = got.map((g, i) => (g.status === "fulfilled" ? { b: g.value, pause: steps[i].pause } : null)).filter((x): x is { b: AudioBuffer; pause: number } => !!x);
  if (!ok.length) return my !== seq;
  if (my !== seq) return true;
  const ctx = audioCtx();
  if (ctx.state !== "running") await ctx.resume().catch(() => undefined);
  stopRecorded();
  let t = ctx.currentTime + 0.05;
  ok.forEach(({ b, pause }) => {
    const src = ctx.createBufferSource();
    src.buffer = b;
    src.connect(ctx.destination);
    src.start(t);
    sources.push(src);
    t += b.duration + pause;
  });
  speaking = true;
  note = "";
  emit();
  endTimer = window.setTimeout(() => {
    if (my === seq) { speaking = false; sources = []; emit(); }
  }, (t - ctx.currentTime) * 1000);
  return true;
}

const NO_VOICE = "Este teléfono no tiene voz en español activada. Actívala en Ajustes > Idioma > Salida de texto a voz.";

/** Lee en voz alta las partes dadas, una tras otra. Corta lo que estuviera sonando. */
/** ¿Están grabadas todas estas frases? (para usar la voz del guía cuando la tiene). */
export async function hasClips(keys: string[]): Promise<boolean> {
  const c = clips ?? (await loadClips());
  return !!c && keys.every((k) => k in c);
}

export async function speak(parts: Array<string | null | undefined>) {
  const list = parts.filter((p): p is string => !!p);
  // Las frases de los guías solo existen grabadas: la voz del teléfono no las lee.
  const text = list.filter((p) => !p.startsWith("@")).join(" ");
  if (!list.length) return;
  const my = ++seq;
  stopRecorded();
  if (native) void TextToSpeech.stop().catch(() => undefined);
  else try { if (SS?.speaking || SS?.pending) SS.cancel(); } catch { /* nada */ }
  if (await speakRecorded(list, my)) return;
  if (my !== seq || !text) return;

  if (native) {
    try {
      await TextToSpeech.stop().catch(() => undefined);
      const lang = await pickNativeLang();
      if (my !== seq) return;
      if (!lang) setNote(NO_VOICE);
      speaking = true;
      emit();
      await TextToSpeech.speak({ text, lang: lang ?? "es-ES", rate: RATE, pitch: 1.05, volume: 1, category: "playback" });
      if (lang) setNote("");
    } catch {
      if (my === seq) setNote(NO_VOICE);
    } finally {
      if (my === seq) {
        speaking = false;
        emit();
      }
    }
    return;
  }

  if (!SS || typeof SpeechSynthesisUtterance === "undefined") {
    setNote("Este navegador no puede leer en voz alta.");
    return;
  }
  try {
    if (SS.speaking || SS.pending) SS.cancel();
    SS.resume();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = esVoice?.lang ?? "es-MX";
    if (esVoice) u.voice = esVoice;
    u.rate = RATE;
    u.onstart = () => { speaking = true; note = ""; emit(); };
    u.onend = () => { if (current === u) { speaking = false; emit(); } };
    u.onerror = (e) => {
      if (current === u) speaking = false;
      if (e.error !== "interrupted" && e.error !== "canceled") setNote("No se pudo reproducir la voz en este navegador.");
      else emit();
    };
    current = u;
    SS.speak(u);
  } catch {
    setNote("No se pudo reproducir la voz en este navegador.");
  }
}

export function hush() {
  seq++;
  stopRecorded();
  if (native) void TextToSpeech.stop().catch(() => undefined);
  else try { SS?.cancel(); } catch { /* nada */ }
  speaking = false;
  emit();
}

export const isSpeaking = () => speaking;
