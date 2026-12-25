// Dibujos del juego: Numi, estrellas de mar, peces, formas y las palabras ilustradas.
// Son SVG escritos a mano dentro del propio código (sin imágenes externas), así la app
// funciona sin internet. Las cadenas son fijas: nunca llevan texto que venga de fuera.
import type { CSSProperties, ReactNode } from "react";

/** Símbolos y degradados que el resto de dibujos reutiliza con <use href="#...">. */
const SYMBOLS = `
<defs>
 <radialGradient id="gb" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#ffb066"/><stop offset="1" stop-color="#f06a24"/></radialGradient>
 <linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient>
 <linearGradient id="gsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sea2)"/><stop offset="1" style="stop-color:var(--sea)"/></linearGradient>
</defs>
<symbol id="numi" viewBox="0 0 100 100">
 <ellipse cx="50" cy="95" rx="30" ry="5" fill="#000" opacity=".18"/>
 <path d="M30 26 L24 6 L42 20Z M70 26 L76 6 L58 20Z" fill="#f06a24"/>
 <ellipse cx="34" cy="90" rx="10" ry="6" fill="#d9561a"/><ellipse cx="66" cy="90" rx="10" ry="6" fill="#d9561a"/>
 <circle cx="50" cy="54" r="38" fill="url(#gb)"/>
 <ellipse cx="50" cy="66" rx="22" ry="18" fill="#ffd2a6" opacity=".7"/>
 <g class="numi-eyes">
 <ellipse cx="37" cy="46" rx="10" ry="12" fill="#fff"/><ellipse cx="63" cy="46" rx="10" ry="12" fill="#fff"/>
 <circle cx="39" cy="48" r="5.5" fill="#10253a"/><circle cx="61" cy="48" r="5.5" fill="#10253a"/>
 <circle cx="41" cy="45.5" r="2" fill="#fff"/><circle cx="63" cy="45.5" r="2" fill="#fff"/>
 </g>
 <circle cx="26" cy="62" r="5" fill="#ff5d7a" opacity=".55"/><circle cx="74" cy="62" r="5" fill="#ff5d7a" opacity=".55"/>
 <path d="M40 64 Q50 75 60 64" fill="none" stroke="#10253a" stroke-width="4" stroke-linecap="round"/>
</symbol>
<symbol id="sf" viewBox="-50 -50 100 100">
 <polygon points="0,-42 11,-13 41,-12 17,7 26,36 0,19 -26,36 -17,7 -41,-12 -11,-13" fill="currentColor" stroke="currentColor" stroke-width="10" stroke-linejoin="round"/>
 <circle r="4" fill="#fff" opacity=".55"/><circle cx="0" cy="-20" r="3" fill="#fff" opacity=".45"/><circle cx="17" cy="-5" r="3" fill="#fff" opacity=".45"/><circle cx="-17" cy="-5" r="3" fill="#fff" opacity=".45"/><circle cx="11" cy="15" r="3" fill="#fff" opacity=".45"/><circle cx="-11" cy="15" r="3" fill="#fff" opacity=".45"/>
</symbol>
<symbol id="fish" viewBox="0 0 100 100">
 <path d="M70 50 L96 28 Q90 50 96 72Z" fill="currentColor"/>
 <ellipse cx="42" cy="50" rx="34" ry="24" fill="currentColor"/>
 <path d="M30 28 Q44 14 58 28Z" fill="currentColor"/>
 <path d="M46 34 Q54 50 46 66" stroke="#fff" stroke-width="4" fill="none" opacity=".5" stroke-linecap="round"/>
 <circle cx="24" cy="44" r="7" fill="#fff"/><circle cx="22" cy="45" r="3.5" fill="#10253a"/>
 <path d="M10 56 Q14 60 18 57" stroke="#10253a" stroke-width="3" fill="none" stroke-linecap="round"/>
</symbol>
<symbol id="st" viewBox="-50 -50 100 100">
 <polygon points="0,-46 13,-15 46,-14 20,8 29,42 0,23 -29,42 -20,8 -46,-14 -13,-15" stroke-width="6" stroke-linejoin="round"/>
</symbol>`;

