// Premios: estampas del álbum (una por isla con 3 estrellas) y Numi que crece con las estrellas.
import { SECTIONS, type SectionId } from "./questions";

const EMOJI = [
  "🐠", "🐙", "🦀", "🐚", "🐳", "🐬", "🐢", "🦑", "🪼", "🦭", "🦈", "🐡", "⭐", "🌈", "🍎", "🍉", "🍓", "🍌", "🍇", "🥕",
  "🚀", "🎈", "🎁", "🦁", "🐼", "🐨", "🦊", "🐸", "🦄", "🐝", "🦋", "🌻", "⚽", "🎨", "🎵", "🍦", "🧁", "🍭", "🚂", "🛸",
  "🏰", "🎪", "🌙", "☀️", "🌵", "🍄", "🐧", "🦉", "🐞", "🦒", "🐘", "🦓", "🦔", "🐿️", "🦜", "🦩", "🐯", "🐰", "🐻", "🐶",
  "🐱", "🐷", "🐮", "🐵", "🐤", "🦕", "🦖", "🌋", "🏝️", "⛵", "🪁", "🧸", "🪀", "🎲", "🏆", "👑", "💎", "🔭", "🎻", "🥁",
];

/** Estampa de cada isla (siempre la misma para la misma isla). */
export function stickerOf(topicId: string): string {
  let i = 0;
  for (const sec of Object.values(SECTIONS)) for (const t of sec.topics) { if (t.id === topicId) return EMOJI[i % EMOJI.length]; i++; }
  return "⭐";
}

export const allStickers = () =>
  (Object.entries(SECTIONS) as [SectionId, (typeof SECTIONS)[SectionId]][]).map(([id, s]) => ({ id, name: s.name, topics: s.topics.map((t) => ({ id: t.id, name: t.name, e: stickerOf(t.id) })) }));

/** Niveles de Numi: con más estrellas, crece y gana cosas. */
export const LEVELS = [
  { at: 0, name: "Numi bebé", gift: "" },
  { at: 10, name: "Numi explorador", gift: "gorra" },
  { at: 30, name: "Numi aventurero", gift: "lentes" },
  { at: 60, name: "Numi héroe", gift: "capa" },
  { at: 100, name: "Numi campeón", gift: "corona" },
  { at: 160, name: "Numi leyenda", gift: "estrellas" },
];
export function numiLevel(stars: number) {
  let n = 0;
  LEVELS.forEach((l, i) => { if (stars >= l.at) n = i; });
  const next = LEVELS[n + 1];
  return { n, ...LEVELS[n], next: next?.at ?? null, pct: next ? (stars - LEVELS[n].at) / (next.at - LEVELS[n].at) : 1 };
}
