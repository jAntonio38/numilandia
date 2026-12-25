// Junta todo lo que la app puede decir en voz alta (para grabar la voz).
import { PRAISE, SECTIONS } from "../helpers/questions";

export function allUtterances(times = 4000): Set<string> {
  const out = new Set<string>();
  for (const [sid, sec] of Object.entries(SECTIONS)) {
    for (const t of sec.topics) {
      for (let i = 0; i < times; i++) {
        const q = sec.gen[t.id]();
        out.add(q.say);
        out.add(q.tipSay ?? q.tip);
        out.add("Casi. " + (q.tipSay ?? q.tip));
        if (sid === "pre" || sid === "letras") for (const w of PRAISE) out.add(w + (q.after ? ` ${q.afterSay ?? q.after}.` : ""));
      }
    }
  }
  // Bienvenida y perfiles
  for (const t of ["¿Eres niño o niña?", "¿Cuántos años tienes?"]) out.add(t);
  // Repaso de las tablas (components/Learn.tsx)
  for (let n = 1; n <= 10; n++) {
    out.add(`La tabla del ${n}.`);
    for (let b = 1; b <= 10; b++) out.add(`${n} × ${b} = ${n * b}.`);
  }
  for (const title of ["¡Perfecto!", "¡Muy bien!", "¡Isla superada!"])
    for (const s of [1, 2, 3]) out.add(`${title} Ganaste ${s} ${s === 1 ? "estrella" : "estrellas"}.`);
  return out;
}

if (process.argv[1]?.endsWith("utterances.ts")) {
  const all = [...allUtterances()];
  const shapes = new Map<string, string>();
  for (const u of all) {
    const k = u.replace(/\d+/g, "#");
    if (!shapes.has(k)) shapes.set(k, u);
  }
  console.log(all.length, "frases;", shapes.size, "formas");
  for (const k of [...shapes.keys()].sort()) console.log(k);
}