export function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: SYMBOLS }} />
  );
}

export function Ico({ id, className, style }: { id: string; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden="true">
      <use href={`#${id}`} />
    </svg>
  );
}

export const Numi = ({ className }: { className?: string }) => <Ico id="numi" className={className} />;

export function Star({ on, size }: { on: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <use href="#st" fill={on ? "var(--gold)" : "var(--line)"} stroke={on ? "#e59a00" : "var(--line)"} />
    </svg>
  );
}

/** Marco de diez: cuadrícula de 5 columnas, con estrellas (o peces) en las primeras n casillas. */
export function Frame(p: { n: number; cls: string; gone?: number; sym?: string; cells?: number; big?: boolean }) {
  const gone = p.gone ?? 0;
  const cells = p.cells ?? Math.max(10, Math.ceil(p.n / 10) * 10);
  return (
    <div className={`frame ${p.cls} ${p.big ? "big" : ""}`}>
      {Array.from({ length: cells }, (_, i) => (
        <span key={i} className={i >= p.n - gone && i < p.n ? "gone" : ""}>
          {i < p.n && <Ico id={p.sym ?? "sf"} />}
        </span>
      ))}
    </div>
  );
}

export function Grp({ n, cls, gone }: { n: number; cls: string; gone?: number }) {
  return (
    <div className="grp">
      <Frame n={n} cls={cls} gone={gone} />
      <b>{n}</b>
    </div>
  );
}

export const Op = ({ children }: { children: ReactNode }) => <span className="op">{children}</span>;

export const Pips = ({ n }: { n: number }) => (
  <span className="pips">
    {Array.from({ length: n }, (_, i) => (
      <i key={i} />
    ))}
  </span>
);

export const Lt = ({ children }: { children: ReactNode }) => <span className="lt">{children}</span>;

/* ---- formas ---- */
export const SH: Record<string, [string, string]> = {
  circulo: ["el círculo", '<circle cx="50" cy="50" r="40"/>'],
  cuadrado: ["el cuadrado", '<rect x="12" y="12" width="76" height="76" rx="4"/>'],
  triangulo: ["el triángulo", '<path d="M50 8 L94 88 H6Z" stroke-linejoin="round"/>'],
  estrella: ["la estrella", '<polygon points="50,4 62,36 96,36 69,57 79,92 50,72 21,92 31,57 4,36 38,36"/>'],
  corazon: ["el corazón", '<path d="M50 90 C10 62 4 40 14 24 C26 6 46 12 50 28 C54 12 74 6 86 24 C96 40 90 62 50 90Z"/>'],
  rectangulo: ["el rectángulo", '<rect x="4" y="26" width="92" height="48" rx="4"/>'],
  ovalo: ["el óvalo", '<ellipse cx="50" cy="50" rx="44" ry="30"/>'],
  rombo: ["el rombo", '<path d="M50 4 L92 50 L50 96 L8 50Z" stroke-linejoin="round"/>'],
  pentagono: ["el pentágono", '<path d="M50 6 L94 38 L77 90 H23 L6 38Z" stroke-linejoin="round"/>'],
  hexagono: ["el hexágono", '<path d="M28 10 H72 L94 50 L72 90 H28 L6 50Z" stroke-linejoin="round"/>'],
};

/** Formas para los más pequeños (sin pentágono ni hexágono). */
export const FORMAS = ["circulo", "cuadrado", "triangulo", "estrella", "corazon", "rectangulo", "ovalo", "rombo"];
/** Lados de cada forma con lados rectos. */
export const LADOS: Record<string, number> = { triangulo: 3, cuadrado: 4, rectangulo: 4, rombo: 4, pentagono: 5, hexagono: 6 };
/** Formas que se nombran en femenino ("la estrella roja"). */
export const FEM = new Set(["estrella"]);

export function Shape({ k, c }: { k: string; c: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <g fill={c} stroke="rgba(0,0,0,.18)" strokeWidth={4} dangerouslySetInnerHTML={{ __html: SH[k][1] }} />
    </svg>
  );
}

