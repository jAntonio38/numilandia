// Comprueba los generadores: la respuesta está entre las opciones, sin repetidas ni NaN.
import { SECTIONS } from "../helpers/questions";

let bad = 0;
for (const [sid, sec] of Object.entries(SECTIONS)) {
  for (const t of sec.topics) {
    const gen = sec.gen[t.id];
    if (!gen) { console.log("SIN GENERADOR", sid, t.id); bad++; continue; }
    for (let i = 0; i < 3000; i++) {
      const q = gen();
      const errs: string[] = [];
      if (!q.opts.includes(q.ans)) errs.push("respuesta fuera de opciones");
      if (new Set(q.opts).size !== q.opts.length) errs.push("opciones repetidas");
      if (q.opts.length < 2) errs.push("menos de 2 opciones");
      if (/NaN|undefined/.test(JSON.stringify([q.text, q.ans, q.opts, q.say, q.tip, q.tipSay, q.eq]))) errs.push("NaN/undefined");
      if (q.opts.some((o) => /^-/.test(o))) errs.push("opción negativa");
      if (errs.length) { bad++; if (bad < 15) console.log(sid, t.id, errs.join(", "), q.ans, q.opts, q.text); }
    }
  }
}
console.log(bad ? `FALLOS: ${bad}` : "Todo bien");
