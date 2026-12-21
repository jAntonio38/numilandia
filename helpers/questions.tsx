// Generadores de preguntas de cada isla y la lista de islas de los dos apartados.
import type { ReactNode } from "react";
import { Ball, COL, Fish, Frame, Grp, Lt, Op, Pips, SH, Shape, WordCard } from "./drawings";

export interface Question {
  /** Texto corto de la pregunta, en pantalla. */
  text: string;
  /** Dibujo de apoyo, visible desde el principio. */
  vis?: ReactNode;
  /** Dibujo que solo aparece con la pista o tras un error. */
  hid?: ReactNode;
  /** Botón grande "Escuchar otra vez" en lugar de dibujo (preguntas que se oyen). */
  listen?: boolean;
  eq?: string;
  ans: string;
  opts: string[];
  /** Cómo se dibuja cada opción; sin él, se muestra el texto tal cual. */
  show?: (v: string) => ReactNode;
  /** Lo que se lee en voz alta. */
  say: string;
  tip: string;
  tipSay?: string;
  /** Lo que se añade al acertar (por ejemplo la palabra separada en sílabas). */
  after?: string;
  afterSay?: string;
}

export interface Topic {
  id: string;
  name: string;
  sub: string;
}

export interface Section {
  name: string;
  title: string;
  /** Preguntas por partida. */
  N: number;
  topics: Topic[];
  gen: Record<string, () => Question>;
}

const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const shuf = <T,>(a: T[]): T[] => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** La respuesta y dos opciones cercanas, desordenadas. */
function near(a: number, lo: number, hi: number, steps = [-2, -1, 1, 2]): string[] {
  const s = new Set([a]);
  for (let k = 0; s.size < 3 && k < 60; k++) {
    const v = a + pick(steps);
    if (v >= lo && v <= hi) s.add(v);
  }
  for (let v = lo; s.size < 3; v++) s.add(v);
  return shuf([...s].map(String));
}

const NUM = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"];
const VOW = ["a", "e", "i", "o", "u"];

interface Word {
  k: string;
  w: string;
  s: string[];
  v: string | null;
}
const WORDS: Word[] = (
  [
    ["abeja", "a-be-ja"], ["arbol", "ár-bol"], ["elefante", "e-le-fan-te"], ["estrella", "es-tre-lla"],
    ["iglu", "i-glú"], ["isla", "is-la"], ["oso", "o-so"], ["ola", "o-la"], ["uva", "u-va"], ["uno", "u-no"],
    ["sol", "sol"], ["pez", "pez"], ["luna", "lu-na"], ["casa", "ca-sa"], ["mesa", "me-sa"],
    ["pelota", "pe-lo-ta"], ["mariposa", "ma-ri-po-sa"],
  ] as const
).map(([k, sy]) => {
  const s = sy.split("-");
  return { k, w: s.join(""), s, v: VOW.includes(k[0]) ? k[0] : null };
});

const vowelBtn = (x: string) => <Lt>{`${x.toUpperCase()} ${x}`}</Lt>;
const countBtn = (v: string) => (
  <>
    {v}
    <Pips n={+v} />
  </>
);