export const COL: Record<string, string> = {
  rojo: "#e8412c", azul: "#2c7be5", amarillo: "#ffc21a", verde: "#2fa865", rosa: "#ff7aa8",
  naranja: "#ff8a3d", morado: "#8b5cf6", "café": "#8b5a2b",
};
/** El color concuerda con la forma: rojo/roja, amarillo/amarilla, morado/morada. */
export const colorDe = (c: string, fem: boolean) => (fem && /o$/.test(c) ? c.replace(/o$/, "a") : c);

export function Ball({ c }: { c: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="40" fill={COL[c]} stroke="rgba(0,0,0,.15)" strokeWidth={5} />
    </svg>
  );
}

export function Fish({ s, c }: { s: number; c: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" style={{ color: c }}>
      <use href="#fish" x={50 - 50 * s} y={50 - 50 * s} width={100 * s} height={100 * s} />
    </svg>
  );
}

/* ---- palabras ilustradas ---- */
const rays = [0, 45, 90, 135, 180, 225, 270, 315]
  .map((a) => {
    const r = (a * Math.PI) / 180, c = Math.cos(r), n = Math.sin(r);
    return `<path d="M${50 + c * 32} ${50 + n * 32} L${50 + c * 44} ${50 + n * 44}"/>`;
  })
  .join("");
const grapes = [[28, 32], [50, 32], [72, 32], [39, 51], [61, 51], [50, 70], [28, 51]]
  .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#7b3fa0"/><circle cx="${x - 4}" cy="${y - 4}" r="3" fill="#fff" opacity=".45"/>`)
  .join("");

