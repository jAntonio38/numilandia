// Progreso del niño: estrellas y aciertos por isla. Se guarda solo en el teléfono.
import type { SectionId } from "./questions";

export interface Stat { ok: number; tot: number }
export interface Progress {
  stars: Record<string, number>;
  stats: Record<string, Stat>;
  /** "Abrir todas las islas" (opción para familias). */
  open: boolean;
  sec: SectionId | null;
}

// Misma clave que la versión web, por si algún día se comparte el código.
const KEY = "numilandia-v1";

export function loadProgress(): Progress {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { stars: v.stars || {}, stats: v.stats || {}, open: !!v.open, sec: v.sec === "pre" || v.sec === "pri" || v.sec === "tab" ? v.sec : null };
  } catch {
    return { stars: {}, stats: {}, open: false, sec: null };
  }
}

export function saveProgress(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* sin espacio o sin almacenamiento: el juego sigue funcionando */
  }
}
