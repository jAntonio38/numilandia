import type { ReactNode } from "react";
import type { SectionId } from "../helpers/questions";

/** Burbujas que suben desde el fondo del mar (posición x, tamaño, retraso en segundos). */
const BUBBLES: [number, number, number][] = [[60, 5, 0], [118, 3.5, 1.6], [250, 4.5, 0.8], [318, 3, 2.4], [372, 5, 3.1], [196, 3, 4]];

function Sea({ children }: { children: ReactNode }) {
  return (
    <>
      <rect width="400" height="190" fill="url(#gsea)" />
      <rect width="400" height="60" fill="url(#gsky)" />
      <g className="a-clouds" fill="#fff" opacity=".8">
        <ellipse cx="70" cy="24" rx="26" ry="8" />
        <ellipse cx="88" cy="18" rx="16" ry="8" />
        <ellipse cx="230" cy="30" rx="20" ry="6" />
      </g>
      <path className="a-wave" d="M-40 60 Q-20 54 0 60 T40 60 T80 60 T120 60 T160 60 T200 60 T240 60 T280 60 T320 60 T360 60 T400 60 T440 60 V68 H-40Z" fill="var(--sea2)" />
      <g fill="none" stroke="#fff" strokeWidth={2} opacity=".55">
        {BUBBLES.map(([x, r, d]) => (
          <circle key={x} className="a-bubble" cx={x} cy="182" r={r} style={{ animationDelay: `${d}s` }} />
        ))}
      </g>
      <ellipse cx="200" cy="165" rx="170" ry="34" fill="var(--sand2)" />
      <ellipse cx="200" cy="160" rx="166" ry="28" fill="var(--sand)" />
      {children}
    </>
  );
}

/** Pantalla de inicio: elegir Preescolar o Primaria. Los dibujos se mueven para llamar la atención. */
export function Home({ onPick }: { onPick: (s: SectionId) => void }) {
  return (
    <section>
      <h2 className="lead">¿Quién va a jugar hoy?</h2>
      <div className="secs">
        <button type="button" className="sec pre" onClick={() => onPick("pre")}>
          <svg viewBox="0 0 400 190" aria-hidden="true">
            <Sea>
              <circle className="a-sun" cx="330" cy="34" r="20" fill="var(--gold)" />
              <g className="a-swim">
                <use href="#fish" x="34" y="66" width="74" height="74" style={{ color: "var(--pink)" }} />
              </g>
              <g className="a-swim a-swim2">
                <use href="#fish" x="292" y="70" width="58" height="58" style={{ color: "var(--gold)" }} />
              </g>
              <g className="a-wiggle"><use href="#sf" x="88" y="134" width="40" height="40" style={{ color: "var(--coral)" }} /></g>
              <g className="a-numi"><use href="#numi" x="140" y="40" width="120" height="120" /></g>
              <circle className="a-hop" cx="284" cy="152" r="15" fill="#2c7be5" />
              <rect className="a-hop a-hop2" x="306" y="138" width="28" height="28" rx="3" fill="#2fa865" />
              <path className="a-hop a-hop3" d="M344 166 L358 138 L372 166Z" fill="#e8412c" />
            </Sea>
          </svg>
          <div>
            <h3>Preescolar</h3>
            <p>Contar, colores, formas, sombras, vocales, sílabas y patrones, por edades. Todo con dibujos y voz, casi sin leer.</p>
            <span className="age">3 a 5 años</span>
          </div>
        </button>
        <button type="button" className="sec pri" onClick={() => onPick("pri")}>
          <svg viewBox="0 0 400 190" aria-hidden="true">
            <Sea>
              <g fontFamily="'Baloo 2',sans-serif" fontWeight={800} fill="#fff" stroke="rgba(0,40,70,.5)" strokeWidth={5} paintOrder="stroke">
                <text className="a-float" x="26" y="112" fontSize="50">7×8</text>
                <text className="a-float a-float2" x="300" y="108" fontSize="50">½</text>
                <text className="a-pop" x="292" y="172" fontSize="34" fill="var(--coral)">= 56</text>
                <text className="a-float a-float3" x="40" y="172" fontSize="34">+ −</text>
              </g>
              <g className="a-numi a-numi2"><use href="#numi" x="140" y="40" width="120" height="120" /></g>
            </Sea>
          </svg>
          <div>
            <h3>Primaria</h3>
            <p>Sumas, restas, el reloj, multiplicar, división, problemas, fracciones y áreas, por grados.</p>
            <span className="age">6 a 11 años</span>
          </div>
        </button>
        <button type="button" className="sec tab" onClick={() => onPick("tab")}>
          <svg viewBox="0 0 400 190" aria-hidden="true">
            <Sea>
              <g className="a-float a-float2">
                <rect x="318" y="40" width="26" height="70" rx="6" fill="#fff" />
                <rect x="318" y="58" width="26" height="12" fill="var(--coral)" />
                <rect x="318" y="84" width="26" height="12" fill="var(--coral)" />
                <path d="M312 40 h38 l-6 -14 h-26z" fill="var(--coral)" />
                <circle className="a-sun" cx="331" cy="22" r="8" fill="var(--gold)" />
              </g>
              <g fontFamily="'Baloo 2',sans-serif" fontWeight={800} fill="#fff" stroke="rgba(0,40,70,.5)" strokeWidth={5} paintOrder="stroke">
                <text className="a-float" x="22" y="96" fontSize="44">2×5</text>
                <text className="a-float a-float3" x="30" y="168" fontSize="40">3×3</text>
                <text className="a-pop" x="272" y="168" fontSize="36" fill="var(--gold)">= 10</text>
              </g>
              <g className="a-numi"><use href="#numi" x="140" y="40" width="120" height="120" /></g>
            </Sea>
          </svg>
          <div>
            <h3>Las tablas</h3>
            <p>Repasa, escucha y practica las tablas del 1 al 10, una por una o todas mezcladas.</p>
            <span className="age">7 a 11 años</span>
          </div>
        </button>
      </div>
    </section>
  );
}