const PIC: Record<string, string> = {
  sol: `<g stroke="#ffb000" stroke-width="7" stroke-linecap="round">${rays}</g><circle cx="50" cy="50" r="24" fill="#ffc21a"/>`,
  pez: `<use href="#fish" width="100" height="100" style="color:#ff8a3d"/>`,
  oso: `<circle cx="26" cy="28" r="13" fill="#8a5a33"/><circle cx="74" cy="28" r="13" fill="#8a5a33"/><circle cx="26" cy="28" r="6" fill="#d9a877"/><circle cx="74" cy="28" r="6" fill="#d9a877"/><circle cx="50" cy="56" r="34" fill="#9b6a3e"/><ellipse cx="50" cy="68" rx="16" ry="12" fill="#e0b48a"/><ellipse cx="50" cy="62" rx="6" ry="4.5" fill="#2a1a10"/><circle cx="38" cy="48" r="4" fill="#2a1a10"/><circle cx="62" cy="48" r="4" fill="#2a1a10"/><path d="M44 72 Q50 77 56 72" stroke="#2a1a10" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  uva: `<path d="M50 20 V8" stroke="#6b4a2a" stroke-width="4" stroke-linecap="round"/><path d="M52 14 Q64 2 76 10 Q64 22 52 14Z" fill="#2fa865"/>${grapes}`,
  abeja: `<ellipse cx="44" cy="30" rx="13" ry="18" fill="#dff3ff" stroke="#8fb9cf" stroke-width="2" transform="rotate(-25 44 30)"/><ellipse cx="64" cy="30" rx="13" ry="18" fill="#dff3ff" stroke="#8fb9cf" stroke-width="2" transform="rotate(25 64 30)"/><ellipse cx="56" cy="60" rx="32" ry="22" fill="#ffc21a"/><path d="M50 40 Q55 60 50 80 M66 41 Q71 60 66 79" stroke="#10253a" stroke-width="8" fill="none"/><path d="M88 60 L97 60" stroke="#10253a" stroke-width="4" stroke-linecap="round"/><circle cx="22" cy="58" r="15" fill="#10253a"/><circle cx="17" cy="54" r="4" fill="#fff"/>`,
  elefante: `<ellipse cx="22" cy="46" rx="18" ry="22" fill="#b7c3cf"/><ellipse cx="78" cy="46" rx="18" ry="22" fill="#b7c3cf"/><ellipse cx="22" cy="46" rx="9" ry="13" fill="#f3b6c6"/><ellipse cx="78" cy="46" rx="9" ry="13" fill="#f3b6c6"/><circle cx="50" cy="46" r="27" fill="#93a3b3"/><path d="M50 58 Q48 80 60 92" stroke="#93a3b3" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="40" cy="42" r="4" fill="#10253a"/><circle cx="60" cy="42" r="4" fill="#10253a"/>`,
  iglu: `<path d="M10 82 A40 40 0 0 1 90 82Z" fill="#f4fbff" stroke="#7fb3d5" stroke-width="3"/><path d="M13 68 H87 M22 54 H78 M34 42 H66 M50 42 V54 M36 54 V68 M64 54 V68 M26 68 V82 M74 68 V82" stroke="#7fb3d5" stroke-width="2.5"/><path d="M38 82 V72 A12 12 0 0 1 62 72 V82Z" fill="#2c4a66"/><rect x="4" y="82" width="92" height="6" rx="3" fill="#cfe8f7"/>`,
  isla: `<ellipse cx="50" cy="82" rx="46" ry="12" fill="#5cc4f2"/><ellipse cx="50" cy="78" rx="32" ry="9" fill="#ffdb8f"/><path d="M54 78 Q58 52 46 30" stroke="#9a5b2e" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M46 30 Q30 20 18 34 Q32 28 46 30 Q60 14 80 24 Q62 24 46 30 Q50 10 34 6 Q46 18 46 30 Q66 34 72 52 Q56 38 46 30Z" fill="#2fa865"/>`,
  estrella: `<polygon points="50,4 62,36 96,36 69,57 79,92 50,72 21,92 31,57 4,36 38,36" fill="#ffc21a" stroke="#e59a00" stroke-width="4" stroke-linejoin="round"/>`,
  ola: `<path d="M4 72 Q18 30 50 32 Q76 34 72 56 Q62 44 50 52 Q64 62 96 60 V92 H4Z" fill="#2c7be5"/><path d="M10 70 Q24 40 50 38" stroke="#fff" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"/>`,
  arbol: `<rect x="44" y="56" width="12" height="36" rx="3" fill="#9a5b2e"/><circle cx="32" cy="50" r="17" fill="#2fa865"/><circle cx="68" cy="50" r="17" fill="#2fa865"/><circle cx="50" cy="36" r="26" fill="#2fa865"/><circle cx="60" cy="28" r="9" fill="#4cc07f"/>`,
  uno: `<circle cx="50" cy="50" r="42" fill="#ff8a3d"/><text x="50" y="74" text-anchor="middle" font-size="66" font-family="'Baloo 2',sans-serif" font-weight="800" fill="#fff">1</text>`,
  luna: `<path d="M60 8 A42 42 0 1 0 92 66 A34 34 0 1 1 60 8Z" fill="#ffd35a"/>`,
  casa: `<rect x="20" y="44" width="60" height="46" fill="#ff8a3d"/><path d="M10 48 L50 12 L90 48Z" fill="#e8412c"/><rect x="42" y="62" width="16" height="28" fill="#7a3d1a"/><rect x="26" y="54" width="12" height="12" fill="#bfe9ff"/><rect x="62" y="54" width="12" height="12" fill="#bfe9ff"/>`,
  mesa: `<rect x="8" y="40" width="84" height="10" rx="3" fill="#b06a35"/><rect x="16" y="50" width="8" height="40" fill="#8a4f24"/><rect x="76" y="50" width="8" height="40" fill="#8a4f24"/><rect x="42" y="22" width="16" height="18" rx="4" fill="#2c7be5"/>`,
  pelota: `<circle cx="50" cy="50" r="40" fill="#fff"/><path d="M50 10 A40 40 0 0 1 90 50 H50Z" fill="#e8412c"/><path d="M50 90 A40 40 0 0 1 10 50 H50Z" fill="#2c7be5"/><circle cx="50" cy="50" r="40" fill="none" stroke="#10253a" stroke-width="3"/>`,
  mariposa: `<ellipse cx="30" cy="36" rx="20" ry="18" fill="#ff7aa8"/><ellipse cx="70" cy="36" rx="20" ry="18" fill="#ff7aa8"/><circle cx="32" cy="66" r="14" fill="#ffc21a"/><circle cx="68" cy="66" r="14" fill="#ffc21a"/><rect x="46" y="22" width="8" height="58" rx="4" fill="#10253a"/><path d="M48 24 Q40 10 34 8 M52 24 Q60 10 66 8" stroke="#10253a" stroke-width="3" fill="none" stroke-linecap="round"/>`,
};