/* ---------------- Preescolar ---------------- */
const PRE: Record<string, () => Question> = {
  contar5() {
    const n = rnd(1, 5);
    return { text: "¿Cuántos peces hay?", vis: <Frame n={n} cls="c4" sym="fish" cells={5} big />, ans: String(n), opts: near(n, 1, 5, [-1, 1, 2, -2]), show: countBtn, say: "¿Cuántos peces hay? Cuenta con el dedo.", tip: "Toca cada pez y cuenta: uno, dos, tres..." };
  },
  vocales() {
    const v = pick(VOW), o = shuf(VOW.filter((x) => x !== v)).slice(0, 2), V = v.toUpperCase();
    return { text: "Escucha y toca la vocal", listen: true, ans: v, opts: shuf([v, ...o]), show: vowelBtn, say: `Toca la vocal ${V}.`, tip: `Busca la ${V}: ${V} ${v}.`, tipSay: `Busca la vocal ${V}.` };
  },
  mas() {
    const a = rnd(1, 6);
    let b = rnd(1, 6);
    while (a === b) b = rnd(1, 6);
    const pile = (n: number, cls: string) => (
      <span className={`pile ${cls}`}>
        {Array.from({ length: n }, (_, i) => (
          <svg key={i} viewBox="0 0 100 100" aria-hidden="true"><use href="#fish" /></svg>
        ))}
      </span>
    );
    return { text: "¿Dónde hay más peces?", ans: a > b ? "a" : "b", opts: ["a", "b"], show: (v) => (v === "a" ? pile(a, "c4") : pile(b, "c1")), say: "¿Dónde hay más peces? Toca el grupo que tiene más.", tip: "Cuenta los dos grupos. ¿Cuál tiene más?" };
  },
  inicial() {
    const w = pick(WORDS.filter((x) => x.v)), v = w.v!, o = shuf(VOW.filter((x) => x !== v)).slice(0, 2);
    return { text: "¿Con qué vocal empieza?", vis: <WordCard k={w.k} before="" hide afterText={w.w.slice(1)} />, ans: v, opts: shuf([v, ...o]), show: vowelBtn, say: `${w.w}. ¿Con qué vocal empieza ${w.w}?`, tip: `Escucha el principio: ${w.s[0]}... ${w.w}.`, after: w.w };
  },
  numero() {
    const n = rnd(1, 9);
    return { text: "Escucha y toca el número", listen: true, ans: String(n), opts: near(n, 1, 9, [-3, -2, -1, 1, 2, 3]), say: `Toca el número ${NUM[n]}.`, tip: `Busca el ${NUM[n]}: ${n}.`, tipSay: `Busca el número ${NUM[n]}.` };
  },
  palmadas() {
    const w = pick(WORDS), n = w.s.length;
    return { text: "¿Cuántas palmadas?", vis: <WordCard k={w.k} before={w.w} />, ans: String(n), opts: ["1", "2", "3", "4"], show: countBtn, say: `${w.w}. ¿Cuántas palmadas tiene ${w.w}?`, tip: `Di despacio y da una palmada en cada trozo: ${w.s.join(" - ")}.`, after: w.s.join(" - "), afterSay: w.s.join(", ") };
  },
  formas() {
    const ks = shuf(Object.keys(SH)).slice(0, 3), k = pick(ks), cs = shuf(Object.values(COL));
    return { text: `Toca ${SH[k][0]}`, ans: k, opts: ks, show: (v) => <Shape k={v} c={cs[ks.indexOf(v)]} />, say: `Toca ${SH[k][0]}.`, tip: `Busca ${SH[k][0]}.` };
  },
  silabas() {
    if (Math.random() < 0.5) {
      const C = ["m", "p", "s", "l", "t"], c = pick(C), v = pick(VOW), a = c + v, o = new Set([a]);
      while (o.size < 3) o.add(Math.random() < 0.5 ? c + pick(VOW) : pick(C) + v);
      return { text: "Escucha y toca la sílaba", listen: true, ans: a, opts: shuf([...o]), show: (x) => <Lt>{x}</Lt>, say: `Toca la sílaba ${a}.`, tip: `${a.toUpperCase()}: la ${c.toUpperCase()} con la ${v.toUpperCase()} suena ${a}.`, tipSay: `La ${c} con la ${v}: ${a}.` };
    }
    const w = pick(WORDS.filter((x) => x.s.length > 1 && !/[áéíóú]/.test(x.s[x.s.length - 1])));
    const last = w.s[w.s.length - 1], o = new Set([last]);
    while (o.size < 3) o.add(pick(["sa", "ma", "pa", "la", "ta", "na", "so", "va", "lo", "no", "ja", "te", "po"]));
    return { text: "¿Qué sílaba falta?", vis: <WordCard k={w.k} before={w.s.slice(0, -1).join("")} hide />, ans: last, opts: shuf([...o]), show: (x) => <Lt>{x}</Lt>, say: `${w.w}. ¿Qué sílaba falta?`, tip: `Di ${w.w} despacio: ${w.s.join(" - ")}.`, after: w.w };
  },
  tamanos() {
    const w = pick(["grande", "pequeño"]), c = pick(Object.values(COL));
    const size: Record<string, number> = { s: 0.45, m: 0.7, l: 1 };
    return { text: `Toca el pez más ${w}`, ans: w === "grande" ? "l" : "s", opts: shuf(["s", "m", "l"]), show: (v) => <Fish s={size[v]} c={c} />, say: `Toca el pez más ${w}.`, tip: w === "grande" ? "El grande ocupa más sitio." : "El pequeño es el más chiquito." };
  },
  patron() {
    const [a, b, c] = shuf(Object.keys(COL)).slice(0, 3);
    const p = pick([[a, b], [a, a, b], [a, b, c]]);
    const seq = Array.from({ length: p.length === 2 ? 5 : p.length * 2 }, (_, i) => p[i % p.length]);
    const ans = p[seq.length % p.length];
    return {
      text: "¿Qué color sigue?",
      vis: (
        <div className="seq col">
          {seq.map((x, i) => <span key={i} style={{ background: COL[x] }} />)}
          <span className="qm">?</span>
        </div>
      ),
      ans, opts: shuf([a, b, c]), show: (v) => <Ball c={v} />, say: `${seq.join(", ")}... ¿qué color sigue?`, tip: "Di los colores en voz alta y escucha cómo se repiten.",
    };
  },
  contar() {
    const n = rnd(1, 10);
    return { text: "¿Cuántas estrellas de mar hay?", vis: <Frame n={n} cls="c1" />, ans: String(n), opts: near(n, 1, 10), say: "¿Cuántas estrellas de mar hay?", tip: "Cuenta la fila de arriba y luego la de abajo." };
  },
};

