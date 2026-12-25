// ¿Se puede decir todo con los trozos grabados? Lista lo que falta y cuenta las letras a grabar.
import { keyOf, plan } from "../app/speechPlan";
import { LINES } from "../app/voiceLines";
import { allUtterances } from "./utterances";
import { existsSync, readFileSync } from "node:fs";

const keys = new Map<string, string>();
for (const l of LINES) {
  const [k, say] = typeof l === "string" ? [keyOf(l), l] : [l[0], l[1]];
  if (keys.has(k)) console.log("REPETIDA:", k);
  keys.set(k, say);
}
const chars = [...keys.values()].reduce((a, s) => a + s.length, 0);
console.log(`${keys.size} trozos, ${chars} letras`);
const miss = new Map<string, number>();
let pieces = 0, total = 0;
for (const u of allUtterances(3000)) {
  const p = plan(u, (k) => keys.has(k));
  total++;
  if (!p) miss.set(u, 1);
  else pieces += p.length;
}
console.log(`${total} frases, ${miss.size} sin cubrir, ${(pieces / (total - miss.size)).toFixed(1)} trozos por frase`);
[...miss.keys()].slice(0, 40).forEach((m) => console.log("  ✗", m));

// ¿Están grabados? (static/voz/clips.json)
const clips: Record<string, string> = JSON.parse(readFileSync("static/voz/clips.json", "utf8"));
const sinGrabar = [...keys.keys()].filter((k) => !clips[k] || !existsSync(`static/voz/${clips[k]}`));
// Las frases de los guías ("@mia/…", "@leo/…") se graban aparte, enteras.
const sobran = Object.keys(clips).filter((k) => !keys.has(k) && !k.startsWith("@"));
console.log(`grabados: ${keys.size - sinGrabar.length} de ${keys.size}; sin grabar: ${sinGrabar.length}; sobran: ${sobran.length}`);
sinGrabar.slice(0, 40).forEach((k) => console.log("  sin grabar:", k));
sobran.slice(0, 40).forEach((k) => console.log("  sobra:", k));