export function Pic({ k }: { k: string }) {
  return <svg viewBox="0 0 100 100" className="pic" aria-hidden="true" dangerouslySetInnerHTML={{ __html: PIC[k] }} />;
}

/** Dibujo de la palabra con el texto debajo; `hide` marca con "?" la parte que el niño debe adivinar. */
export function WordCard({ k, before, hide, afterText }: { k: string; before: string; hide?: boolean; afterText?: string }) {
  return (
    <div className="wpic">
      <Pic k={k} />
      <span className="word">
        {before}
        {hide && <u>?</u>}
        {afterText}
      </span>
    </div>
  );
}

/* ---- reloj, bloques, parejas y rectángulos (Primaria) ---- */
/** Reloj de agujas: la corta marca la hora y la larga, en punto (12) o y media (6). */
export function Clock({ h, m }: { h: number; m: 0 | 30 }) {
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
  const hand = (a: number, len: number) => {
    const r = ((a - 90) * Math.PI) / 180;
    return { x2: 50 + Math.cos(r) * len, y2: 50 + Math.sin(r) * len };
  };
  return (
    <svg viewBox="0 0 100 100" className="clock" role="img" aria-label="Reloj">
      <circle cx="50" cy="50" r="46" fill="#fff" stroke="var(--coral)" strokeWidth={5} />
      {Array.from({ length: 12 }, (_, i) => {
        const r = ((i * 30 - 90) * Math.PI) / 180;
        return (
          <text key={i} x={50 + Math.cos(r) * 35} y={50 + Math.sin(r) * 35 + 4.5} textAnchor="middle" fontSize="12" fontWeight={800} fill="#0f2a40" fontFamily="'Baloo 2',sans-serif">
            {i === 0 ? 12 : i}
          </text>
        );
      })}
      <line x1="50" y1="50" {...hand(ma, 34)} stroke="#2c7be5" strokeWidth={3.5} strokeLinecap="round" />
      <line x1="50" y1="50" {...hand(ha, 22)} stroke="#0f2a40" strokeWidth={6} strokeLinecap="round" />
      <circle cx="50" cy="50" r="4" fill="var(--coral)" />
    </svg>
  );
}

/** Bloques de base 10: barras de diez y cubitos sueltos. */
export function Blocks({ t, u }: { t: number; u: number }) {
  return (
    <div className="blocks" aria-hidden="true">
      {Array.from({ length: t }, (_, i) => <span key={`t${i}`} className="ten">{Array.from({ length: 10 }, (_, k) => <i key={k} />)}</span>)}
      <span className="ones">{Array.from({ length: u }, (_, k) => <i key={k} />)}</span>
    </div>
  );
}

/** Puntos en parejas (dos filas): si sobra uno, el número es impar. */
export function Pairs({ n }: { n: number }) {
  return (
    <div className="pairs" style={{ gridTemplateColumns: `repeat(${Math.ceil(n / 2)}, auto)` }} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => <i key={i} style={{ gridRow: (i % 2) + 1 }} />)}
    </div>
  );
}