/* ---------------- Primaria ---------------- */
const PRI: Record<string, () => Question> = {
  sumas() {
    const a = rnd(1, 8), b = rnd(1, 10 - a);
    return { text: `Hay ${a} y llegan ${b} más.`, vis: <><Grp n={a} cls="c1" /><Op>+</Op><Grp n={b} cls="c2" /></>, eq: `${a} + ${b} = ?`, ans: String(a + b), opts: near(a + b, 1, 12), say: `¿Cuánto es ${a} más ${b}?`, tip: `Empieza en ${a} y cuenta ${b} más.` };
  },
  restas() {
    const a = rnd(3, 10), b = rnd(1, a - 1);
    return { text: `Había ${a} y se fueron nadando ${b}.`, vis: <Frame n={a} cls="c3" gone={b} />, eq: `${a} − ${b} = ?`, ans: String(a - b), opts: near(a - b, 0, 10), say: `Había ${a} estrellas y se fueron ${b}. ¿Cuántas quedan?`, tip: "Cuenta solo las estrellas que se quedaron." };
  },
  comparar() {
    const a = rnd(1, 20), b = Math.random() < 0.2 ? a : rnd(1, 20);
    const lab: Record<string, string> = { "<": "menor", "=": "igual", ">": "mayor" };
    return { text: `¿${a} es mayor, menor o igual que ${b}?`, vis: <><Grp n={a} cls="c1" /><Grp n={b} cls="c2" /></>, eq: `${a} ? ${b}`, ans: a > b ? ">" : a < b ? "<" : "=", opts: ["<", "=", ">"], show: (v) => <>{v}<small>{lab[v]}</small></>, say: `¿${a} es mayor, menor o igual que ${b}?`, tip: "El pico del signo apunta al número más pequeño." };
  },
  series() {
    const st = pick([1, 2, 2, 5, 10]), down = st === 1, s = down ? rnd(6, 15) : st * rnd(0, 5), d = down ? -1 : st;
    const seq = [0, 1, 2, 3].map((i) => s + i * d), a = s + 4 * d;
    return { text: "¿Qué número sigue?", vis: <div className="seq">{seq.map((v) => <span key={v}>{v}</span>)}<span className="qm">?</span></div>, ans: String(a), opts: near(a, 0, 99, [d, -d, 1, -1, 2 * d]), say: `${seq.join(", ")}... ¿qué número sigue?`, tip: "Mira cuánto cambia de un número al siguiente." };
  },
  sumas20() {
    const a = rnd(5, 10), b = rnd(11 - a, Math.min(10, 20 - a));
    return { text: "Suma grande. Si te cuesta, pide una pista.", hid: <><Grp n={a} cls="c1" /><Op>+</Op><Grp n={b} cls="c2" /></>, eq: `${a} + ${b} = ?`, ans: String(a + b), opts: near(a + b, 10, 20), say: `¿Cuánto es ${a} más ${b}?`, tip: `Completa el 10 primero: ${a} + ${10 - a} = 10, y te quedan ${b - (10 - a)}.` };
  },
  cien() {
    const sum = Math.random() < 0.5;
    let a: number, b: number, r: number;
    if (sum) { a = rnd(11, 79); b = rnd(5, 99 - a); r = a + b; } else { a = rnd(30, 99); b = rnd(5, a - 10); r = a - b; }
    const ta = Math.floor(b / 10) * 10, ua = b % 10, op = sum ? "+" : "−";
    return { text: sum ? "Suma hasta 100" : "Resta hasta 100", eq: `${a} ${op} ${b} = ?`, ans: String(r), opts: near(r, 0, 100, [-10, 10, -1, 1, -2, 2]), say: `¿Cuánto es ${a} ${sum ? "más" : "menos"} ${b}?`, tip: ta ? `Primero las decenas: ${a} ${op} ${ta} = ${sum ? a + ta : a - ta}. Luego ${sum ? "suma" : "resta"} ${ua}.` : `Cuenta ${b} ${sum ? "hacia delante" : "hacia atrás"} desde ${a}.` };
  },
  tablas() {
    const a = rnd(2, 10), b = rnd(1, 10);
    return { text: `${a} filas de ${b} puntos. Si te cuesta, pide una pista.`, hid: <div className="dotgrid" style={{ gridTemplateColumns: `repeat(${b},auto)` }}>{Array.from({ length: a * b }, (_, i) => <i key={i} />)}</div>, eq: `${a} × ${b} = ?`, ans: String(a * b), opts: near(a * b, 0, 100, [-a, a, -b, b, 1, -1]), say: `¿Cuánto es ${a} por ${b}?`, tip: `${a} × ${b} es sumar ${b}, ${a} veces.` };
  },
  division() {
    const b = rnd(2, 10), q = rnd(1, 10), a = b * q;
    return { text: `Reparte ${a} peces en ${b} peceras iguales.`, eq: `${a} ÷ ${b} = ?`, ans: String(q), opts: near(q, 1, 12), say: `¿Cuánto es ${a} entre ${b}?`, tip: `Piensa: ¿qué número por ${b} da ${a}?` };
  },
  fracciones() {
    const d = rnd(2, 8), n = rnd(1, d - 1), f = (x: number, y: number) => `${x}/${y}`, s = new Set([f(n, d)]);
    [f(d - n, d), f(n, d + 1), f(n + 1, d), f(n, d - 1), f(1, d + 2)].forEach((x) => {
      const [p, q] = x.split("/").map(Number);
      if (s.size < 3 && p > 0 && q > 1 && p < q) s.add(x);
    });
    return {
      text: "¿Qué fracción está pintada?",
      vis: <div className="fbar" style={{ gridTemplateColumns: `repeat(${d},1fr)` }}>{Array.from({ length: d }, (_, i) => <i key={i} className={i < n ? "on" : ""} />)}</div>,
      ans: f(n, d), opts: shuf([...s]),
      show: (v) => { const [p, q] = v.split("/"); return <span className="fr"><b>{p}</b><b>{q}</b></span>; },
      say: "¿Qué fracción de la barra está pintada?", tip: `Abajo van las partes totales (${d}); arriba, las pintadas.`,
    };
  },
};

