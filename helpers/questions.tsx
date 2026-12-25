// Generadores de preguntas de cada isla y la lista de islas de los dos apartados.
import type { ReactNode } from "react";
import { Ball, Bill, Blocks, Clock, Coin, COL, colorDe, FEM, Fish, FORMAS, Frame, Grp, LADOS, Lt, Op, Pairs, Pic, Pips, Rect, Ruler, SH, Shape, WordCard } from "./drawings";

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
  /** Primera isla de un grupo de edad: el letrero que va antes ("3 años"). Siempre está abierta. */
  band?: string;
}

export interface Section {
  name: string;
  title: string;
  /** Preguntas por partida. */
  N: number;
  topics: Topic[];
  gen: Record<string, () => Question>;
  /** Todas las islas abiertas desde el principio (las tablas: cada niño practica la que necesita). */
  free?: boolean;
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

/** Montón de peces grandes (en filas de 3). */
const pile = (n: number, cls: string, fit = false) => (
  <span className={`pile ${cls} ${fit ? "fit" : ""}`} style={fit ? { ["--c" as string]: Math.min(n, 3) } : undefined}>
    {Array.from({ length: n }, (_, i) => (
      <svg key={i} viewBox="0 0 100 100" aria-hidden="true"><use href="#fish" /></svg>
    ))}
  </span>
);

/* ---------------- Preescolar ---------------- */
const PRE: Record<string, () => Question> = {
  contar5() {
    const n = rnd(1, 5), fish = Math.random() < 0.5;
    return fish
      ? { text: "¿Cuántos peces hay?", vis: <Frame n={n} cls="c4" sym="fish" cells={5} big />, ans: String(n), opts: near(n, 1, 5, [-1, 1, 2, -2]), show: countBtn, say: "¿Cuántos peces hay? Cuenta con el dedo.", tip: "Toca cada pez y cuenta: uno, dos, tres..." }
      : { text: "¿Cuántas estrellas de mar hay?", vis: <Frame n={n} cls="c1" cells={5} big />, ans: String(n), opts: near(n, 1, 5, [-1, 1, 2, -2]), show: countBtn, say: "¿Cuántas estrellas de mar hay? Cuenta con el dedo.", tip: "Toca cada estrella y cuenta: uno, dos, tres..." };
  },
  vocales() {
    const v = pick(VOW), o = shuf(VOW.filter((x) => x !== v)).slice(0, 2), V = v.toUpperCase();
    return { text: "Escucha y toca la vocal", listen: true, ans: v, opts: shuf([v, ...o]), show: vowelBtn, say: `Toca la vocal ${V}.`, tip: `Busca la ${V}: ${V} ${v}.`, tipSay: `Busca la vocal ${V}.` };
  },
  mas() {
    const a = rnd(1, 6);
    let b = rnd(1, 6);
    while (a === b) b = rnd(1, 6);
    const more = Math.random() < 0.6, w = more ? "más" : "menos";
    return { text: `¿Dónde hay ${w} peces?`, ans: (a > b) === more ? "a" : "b", opts: ["a", "b"], show: (v) => (v === "a" ? pile(a, "c4") : pile(b, "c1")), say: `¿Dónde hay ${w} peces? Toca el grupo que tiene ${w}.`, tip: `Cuenta los dos grupos. ¿Cuál tiene ${w}?` };
  },
  inicial() {
    const w = pick(WORDS.filter((x) => x.v)), v = w.v!, o = shuf(VOW.filter((x) => x !== v)).slice(0, 2);
    return { text: "¿Con qué vocal empieza?", vis: <WordCard k={w.k} before="" hide afterText={w.w.slice(1)} />, ans: v, opts: shuf([v, ...o]), show: vowelBtn, say: `${w.w}. ¿Con qué vocal empieza?`, tip: `Escucha el principio: ${w.s[0]}... ${w.w}.`, after: w.w };
  },
  numero() {
    const n = rnd(1, 9);
    return { text: "Escucha y toca el número", listen: true, ans: String(n), opts: near(n, 1, 9, [-3, -2, -1, 1, 2, 3]), say: `Toca el número ${NUM[n]}.`, tip: `Busca el ${NUM[n]}: ${n}.`, tipSay: `Busca el número ${NUM[n]}.` };
  },
  palmadas() {
    const w = pick(WORDS), n = w.s.length;
    return { text: "¿Cuántas palmadas?", vis: <WordCard k={w.k} before={w.w} />, ans: String(n), opts: ["1", "2", "3", "4"], show: countBtn, say: `${w.w}. ¿Cuántas palmadas tiene?`, tip: `Di despacio y da una palmada en cada trozo: ${w.s.join(" - ")}.`, tipSay: `Da una palmada en cada trozo: ${w.s.join(", ")}.`, after: w.s.join(" - "), afterSay: w.s.join(", ") };
  },
  formas() {
    const ks = shuf([...FORMAS]).slice(0, 3), k = pick(ks), cs = shuf(Object.values(COL));
    return { text: `Toca ${SH[k][0]}`, ans: k, opts: ks, show: (v) => <Shape k={v} c={cs[ks.indexOf(v)]} />, say: `Toca ${SH[k][0]}.`, tip: `Busca ${SH[k][0]}.` };
  },
  colores() {
    const ks = shuf(Object.keys(COL)).slice(0, 3), k = pick(ks);
    return { text: `Toca el color ${k}`, ans: k, opts: ks, show: (v) => <Ball c={v} />, say: `Toca el color ${k}.`, tip: `Busca el color ${k}.` };
  },
  despues() {
    const n = rnd(1, 8);
    return {
      text: "¿Qué número va después?",
      vis: <div className="seq">{n > 1 && <span>{n - 1}</span>}<span>{n}</span><span className="qm">?</span></div>,
      ans: String(n + 1), opts: near(n + 1, 1, 9, [-1, 1, 2, -2]), show: countBtn,
      say: `¿Qué número va después del ${NUM[n]}?`, tip: `Cuenta desde el uno hasta el ${NUM[n]}. ¿Qué número sigue?`,
    };
  },
  juntos() {
    const a = rnd(1, 4), b = rnd(1, 5 - a);
    return {
      text: "Junta los peces. ¿Cuántos hay?",
      vis: <>{pile(a, "c4", true)}<Op>+</Op>{pile(b, "c2", true)}</>,
      ans: String(a + b), opts: near(a + b, 1, 6, [-1, 1, 2, -2]), show: countBtn,
      say: "Junta los peces. ¿Cuántos hay en total?", tip: "Cuenta todos los peces: primero los de un lado y luego los del otro.",
      after: `${a} + ${b} = ${a + b}`, afterSay: `${NUM[a]} y ${NUM[b]} son ${NUM[a + b]}`,
    };
  },
  silaba1() {
    const w = pick(WORDS.filter((x) => x.s.length > 1 && !/[áéíóú]/.test(x.s[0])));
    const first = w.s[0], o = new Set([first]);
    while (o.size < 3) o.add(pick(["ma", "pa", "sa", "lu", "ca", "me", "pe", "o", "u", "es", "is", "a", "e", "le", "mo", "ta"]));
    return { text: "¿Con qué sílaba empieza?", vis: <WordCard k={w.k} before="" hide afterText={w.s.slice(1).join("")} />, ans: first, opts: shuf([...o]), show: (x) => <Lt>{x}</Lt>, say: `${w.w}. ¿Con qué sílaba empieza?`, tip: `Escucha el principio: ${first}... ${w.w}.`, after: w.w };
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
    return { text: "¿Qué sílaba falta?", vis: <WordCard k={w.k} before={w.s.slice(0, -1).join("")} hide />, ans: last, opts: shuf([...o]), show: (x) => <Lt>{x}</Lt>, say: `${w.w}. ¿Qué sílaba falta?`, tip: `Di ${w.w} despacio: ${w.s.join(" - ")}.`, tipSay: `${w.w}, despacio: ${w.s.join(", ")}.`, after: w.w };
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
  igualColor() {
    const ks = shuf(Object.keys(COL)).slice(0, 3), k = pick(ks);
    return {
      text: "Toca el pez del mismo color que la pelota", vis: <span className="big1"><Ball c={k} /></span>,
      ans: k, opts: ks, show: (v) => <Fish s={0.9} c={COL[v]} />,
      say: "Toca el pez del mismo color que la pelota.", tip: "Busca el pez del color de la pelota.",
    };
  },
  colorForma() {
    const ks = shuf(Object.keys(COL)).slice(0, 3), k = pick(ks), fs = shuf([...FORMAS]).slice(0, 3);
    return {
      text: `Toca la figura de color ${k}`, ans: k, opts: ks,
      show: (v) => <Shape k={fs[ks.indexOf(v)]} c={COL[v]} />,
      say: `Toca la figura de color ${k}.`, tip: `Busca el color ${k}.`,
    };
  },
  sombras() {
    const ks = shuf([...FORMAS]).slice(0, 3), k = pick(ks), cs = shuf(Object.values(COL));
    return {
      text: "¿De quién es esta sombra?", vis: <span className="big1 sombra"><Shape k={k} c="#1d2b44" /></span>,
      ans: k, opts: ks, show: (v) => <Shape k={v} c={cs[ks.indexOf(v)]} />,
      say: "¿De quién es esta sombra? Toca la figura igual.", tip: "Fíjate en la forma de la sombra: sus puntas y sus lados.",
    };
  },
  mezclas() {
    const [a, b, r] = pick([["rojo", "amarillo", "naranja"], ["azul", "amarillo", "verde"], ["rojo", "azul", "morado"]] as const);
    const [x, y] = Math.random() < 0.5 ? [a, b] : [b, a];
    const o = new Set<string>([r]);
    for (const c of shuf(["naranja", "verde", "morado", "café", "rosa"])) if (o.size < 3 && c !== r) o.add(c);
    return {
      text: "Si mezclas estas pinturas, ¿qué color sale?",
      vis: <><span className="big1"><Ball c={x} /></span><Op>+</Op><span className="big1"><Ball c={y} /></span></>,
      ans: r, opts: shuf([...o]), show: (v) => <Ball c={v} />,
      say: `Si mezclas ${x} y ${y}, ¿qué color sale?`, tip: "Imagina que mezclas las dos pinturas con un pincel.",
      after: `${x} + ${y} = ${r}`, afterSay: `${x} y ${y} hacen ${r}`,
    };
  },
  colorYForma() {
    const [f, g] = shuf([...FORMAS]).slice(0, 2), [c, d] = shuf(Object.keys(COL)).slice(0, 2);
    const ks = shuf([`${f}|${c}`, `${f}|${d}`, `${g}|${c}`]);
    const name = `${SH[f][0]} ${colorDe(c, FEM.has(f))}`;
    return {
      text: `Toca ${name}`, ans: `${f}|${c}`, opts: ks,
      show: (v) => { const [k, col] = v.split("|"); return <Shape k={k} c={COL[col]} />; },
      say: `Toca ${name}.`, tip: "Fíjate en dos cosas: la forma y el color.",
    };
  },
  lados() {
    const k = pick(Object.keys(LADOS)), n = LADOS[k];
    return {
      text: `¿Cuántos lados tiene ${SH[k][0]}?`, vis: <span className="big1"><Shape k={k} c={COL[pick(Object.keys(COL))]} /></span>,
      ans: String(n), opts: shuf([String(n), ...shuf(["3", "4", "5", "6"].filter((x) => x !== String(n))).slice(0, 2)]),
      show: countBtn, say: `¿Cuántos lados tiene ${SH[k][0]}?`, tip: "Pasa el dedo por cada lado y cuenta.",
    };
  },
  antes() {
    const n = rnd(2, 10);
    return {
      text: "¿Qué número va antes?",
      vis: <div className="seq"><span className="qm">?</span><span>{n}</span>{n < 10 && <span>{n + 1}</span>}</div>,
      ans: String(n - 1), opts: near(n - 1, 1, 9, [-1, 1, 2, -2]), show: countBtn,
      say: `¿Qué número va antes del ${NUM[n]}?`, tip: `Cuenta hacia atrás desde el ${NUM[n]}.`,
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
    return { text: "Suma grande. Si te cuesta, pide una pista.", hid: <><Grp n={a} cls="c1" /><Op>+</Op><Grp n={b} cls="c2" /></>, eq: `${a} + ${b} = ?`, ans: String(a + b), opts: near(a + b, 10, 20), say: `¿Cuánto es ${a} más ${b}?`, tip: `Completa el 10 primero: ${a} + ${10 - a} = 10, y te quedan ${b - (10 - a)}.`, tipSay: `Completa el diez primero: ${a} más ${10 - a} son diez, y te quedan ${b - (10 - a)}.` };
  },
  cien() {
    const sum = Math.random() < 0.5;
    let a: number, b: number, r: number;
    if (sum) { a = rnd(11, 79); b = rnd(5, 99 - a); r = a + b; } else { a = rnd(30, 99); b = rnd(5, a - 10); r = a - b; }
    const ta = Math.floor(b / 10) * 10, ua = b % 10, op = sum ? "+" : "−";
    return { text: sum ? "Suma hasta 100" : "Resta hasta 100", eq: `${a} ${op} ${b} = ?`, ans: String(r), opts: near(r, 0, 100, [-10, 10, -1, 1, -2, 2]), say: `¿Cuánto es ${a} ${sum ? "más" : "menos"} ${b}?`, tip: ta ? `Primero las decenas: ${a} ${op} ${ta} = ${sum ? a + ta : a - ta}. Luego ${sum ? "suma" : "resta"} ${ua}.` : `Cuenta ${b} ${sum ? "hacia delante" : "hacia atrás"} desde ${a}.`, tipSay: ta ? `Primero las decenas: ${a} ${sum ? "más" : "menos"} ${ta} son ${sum ? a + ta : a - ta}. Luego ${sum ? "suma" : "resta"} ${ua}.` : undefined };
  },
  tablas() {
    const a = rnd(2, 10), b = rnd(1, 10);
    return { text: `${a} filas de ${b} puntos. Si te cuesta, pide una pista.`, hid: <div className="dotgrid" style={{ gridTemplateColumns: `repeat(${b},auto)` }}>{Array.from({ length: a * b }, (_, i) => <i key={i} />)}</div>, eq: `${a} × ${b} = ?`, ans: String(a * b), opts: near(a * b, 0, 100, [-a, a, -b, b, 1, -1]), say: `¿Cuánto es ${a} por ${b}?`, tip: `${a} × ${b} es sumar ${b}, ${a} veces.`, tipSay: `${a} por ${b} es sumar ${b}, ${a} veces.` };
  },
  division() {
    const b = rnd(2, 10), q = rnd(1, 10), a = b * q;
    return { text: `Reparte ${a} peces en ${b} peceras iguales.`, eq: `${a} ÷ ${b} = ?`, ans: String(q), opts: near(q, 1, 12), say: `¿Cuánto es ${a} entre ${b}?`, tip: `Piensa: ¿qué número por ${b} da ${a}?` };
  },
  pares() {
    const n = rnd(1, 20);
    return { text: `¿${n} es par o impar?`, vis: <Pairs n={n} />, eq: String(n), ans: n % 2 ? "impar" : "par", opts: ["par", "impar"], show: (v) => (v === "par" ? "Par" : "Impar"), say: `${n}. ¿Es par o impar?`, tip: "Haz parejas. Si no sobra ninguno, es par; si sobra uno, es impar." };
  },
  decenas() {
    const n = rnd(11, 99), t = Math.floor(n / 10), u = n % 10, dec = Math.random() < 0.6;
    const D = (x: number) => `${x} ${x === 1 ? "decena" : "decenas"}`, U = (x: number) => `${x} ${x === 1 ? "unidad" : "unidades"}`;
    return {
      text: `¿Cuántas ${dec ? "decenas" : "unidades"} tiene ${n}?`, hid: <Blocks t={t} u={u} />, eq: String(n),
      ans: String(dec ? t : u), opts: near(dec ? t : u, 0, 9, [-1, 1, 2, -2]),
      say: `${n}. ¿Cuántas ${dec ? "decenas" : "unidades"} tiene?`, tip: `${n} son ${D(t)} y ${U(u)}.`,
    };
  },
  reloj() {
    const h = rnd(1, 12), m = pick([0, 0, 30] as const), f = (hh: number, mm: number) => `${((hh + 11) % 12) + 1}:${mm ? "30" : "00"}`;
    const o = new Set([f(h, m)]);
    for (const x of shuf([f(h + 1, m), f(h - 1, m), f(h, 30 - m), f(h + 1, 30 - m), f(h - 1, 30 - m)])) if (o.size < 3) o.add(x);
    return { text: "¿Qué hora es?", vis: <Clock h={h} m={m} />, ans: f(h, m), opts: shuf([...o]), say: "¿Qué hora marca el reloj?", tip: "La aguja corta marca la hora. Si la larga está en el 12 es en punto; si está en el 6, es y media.", tipSay: "La aguja corta marca la hora. Si la larga está en el doce, es en punto. Si está en el seis, es y media." };
  },
  problemas() {
    const k = rnd(0, 3);
    let text: string, ans: number, tip: string, tipSay: string;
    if (k === 0) { const a = rnd(3, 20), b = rnd(2, 15); ans = a + b; text = `Numi tiene ${a} conchas y encuentra ${b} más. ¿Cuántas tiene ahora?`; tip = `Juntar es sumar: ${a} + ${b}.`; tipSay = `Juntar es sumar: ${a} más ${b}.`; }
    else if (k === 1) { const a = rnd(10, 30), b = rnd(2, a - 2); ans = a - b; text = `En la playa hay ${a} cangrejos y se esconden ${b}. ¿Cuántos quedan?`; tip = `Quitar es restar: ${a} − ${b}.`; tipSay = `Quitar es restar: ${a} menos ${b}.`; }
    else if (k === 2) { const a = rnd(2, 6), b = rnd(2, 9); ans = a * b; text = `Hay ${a} peceras con ${b} peces cada una. ¿Cuántos peces hay en total?`; tip = `Grupos iguales: ${a} × ${b}.`; tipSay = `Grupos iguales: multiplica ${a} por ${b}.`; }
    else { const b = rnd(2, 6), q = rnd(2, 9), a = b * q; ans = q; text = `Numi reparte ${a} conchas entre ${b} amigos. ¿Cuántas le tocan a cada uno?`; tip = `Repartir es dividir: ${a} ÷ ${b}.`; tipSay = `Repartir es dividir: ${a} entre ${b}.`; }
    return { text, ans: String(ans), opts: near(ans, 0, 100, [-1, 1, -2, 2, 10, -10]), say: text, tip, tipSay };
  },
  area() {
    const w = rnd(2, 8), h = rnd(2, 6), per = Math.random() < 0.4;
    return per
      ? { text: "¿Cuál es el perímetro? Suma los 4 lados.", vis: <Rect w={w} h={h} />, ans: String(2 * (w + h)), opts: near(2 * (w + h), 4, 40, [-2, 2, -1, 1, w, -w]), say: "¿Cuál es el perímetro del rectángulo?", tip: `Suma los cuatro lados: ${w} + ${h} + ${w} + ${h}.`, tipSay: `Suma los cuatro lados: ${w} más ${h} más ${w} más ${h}.` }
      : { text: "¿Cuál es el área? Cuenta los cuadritos.", vis: <Rect w={w} h={h} />, hid: <Rect w={w} h={h} grid />, ans: String(w * h), opts: near(w * h, 4, 48, [-w, w, -h, h, 1, -1]), say: "¿Cuál es el área del rectángulo?", tip: `Multiplica el largo por el ancho: ${w} × ${h}.`, tipSay: `Multiplica el largo por el ancho: ${w} por ${h}.` };
  },
  grupos() {
    const a = rnd(2, 5), b = rnd(2, 5), sum = Array(a).fill(b).join(" + ");
    return {
      text: `${a} grupos de ${b} peces. ¿Cuántos peces hay?`,
      vis: <div className="grupos">{Array.from({ length: a }, (_, i) => <span key={i}>{pile(b, ["c4", "c2", "c1", "c3"][i % 4], true)}</span>)}</div>,
      eq: `${sum} = ?`, ans: String(a * b), opts: near(a * b, 2, 30, [-b, b, -1, 1, 2]),
      say: `Hay ${a} grupos de ${b} peces. ¿Cuántos peces hay?`,
      tip: `Suma ${b}, ${a} veces: ${sum}.`, tipSay: `Suma ${b}, ${a} veces.`,
      after: `${a} × ${b} = ${a * b}`, afterSay: `${a} por ${b} son ${a * b}`,
    };
  },
  faltante() {
    const a = rnd(2, 10), b = rnd(1, 10), c = a * b;
    return {
      text: "¿Qué número falta?", eq: `${a} × ? = ${c}`, ans: String(b), opts: near(b, 1, 10, [-1, 1, 2, -2]),
      hid: <div className="dotgrid" style={{ gridTemplateColumns: `repeat(${b},auto)` }}>{Array.from({ length: c }, (_, i) => <i key={i} />)}</div>,
      say: `¿Qué número falta? ${a} por qué número da ${c}?`,
      tip: `Cuenta de ${a} en ${a} hasta llegar a ${c}: ¿cuántos saltos diste?`, tipSay: `Cuenta de ${a} en ${a} hasta llegar a ${c}.`,
    };
  },
  multiProblemas() {
    const k = rnd(0, 4);
    let text: string, a: number, b: number;
    if (k === 0) { a = rnd(2, 9); b = rnd(3, 9); text = `Cada caja tiene ${b} lápices. ¿Cuántos lápices hay en ${a} cajas?`; }
    else if (k === 1) { a = rnd(2, 9); b = 8; text = `Un pulpo tiene 8 brazos. ¿Cuántos brazos tienen ${a} pulpos?`; }
    else if (k === 2) { a = rnd(2, 5); b = 7; text = `Una semana tiene 7 días. ¿Cuántos días hay en ${a} semanas?`; }
    else if (k === 3) { a = rnd(2, 9); b = 4; text = `Una mesa tiene 4 patas. ¿Cuántas patas tienen ${a} mesas?`; }
    else { a = rnd(2, 9); b = rnd(2, 10); text = `Numi compra ${a} paletas de ${b} pesos. ¿Cuánto paga?`; }
    return {
      text, ans: String(a * b), opts: near(a * b, 0, 100, [-b, b, -a, a, 1, -1]), say: text,
      tip: `Grupos iguales: ${a} × ${b}.`, tipSay: `Grupos iguales: multiplica ${a} por ${b}.`,
    };
  },
  por10() {
    const m = pick([10, 10, 100]), a = m === 100 ? rnd(2, 9) : rnd(2, 99), r = a * m;
    const o = new Set([r, r * 10, r + m]);
    if (r % 100 === 0 && r / 10 !== a) o.add(r / 10);
    return {
      text: `Multiplicar por ${m}`, eq: `${a} × ${m} = ?`, ans: String(r), opts: shuf([...o].slice(0, 3).map(String)),
      say: `¿Cuánto es ${a} por ${m}?`,
      tip: m === 10 ? "Por 10: escribe el número y agrega un cero al final." : "Por 100: escribe el número y agrega dos ceros al final.",
      tipSay: m === 10 ? "Por diez: escribe el número y agrega un cero al final." : "Por cien: escribe el número y agrega dos ceros al final.",
    };
  },
  multiGrande() {
    const a = rnd(12, 49), b = rnd(2, 9), d = Math.floor(a / 10) * 10, u = a % 10;
    return {
      text: "Multiplica. Si te cuesta, pide una pista.", eq: `${a} × ${b} = ?`, ans: String(a * b),
      opts: near(a * b, 0, 500, [-b, b, -10, 10, 1, -1]), say: `¿Cuánto es ${a} por ${b}?`,
      tip: `Separa ${a} en ${d} + ${u}: ${d} × ${b} = ${d * b} y ${u} × ${b} = ${u * b}. Súmalos.`,
      tipSay: `Separa ${a} en ${d} más ${u}. Multiplica cada parte por ${b} y súmalas.`,
    };
  },
  redondear() {
    let n = rnd(11, 98);
    while (n % 10 === 5 || n % 10 === 0) n = rnd(11, 98);
    const r = Math.round(n / 10) * 10, lo = Math.floor(n / 10) * 10, hi = lo + 10;
    const o = new Set([r, lo === r ? hi : lo, r + 10 <= 100 ? r + 10 : r - 20]);
    return {
      text: `Redondea ${n} a la decena más cercana`, eq: `${n} ≈ ?`, ans: String(r), opts: shuf([...o].map(String)),
      say: `Redondea ${n} a la decena más cercana.`,
      tip: `${n} está entre ${lo} y ${hi}. Mira las unidades: si son 5 o más, sube; si son menos, baja.`,
      tipSay: `${n} está entre ${lo} y ${hi}. Mira las unidades: si son cinco o más, sube. Si son menos, baja.`,
    };
  },
  romanos() {
    const n = rnd(1, 50), rom = (x: number) => {
      const t: [number, string][] = [[50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
      let out = ""; for (const [v, l] of t) while (x >= v) { out += l; x -= v; } return out;
    };
    return {
      text: "¿Qué número es?", eq: rom(n), ans: String(n), opts: near(n, 1, 50, [-1, 1, -5, 5, -10, 10]),
      say: "¿Qué número romano es este?",
      tip: "I vale 1, V vale 5, X vale 10 y L vale 50. Si una letra menor va antes de una mayor, se resta.",
      tipSay: "I vale uno, V vale cinco, X vale diez y L vale cincuenta. Si una letra menor va antes de una mayor, se resta.",
    };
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
      say: "¿Qué fracción de la barra está pintada?", tip: `Abajo van las partes totales (${d}); arriba, las pintadas.`, tipSay: `Abajo van las partes totales: ${d}. Arriba, las pintadas.`,
    };
  },
};

/* ---------------- Bosque de las letras ---------------- */
const LETS: [string, string][] = [["m", "eme"], ["p", "pe"], ["s", "ese"], ["l", "ele"], ["t", "te"], ["n", "ene"], ["d", "de"], ["b", "be"], ["c", "ce"], ["f", "efe"], ["r", "erre"], ["g", "ge"]];
const letBtn = (x: string) => <Lt>{`${x.toUpperCase()} ${x}`}</Lt>;
const otherLets = (x: string, n = 2) => shuf(LETS.map((l) => l[0]).filter((l) => l !== x)).slice(0, n);
const ABC = "abcdefghijlmnopqrstuvz".split("");
const UNIR: [string, string][] = [["mesa", "me-sa"], ["casa", "ca-sa"], ["luna", "lu-na"], ["oso", "o-so"], ["uva", "u-va"], ["ola", "o-la"], ["isla", "is-la"], ["pelota", "pe-lo-ta"], ["mariposa", "ma-ri-po-sa"], ["abeja", "a-be-ja"]];

const LET: Record<string, () => Question> = {
  letra() {
    const [l, name] = pick(LETS);
    return { text: "Escucha y toca la letra", listen: true, ans: l, opts: shuf([l, ...otherLets(l)]), show: letBtn, say: `Toca la letra ${name}.`, tip: `Busca la ${name}: ${l.toUpperCase()} ${l}.`, tipSay: `Busca la letra ${name}.` };
  },
  parejas() {
    const [l, name] = pick(LETS), vow = Math.random() < 0.3 ? pick(VOW) : null, x = vow ?? l;
    const pool = vow ? VOW.filter((v) => v !== x) : otherLets(x, 4);
    return {
      text: "¿Cuál es la misma letra, pero minúscula?", vis: <span className="bigLetter">{x.toUpperCase()}</span>,
      ans: x, opts: shuf([x, ...shuf(pool).slice(0, 2)]), show: (v) => <Lt>{v}</Lt>,
      say: "¿Cuál es la misma letra, pero minúscula?", tip: "Busca la misma letra, pero pequeña.", tipSay: vow ? `Es la vocal ${x.toUpperCase()}.` : `Es la letra ${name}.`,
    };
  },
  inicialC() {
    const w = pick(WORDS.filter((x) => !x.v && !/^(u|i)/.test(x.k))), l = w.k[0];
    return { text: "¿Con qué letra empieza?", vis: <WordCard k={w.k} before="" hide afterText={w.w.slice(1)} />, ans: l, opts: shuf([l, ...otherLets(l)]), show: letBtn, say: `${w.w}. ¿Con qué letra empieza?`, tip: `Escucha el principio: ${w.s[0]}... ${w.w}.`, after: w.w };
  },
  palabra() {
    const ws = shuf(WORDS.filter((x) => x.k !== "uno")).slice(0, 3), w = pick(ws);
    return { text: "Escucha y toca el dibujo", listen: true, ans: w.k, opts: ws.map((x) => x.k), show: (k) => <Pic k={k} />, say: `Toca el dibujo de: ${w.w}.`, tip: `Busca: ${w.w}.`, after: w.w };
  },
  unir() {
    const [k, sy] = pick(UNIR), parts = sy.split("-"), others = shuf(UNIR.filter((u) => u[0] !== k)).slice(0, 2).map((u) => u[0]);
    return {
      text: "Junta las sílabas. ¿Qué palabra es?", vis: <div className="syl">{parts.map((p, i) => <span key={i}>{p}</span>)}</div>,
      ans: k, opts: shuf([k, ...others]), show: (x) => <Pic k={x} />,
      say: `${parts.join(", ")}... ¿Qué palabra es?`, tip: `Dilas juntas, rápido: ${parts.join("")}.`, tipSay: `Dilas juntas: ${parts.join(", ")}.`, after: WORDS.find((x) => x.k === k)?.w ?? k,
    };
  },
  sigue() {
    const i = rnd(0, ABC.length - 4), seq = ABC.slice(i, i + 3), a = ABC[i + 3];
    return {
      text: "¿Qué letra sigue?", vis: <div className="seq">{seq.map((x) => <span key={x}>{x.toUpperCase()}</span>)}<span className="qm">?</span></div>,
      ans: a, opts: shuf([a, ...shuf(ABC.filter((x) => x !== a && !seq.includes(x))).slice(0, 2)]), show: (v) => <Lt>{`${v.toUpperCase()} ${v}`}</Lt>,
      say: "¿Qué letra sigue?", tip: "Di el abecedario en voz alta desde el principio.",
    };
  },
};

/* ---------------- Mercado de Numi ---------------- */
const coinsOf = (total: number, vals: number[]) => {
  const out: number[] = [];
  for (const v of vals) while (total >= v) { out.push(v); total -= v; }
  return out;
};
const DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const COSAS = ["🧸", "🍎", "🎈", "⚽", "📚", "✏️", "🍦", "🪀", "🚗", "🎨"];

const MER: Record<string, () => Question> = {
  caro() {
    const [a, b] = shuf([...COSAS]).slice(0, 2), pa = rnd(2, 30);
    let pb = rnd(2, 30); while (pb === pa) pb = rnd(2, 30);
    const more = Math.random() < 0.5;
    return {
      text: `¿Cuál cuesta ${more ? "más" : "menos"}?`, ans: (pa > pb) === more ? "a" : "b", opts: ["a", "b"],
      show: (v) => <span className="price"><span className="price-e">{v === "a" ? a : b}</span><b>${v === "a" ? pa : pb}</b></span>,
      say: `¿Cuál cuesta ${more ? "más" : "menos"}?`, tip: `Compara los dos precios: ${pa} y ${pb}.`, tipSay: `Compara los dos precios: ${pa} y ${pb}.`,
    };
  },
  monedas() {
    // A veces sin monedas de 10, para que haya que sumar más monedas.
    const total = rnd(3, 30), list = coinsOf(total, Math.random() < 0.5 ? [10, 5, 2, 1] : [5, 2, 1]);
    return {
      text: "¿Cuánto dinero hay?", vis: <div className="money">{list.map((v, i) => <Coin key={i} v={v} />)}</div>,
      ans: String(total), opts: near(total, 1, 40, [-1, 1, -2, 2, 5, -5]), say: "¿Cuánto dinero hay?",
      tip: "Suma las monedas: primero las más grandes.", after: `${total} pesos`, afterSay: `${total} pesos`,
    };
  },
  billetes() {
    const bills = shuf([[20], [50], [20, 20], [50, 20], [20, 20, 20]])[0], coins = coinsOf(rnd(1, 19), [10, 5, 2, 1]);
    const total = bills.reduce((a, b) => a + b, 0) + coins.reduce((a, b) => a + b, 0);
    return {
      text: "¿Cuánto dinero hay?", vis: <div className="money">{bills.map((v, i) => <Bill key={`b${i}`} v={v} />)}{coins.map((v, i) => <Coin key={i} v={v} />)}</div>,
      ans: String(total), opts: near(total, 1, 100, [-1, 1, -5, 5, -10, 10]), say: "¿Cuánto dinero hay?",
      tip: "Primero suma los billetes y luego las monedas.",
    };
  },
  alcanza() {
    const x = rnd(5, 60), y = Math.random() < 0.5 ? rnd(2, x) : rnd(x + 1, x + 30), ok = x >= y;
    return {
      text: `Tienes $${x}. El juguete cuesta $${y}. ¿Te alcanza?`, vis: <div className="price-row"><span className="price"><span className="price-e">👛</span><b>${x}</b></span><span className="price"><span className="price-e">🧸</span><b>${y}</b></span></div>,
      ans: ok ? "si" : "no", opts: ["si", "no"], show: (v) => (v === "si" ? "Sí" : "No"),
      say: `Tienes ${x} pesos. El juguete cuesta ${y} pesos. ¿Te alcanza?`, tip: "Te alcanza si tienes igual o más dinero de lo que cuesta.",
    };
  },
  cambio() {
    const p = pick([10, 20, 50, 100]), c = rnd(Math.max(1, p / 2 - 5), p - 1), r = p - c;
    return {
      text: `Pagas con $${p} algo que cuesta $${c}. ¿Cuánto te dan de cambio?`, eq: `${p} − ${c} = ?`, ans: String(r), opts: near(r, 0, 100, [-1, 1, -2, 2, 10, -10]),
      say: `Pagas con ${p} pesos algo que cuesta ${c}. ¿Cuánto te dan de cambio?`, tip: `El cambio es lo que sobra: ${p} − ${c}.`, tipSay: `El cambio es lo que sobra: ${p} menos ${c}.`,
    };
  },
  medir() {
    const n = rnd(2, 12);
    return {
      text: "¿Cuánto mide el lápiz?", vis: <Ruler n={n} />, ans: String(n), opts: near(n, 1, 14, [-1, 1, 2, -2]),
      say: "¿Cuánto mide el lápiz?", tip: "Mira en qué número de la regla termina la punta. El lápiz empieza en el cero.",
    };
  },
  dias() {
    const i = rnd(0, 6), after = Math.random() < 0.6, a = DIAS[(i + (after ? 1 : 6)) % 7];
    const o = new Set([a]); for (const d of shuf([...DIAS])) if (o.size < 3 && d !== DIAS[i]) o.add(d);
    return {
      text: `¿Qué día va ${after ? "después" : "antes"} del ${DIAS[i]}?`, ans: a, opts: shuf([...o]), show: (v) => <span className="word">{v}</span>,
      say: `¿Qué día va ${after ? "después" : "antes"} del ${DIAS[i]}?`, tip: "Di los días en orden: lunes, martes, miércoles, jueves, viernes, sábado y domingo.",
    };
  },
  meses() {
    const i = rnd(0, 11), a = MESES[(i + 1) % 12];
    const o = new Set([a]); for (const m of shuf([...MESES])) if (o.size < 3 && m !== MESES[i]) o.add(m);
    return {
      text: `¿Qué mes va después de ${MESES[i]}?`, ans: a, opts: shuf([...o]), show: (v) => <span className="word">{v}</span>,
      say: `¿Qué mes va después de ${MESES[i]}?`, tip: "Di los meses en orden, desde enero hasta diciembre.",
    };
  },
};

/* ---------------- Las tablas ---------------- */
const dots = (a: number, b: number) => (
  <div className="dotgrid" style={{ gridTemplateColumns: `repeat(${b},auto)` }}>{Array.from({ length: a * b }, (_, i) => <i key={i} />)}</div>
);

/** Preguntas de una tabla: directas, con el número que falta o contando de n en n. */
function tabla(n: number, mixed = false): () => Question {
  return () => {
    const t = mixed ? rnd(2, 10) : n, b = rnd(1, 10), c = t * b, k = Math.random();
    if (!mixed && t > 1 && k < 0.2) {
      const s = rnd(1, 6), seq = [s, s + 1, s + 2].map((x) => x * t), a = (s + 3) * t;
      return {
        text: `Tabla del ${t}: ¿qué número sigue?`, vis: <div className="seq">{seq.map((v) => <span key={v}>{v}</span>)}<span className="qm">?</span></div>,
        ans: String(a), opts: near(a, 0, 100, [-t, t, 1, -1, 2]), say: `${seq.join(", ")}... ¿qué número sigue?`,
        tip: `En la tabla del ${t} se suma ${t} cada vez.`, tipSay: `En la tabla del ${t}, se suma ${t} cada vez.`,
      };
    }
    if (k < 0.4) {
      return {
        text: "¿Qué número falta?", eq: `${t} × ? = ${c}`, ans: String(b), opts: near(b, 1, 10, [-1, 1, 2, -2]), hid: dots(t, b),
        say: `¿Qué número falta? ${t} por qué número da ${c}?`, tip: `Cuenta de ${t} en ${t} hasta llegar a ${c}.`,
      };
    }
    return {
      text: mixed ? "Todas las tablas" : `Tabla del ${t}`, eq: `${t} × ${b} = ?`, ans: String(c),
      opts: near(c, 0, 100, [-t, t, -1, 1, b, -b]), hid: dots(t, b), say: `¿Cuánto es ${t} por ${b}?`,
      tip: `Cuenta de ${t} en ${t}, ${b} ${b === 1 ? "vez" : "veces"}.`,
    };
  };
}

/** Orden de las tablas: primero las fáciles. */
export const TABLE_ORDER = [1, 2, 5, 10, 3, 4, 6, 7, 8, 9];
const TAB: Record<string, () => Question> = Object.fromEntries([
  ...TABLE_ORDER.map((n) => [`t${n}`, tabla(n)] as const),
  ["tmix", tabla(0, true)] as const,
]);

export type SectionId = "pre" | "pri" | "tab" | "letras" | "mercado";

export const SECTIONS: Record<SectionId, Section> = {
  pre: {
    name: "Preescolar", title: "Bahía de los peques", N: 5, gen: PRE,
    topics: [
      { id: "contar5", name: "Contar", sub: "Del 1 al 5", band: "3 años" },
      { id: "colores", name: "Colores", sub: "Rojo, azul, verde..." },
      { id: "igualColor", name: "Pareja de colores", sub: "Mismo color" },
      { id: "vocales", name: "Las vocales", sub: "A, E, I, O, U" },
      { id: "mas", name: "¿Dónde hay más?", sub: "Más y menos" },
      { id: "tamanos", name: "Grande y pequeño", sub: "Tamaños" },
      { id: "formas", name: "Formas", sub: "Círculo, cuadrado...", band: "4 años" },
      { id: "colorForma", name: "Figuras de colores", sub: "Busca el color" },
      { id: "sombras", name: "Sombras", sub: "¿De quién es?" },
      { id: "inicial", name: "¿Con qué vocal?", sub: "Primera letra" },
      { id: "numero", name: "Los números", sub: "Del 1 al 9" },
      { id: "palmadas", name: "Palmadas", sub: "Contar sílabas" },
      { id: "despues", name: "¿Qué sigue?", sub: "Número siguiente" },
      { id: "patron", name: "Patrones", sub: "¿Qué color sigue?" },
      { id: "mezclas", name: "Mezclar colores", sub: "Pinturas", band: "5 años" },
      { id: "colorYForma", name: "Color y forma", sub: "Las dos a la vez" },
      { id: "lados", name: "¿Cuántos lados?", sub: "Contar lados" },
      { id: "silabas", name: "Sílabas", sub: "ma, pa, sa..." },
      { id: "silaba1", name: "¿Con qué sílaba?", sub: "Primera sílaba" },
      { id: "juntos", name: "Juntar", sub: "Primeras sumas" },
      { id: "antes", name: "¿Qué va antes?", sub: "Número anterior" },
      { id: "contar", name: "Contar más", sub: "Del 1 al 10" },
    ],
  },
  pri: {
    name: "Primaria", title: "Archipiélago de primaria", N: 8, gen: PRI,
    topics: [
      { id: "sumas", name: "Sumas", sub: "Hasta 10", band: "6 y 7 años · 1.º y 2.º" },
      { id: "restas", name: "Restas", sub: "Hasta 10" },
      { id: "comparar", name: "Mayor o menor", sub: "Hasta 20" },
      { id: "pares", name: "Par o impar", sub: "Parejas" },
      { id: "series", name: "Series", sub: "¿Qué sigue?" },
      { id: "decenas", name: "Decenas", sub: "Decenas y unidades" },
      { id: "sumas20", name: "Gran suma", sub: "Hasta 20" },
      { id: "reloj", name: "El reloj", sub: "En punto y media" },
      { id: "grupos", name: "Grupos iguales", sub: "Primeras multiplicaciones" },
      { id: "cien", name: "Hasta 100", sub: "Sumas y restas", band: "8 y 9 años · 3.º y 4.º" },
      { id: "tablas", name: "Tablas", sub: "Multiplicar" },
      { id: "faltante", name: "¿Qué número falta?", sub: "Multiplicar al revés" },
      { id: "multiProblemas", name: "Problemas de multiplicar", sub: "Con palabras" },
      { id: "division", name: "División", sub: "Repartir" },
      { id: "problemas", name: "Problemas", sub: "Suma, resta y más" },
      { id: "redondear", name: "Redondear", sub: "A la decena" },
      { id: "por10", name: "Por 10 y por 100", sub: "Agrega ceros", band: "10 y 11 años · 5.º y 6.º" },
      { id: "multiGrande", name: "Multiplicar grande", sub: "Dos cifras" },
      { id: "romanos", name: "Números romanos", sub: "I, V, X, L" },
      { id: "fracciones", name: "Fracciones", sub: "Partes" },
      { id: "area", name: "Área y perímetro", sub: "Rectángulos" },
    ],
  },
  letras: {
    name: "Letras", title: "Bosque de las letras", N: 5, gen: LET,
    topics: [
      { id: "letra", name: "Las letras", sub: "M, P, S, L...", band: "4 años" },
      { id: "parejas", name: "Mayúscula y minúscula", sub: "A y a" },
      { id: "palabra", name: "Encuentra el dibujo", sub: "Escucha la palabra" },
      { id: "inicialC", name: "¿Con qué letra?", sub: "Primera letra", band: "5 y 6 años" },
      { id: "unir", name: "Une las sílabas", sub: "ca + sa" },
      { id: "sigue", name: "¿Qué letra sigue?", sub: "El abecedario" },
    ],
  },
  mercado: {
    name: "Mercado", title: "Mercado de Numi", N: 8, gen: MER,
    topics: [
      { id: "caro", name: "¿Cuál cuesta más?", sub: "Precios", band: "6 y 7 años · 1.º y 2.º" },
      { id: "monedas", name: "Monedas", sub: "1, 2, 5 y 10 pesos" },
      { id: "dias", name: "Los días", sub: "De la semana" },
      { id: "medir", name: "Medir", sub: "Con la regla" },
      { id: "alcanza", name: "¿Me alcanza?", sub: "Dinero y precios", band: "8 a 11 años · 3.º a 6.º" },
      { id: "billetes", name: "Billetes y monedas", sub: "Hasta 100 pesos" },
      { id: "cambio", name: "El cambio", sub: "Lo que te regresan" },
      { id: "meses", name: "Los meses", sub: "Del año" },
    ],
  },
  tab: {
    name: "Las tablas", title: "Faro de las tablas", N: 10, gen: TAB, free: true,
    topics: [
      ...TABLE_ORDER.map((n, i): Topic => ({
        id: `t${n}`, name: `Tabla del ${n}`, sub: `${n} × 1 … ${n} × 10`,
        band: i === 0 ? "Para empezar · 7 y 8 años" : i === 4 ? "Las de en medio · 8 y 9 años" : i === 7 ? "Las más difíciles · 9 a 11 años" : undefined,
      })),
      { id: "tmix", name: "Todas mezcladas", sub: "Del 2 al 10" },
    ],
  },
};

export const PRAISE = ["¡Muy bien!", "¡Genial!", "¡Lo lograste!", "¡Eso es!", "¡Bravo!"];
