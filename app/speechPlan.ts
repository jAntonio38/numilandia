// Convierte una frase en una lista de trozos grabados (voz de Ximena, ElevenLabs).
// La frase se pasa a palabras sin acentos ni signos, los números se escriben con letras,
// y se busca siempre el trozo grabado más largo que encaje. Si alguna palabra no tiene
// grabación, devuelve null y la app usa la voz del teléfono para esa frase.

const U = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince", "dieciseis", "diecisiete", "dieciocho", "diecinueve", "veinte", "veintiuno", "veintidos", "veintitres", "veinticuatro", "veinticinco", "veintiseis", "veintisiete", "veintiocho", "veintinueve"];
const T = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];

/** 0..100 con letras (sin acentos): 47 → "cuarenta y siete". */
export function numWords(n: number): string {
  if (n < 30) return U[n];
  if (n === 100) return "cien";
  const t = Math.floor(n / 10), u = n % 10;
  return u ? `${T[t]} y ${U[u]}` : T[t];
}

export interface Token { w: string; stop: 0 | 1 | 2 }

/** Palabras normalizadas; stop = 2 tras . ? ! : ; y 1 tras coma o puntos suspensivos sueltos. */
export function tokens(text: string): Token[] {
  const s = text
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/×/g, " por ").replace(/÷/g, " entre ").replace(/\+/g, " mas ").replace(/−/g, " menos ").replace(/=/g, " son ")
    .replace(/(\d+)/g, (m) => (+m <= 100 ? ` ${numWords(+m)} ` : ` ${m} `))
    .replace(/\.\.\.|…/g, ",")
    .replace(/[¿¡"«»()]/g, " ")
    .replace(/\s-\s/g, ", ");
  const out: Token[] = [];
  for (const m of s.matchAll(/([a-zñ0-9]+)|([.?!:;])|(,)/g)) {
    if (m[1]) out.push({ w: m[1], stop: 0 });
    else if (out.length) out[out.length - 1].stop = Math.max(out[out.length - 1].stop, m[2] ? 2 : 1) as 0 | 1 | 2;
  }
  return out;
}

/** Clave de un trozo grabado: sus palabras normalizadas unidas por espacios. */
export const keyOf = (text: string) => tokens(text).map((t) => t.w).join(" ");

export interface Step { key: string; pause: number }

/**
 * Trozos para decir `text`, o null si falta alguno. `has` dice si una clave está grabada.
 * Elige la forma de armar la frase con menos trozos (los trozos largos suenan más naturales).
 */
export function plan(text: string, has: (key: string) => boolean, maxLen = 32): Step[] | null {
  const tk = tokens(text), n = tk.length;
  const best: number[] = Array(n + 1).fill(Infinity), next: number[] = Array(n + 1).fill(0);
  best[n] = 0;
  for (let i = n - 1; i >= 0; i--) {
    for (let L = Math.min(maxLen, n - i); L > 0; L--) {
      if (best[i + L] + 1 < best[i] && has(tk.slice(i, i + L).map((t) => t.w).join(" "))) {
        best[i] = best[i + L] + 1;
        next[i] = L;
      }
    }
  }
  if (best[0] === Infinity) return null;
  const out: Step[] = [];
  for (let i = 0; i < n; i += next[i]) {
    const last = tk[i + next[i] - 1];
    out.push({ key: tk.slice(i, i + next[i]).map((t) => t.w).join(" "), pause: last.stop === 2 ? 0.32 : last.stop === 1 ? 0.16 : 0.04 });
  }
  return out;
}
