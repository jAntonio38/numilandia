// Progreso de cada niño (perfil): estrellas, aciertos, estampas y récords. Se guarda solo en el teléfono.
import type { SectionId } from "./questions";
import { progressKey } from "./profiles";

export interface Stat { ok: number; tot: number }
export interface Progress {
  stars: Record<string, number>;
  stats: Record<string, Stat>;
  /** "Abrir todas las islas" (opción para familias). */
  open: boolean;
  sec: SectionId | null;
  /** Estampas del álbum: id de cada isla terminada con 3 estrellas. */
  stickers: string[];
  /** Récord del reto relámpago en cada apartado. */
  best: Record<string, number>;
  /** Último nivel de Numi ya celebrado. */
  numiSeen: number;
}

const SECS = ["pre", "pri", "tab", "letras", "mercado"];
const empty = (): Progress => ({ stars: {}, stats: {}, open: false, sec: null, stickers: [], best: {}, numiSeen: 0 });

export function loadProgress(id: string | null): Progress {
  if (!id) return empty();
  try {
    const v = JSON.parse(localStorage.getItem(progressKey(id)) || "{}");
    return {
      stars: v.stars || {}, stats: v.stats || {}, open: !!v.open, sec: SECS.includes(v.sec) ? v.sec : null,
      // Antes no había álbum: las islas que ya tenían 3 estrellas ganan su estampa.
      stickers: Array.isArray(v.stickers) ? v.stickers : Object.keys(v.stars || {}).filter((k) => v.stars[k] >= 3), best: v.best || {}, numiSeen: Number(v.numiSeen) || 0,
    };
  } catch {
    return empty();
  }
}

export function saveProgress(id: string | null, p: Progress) {
  if (!id) return;
  try {
    localStorage.setItem(progressKey(id), JSON.stringify(p));
  } catch {
    /* sin espacio o sin almacenamiento: el juego sigue funcionando */
  }
}
