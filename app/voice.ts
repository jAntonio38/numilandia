// Voz que lee las preguntas.
// En la app de Android usa el motor de voz del teléfono (plugin de Capacitor): la WebView
// de Android no trae voz propia. En el navegador usa speechSynthesis.
import { Capacitor } from "@capacitor/core";
import { TextToSpeech } from "@capacitor-community/text-to-speech";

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

const NO_VOICE = "Este teléfono no tiene voz en español activada. Actívala en Ajustes > Idioma > Salida de texto a voz.";

/** Lee en voz alta las partes dadas, una tras otra. Corta lo que estuviera sonando. */
export async function speak(parts: Array<string | null | undefined>) {
  const text = parts.filter(Boolean).join(" ");
  if (!text) return;
  const my = ++seq;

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
  if (native) void TextToSpeech.stop().catch(() => undefined);
  else try { SS?.cancel(); } catch { /* nada */ }
  speaking = false;
  emit();
}

export const isSpeaking = () => speaking;