export type SectionId = "pre" | "pri";

export const SECTIONS: Record<SectionId, Section> = {
  pre: {
    name: "Preescolar", title: "Bahía de los peques", N: 5, gen: PRE,
    topics: [
      { id: "contar5", name: "Contar", sub: "Del 1 al 5" },
      { id: "vocales", name: "Las vocales", sub: "A, E, I, O, U" },
      { id: "mas", name: "¿Dónde hay más?", sub: "Más y menos" },
      { id: "inicial", name: "¿Con qué vocal?", sub: "Primera letra" },
      { id: "numero", name: "Los números", sub: "Del 1 al 9" },
      { id: "palmadas", name: "Palmadas", sub: "Contar sílabas" },
      { id: "formas", name: "Formas", sub: "Círculo, cuadrado..." },
      { id: "silabas", name: "Sílabas", sub: "ma, pa, sa..." },
      { id: "tamanos", name: "Grande y pequeño", sub: "Tamaños" },
      { id: "patron", name: "Patrones", sub: "¿Qué color sigue?" },
      { id: "contar", name: "Contar más", sub: "Del 1 al 10" },
    ],
  },
  pri: {
    name: "Primaria", title: "Archipiélago de primaria", N: 8, gen: PRI,
    topics: [
      { id: "sumas", name: "Sumas", sub: "Hasta 10 · 6 años" },
      { id: "restas", name: "Restas", sub: "Hasta 10 · 6 años" },
      { id: "comparar", name: "Mayor o menor", sub: "Hasta 20 · 6 años" },
      { id: "series", name: "Series", sub: "¿Qué sigue? · 7 años" },
      { id: "sumas20", name: "Gran suma", sub: "Hasta 20 · 7 años" },
      { id: "cien", name: "Hasta 100", sub: "Sumas y restas · 8 años" },
      { id: "tablas", name: "Tablas", sub: "Multiplicar · 8-9 años" },
      { id: "division", name: "División", sub: "Repartir · 9-10 años" },
      { id: "fracciones", name: "Fracciones", sub: "Partes · 10-11 años" },
    ],
  },
};

export const PRAISE = ["¡Muy bien!", "¡Genial!", "¡Lo lograste!", "¡Eso es!", "¡Bravo!"];
