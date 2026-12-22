// Reparte los trozos de voiceLines.ts en tandas de ~1000 letras para grabarlas en ElevenLabs.
// Escribe scripts/voz/tandas.json: [{ text, lines: [{ key, say }] }].
import { mkdirSync, writeFileSync } from "node:fs";
import { keyOf } from "../app/speechPlan";
import { LINES } from "../app/voiceLines";

const MAX = 1000;
const all = LINES.map((l) => (typeof l === "string" ? { key: keyOf(l), say: l } : { key: l[0], say: l[1] }));
// Las dos primeras tandas (82 trozos) ya están grabadas: no se tocan. Del resto, las líneas de una
// sola palabra (sílabas, números, palabras) van al final y juntas: así cada una queda separada por
// un silencio y el corte se puede comprobar contando silencios.
const FIRST = 82;
const single = (x: { say: string }) => !/\s/.test(x.say.replace(/[…,.]+$/, ""));
const rest = all.slice(FIRST);
const items = [...all.slice(0, FIRST), ...rest.filter((x) => !single(x)), ...rest.filter(single)];
const batches: { text: string; lines: typeof items }[] = [];
let cur: typeof items = [], len = 0;
for (const it of items) {
  if (len + it.say.length + 1 > MAX && cur.length) { batches.push({ text: cur.map((x) => x.say).join("\n"), lines: cur }); cur = []; len = 0; }
  cur.push(it); len += it.say.length + 1;
}
if (cur.length) batches.push({ text: cur.map((x) => x.say).join("\n"), lines: cur });
mkdirSync("scripts/voz", { recursive: true });
writeFileSync("scripts/voz/tandas.json", JSON.stringify(batches, null, 1));
batches.forEach((b, i) => console.log(`tanda ${i + 1}: ${b.lines.length} trozos, ${b.text.length} letras`));