/** Rectángulo con sus medidas; con `grid`, dibuja los cuadritos de dentro. */
export function Rect({ w, h, grid }: { w: number; h: number; grid?: boolean }) {
  const S = 22, W = w * S, H = h * S;
  return (
    <svg viewBox={`-34 -8 ${W + 44} ${H + 42}`} className="rect" style={{ width: Math.min((W + 44) * 1.25, 320) }} role="img" aria-label={`Rectángulo de ${w} por ${h}`}>
      <rect width={W} height={H} fill="#bfe9ff" stroke="#2c7be5" strokeWidth={3} />
      {grid && (
        <g stroke="#2c7be5" strokeWidth={1} opacity=".55">
          {Array.from({ length: w - 1 }, (_, i) => <line key={`v${i}`} x1={(i + 1) * S} y1={0} x2={(i + 1) * S} y2={H} />)}
          {Array.from({ length: h - 1 }, (_, i) => <line key={`h${i}`} x1={0} y1={(i + 1) * S} x2={W} y2={(i + 1) * S} />)}
        </g>
      )}
      <g fontFamily="'Baloo 2',sans-serif" fontWeight={800} fontSize="22" fill="var(--ink)">
        <text x={W / 2} y={H + 26} textAnchor="middle">{w}</text>
        <text x={-9} y={H / 2 + 8} textAnchor="end">{h}</text>
      </g>
    </svg>
  );
}

/* ---------- Mercado de Numi ---------- */
const COIN: Record<number, [string, string, string]> = {
  1: ["#d7dde0", "#90a4ae", "#455a64"], 2: ["#d7dde0", "#90a4ae", "#455a64"],
  5: ["#ffd25e", "#e59a00", "#7a5200"], 10: ["#ffd25e", "#b0bec5", "#5d4300"],
};
/** Moneda de 1, 2, 5 o 10 pesos. */
export function Coin({ v }: { v: number }) {
  const [f, s, t] = COIN[v] ?? COIN[1];
  const r = v >= 5 ? 44 : 38;
  return (
    <svg viewBox="0 0 100 100" className="coin" aria-label={`moneda de ${v} pesos`}>
      <circle cx="50" cy="50" r={r} fill={f} stroke={s} strokeWidth="8" />
      <circle cx="50" cy="50" r={r - 10} fill="none" stroke={s} strokeWidth="2" strokeDasharray="3 4" />
      <text x="50" y="62" textAnchor="middle" fontSize="34" fontWeight="800" fill={t} fontFamily="'Baloo 2',sans-serif">${v}</text>
    </svg>
  );
}
const BILL: Record<number, string> = { 20: "#4aa3df", 50: "#e77fb0", 100: "#e8412c" };
/** Billete de 20, 50 o 100 pesos. */
export function Bill({ v }: { v: number }) {
  return (
    <svg viewBox="0 0 160 84" className="bill" aria-label={`billete de ${v} pesos`}>
      <rect x="3" y="3" width="154" height="78" rx="10" fill={BILL[v] ?? "#2fa865"} stroke="rgba(0,0,0,.25)" strokeWidth="4" />
      <circle cx="44" cy="42" r="22" fill="rgba(255,255,255,.35)" />
      <text x="108" y="56" textAnchor="middle" fontSize="38" fontWeight="800" fill="#fff" fontFamily="'Baloo 2',sans-serif">${v}</text>
    </svg>
  );
}
/** Regla de cuadritos con un lápiz de n cuadritos encima. */
export function Ruler({ n }: { n: number }) {
  const W = 14, w = W * 26;
  return (
    <svg viewBox={`0 0 ${w + 20} 90`} className="ruler" aria-hidden="true">
      <rect x="10" y="10" width={n * 26 - 16} height="24" rx="5" fill="#ffc21a" stroke="#e59a00" strokeWidth="3" />
      <path d={`M${10 + n * 26 - 16} 10 l16 12 -16 12z`} fill="#f7c9a3" stroke="#e59a00" strokeWidth="3" strokeLinejoin="round" />
      <rect x="2" y="10" width="10" height="24" rx="3" fill="#ff7aa8" />
      <rect x="10" y="44" width={w} height="40" rx="6" fill="#fff8e7" stroke="#d9c38f" strokeWidth="3" />
      {Array.from({ length: W + 1 }, (_, i) => (
        <g key={i}>
          <line x1={10 + i * 26} x2={10 + i * 26} y1="44" y2={i % 5 === 0 ? 66 : 58} stroke="#8a6d2c" strokeWidth="2.5" />
          <text x={10 + i * 26} y="80" textAnchor="middle" fontSize="12" fill="#8a6d2c" fontWeight="700">{i}</text>
        </g>
      ))}
    </svg>
  );
}
