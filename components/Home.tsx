import type { ReactNode } from "react";
import { SECTIONS, type SectionId } from "../helpers/questions";
import { Guide } from "../helpers/guides";
import { GUIDE_NAME, type GuideId, type Profile } from "../helpers/profiles";
import { numiLevel } from "../helpers/rewards";
import { NumiGrow } from "./NumiGrow";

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
interface Props {
  profile: Profile;
  guide: GuideId;
  stars: number;
  stickers: number;
  onPick: (s: SectionId) => void;
  onAlbum: () => void;
  onNumi: () => void;
}

/** Pantalla de inicio: saludo de la guía, Numi que crece, el álbum y los apartados (primero los de su edad). */
export function Home({ profile, guide, stars, stickers, onPick, onAlbum, onNumi }: Props) {
  const lv = numiLevel(stars);
  const small = profile.age <= 5;
  const cards: Record<string, ReactNode> = {
    pre: (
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
    ),
    pri: (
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
    ),
    tab: (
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
    ),
    letras: (
      <button type="button" className="sec letras" onClick={() => onPick("letras")}>
        <svg viewBox="0 0 400 190" aria-hidden="true">
          <Sea>
            <g fontFamily="'Baloo 2',sans-serif" fontWeight={800} stroke="rgba(0,40,70,.5)" strokeWidth={5} paintOrder="stroke">
              <text className="a-float" x="30" y="110" fontSize="58" fill="#ff7aa8">A</text>
              <text className="a-float a-float2" x="300" y="100" fontSize="52" fill="#ffc21a">m</text>
              <text className="a-pop" x="292" y="170" fontSize="34" fill="#fff">ma</text>
              <text className="a-float a-float3" x="46" y="172" fontSize="38" fill="#2fa865">S</text>
            </g>
            <g className="a-numi"><use href="#numi" x="140" y="40" width="120" height="120" /></g>
          </Sea>
        </svg>
        <div>
          <h3>Bosque de las letras</h3>
          <p>Letras, sus sonidos, mayúsculas y minúsculas, y primeras palabras.</p>
          <span className="age">4 a 6 años</span>
        </div>
      </button>
    ),
    mercado: (
      <button type="button" className="sec mercado" onClick={() => onPick("mercado")}>
        <svg viewBox="0 0 400 190" aria-hidden="true">
          <Sea>
            <g className="a-float"><circle cx="64" cy="92" r="26" fill="#ffc21a" stroke="#e59a00" strokeWidth="5" /><text x="64" y="102" textAnchor="middle" fontSize="28" fontWeight={800} fill="#8a5a00" fontFamily="'Baloo 2',sans-serif">$5</text></g>
            <g className="a-float a-float2"><circle cx="330" cy="86" r="22" fill="#cfd8dc" stroke="#90a4ae" strokeWidth="5" /><text x="330" y="95" textAnchor="middle" fontSize="24" fontWeight={800} fill="#455a64" fontFamily="'Baloo 2',sans-serif">$1</text></g>
            <g className="a-pop"><rect x="290" y="132" width="70" height="40" rx="8" fill="#2fa865" stroke="#1f7f4a" strokeWidth="4" /><text x="325" y="160" textAnchor="middle" fontSize="22" fontWeight={800} fill="#fff" fontFamily="'Baloo 2',sans-serif">$20</text></g>
            <g className="a-numi a-numi2"><use href="#numi" x="140" y="40" width="120" height="120" /></g>
          </Sea>
        </svg>
        <div>
          <h3>Mercado de Numi</h3>
          <p>Monedas y billetes, ¿me alcanza?, el cambio, medir y el calendario.</p>
          <span className="age">6 a 11 años</span>
        </div>
      </button>
    ),
  };
  // Primero los apartados de su edad.
  const mine: SectionId[] = small ? ["pre", "letras", "pri", "tab", "mercado"] : ["pri", "tab", "mercado", "pre", "letras"];
  const order = mine.filter((id) => id in SECTIONS);
  const forMe = new Set<string>(small ? ["pre", "letras"] : ["pri", "tab", "mercado"]);
  return (
    <section>
      <div className="hi">
        <Guide who={guide} mood="talk" className="hi-guide" />
        <div className="hi-text">
          <h2>¡Hola, {profile.name}!</h2>
          <p>{GUIDE_NAME[guide]} te acompaña hoy. ¿A qué isla vamos?</p>
        </div>
      </div>
      <div className="perks">
        <button type="button" className="perk numi-card" onClick={onNumi} aria-label={`Mi Numi: ${lv.name}. Ver cómo crece`}>
          <NumiGrow stars={stars} className="perk-numi" />
          <div>
            <b>{lv.name}</b>
            <div className="lvbar"><i style={{ width: `${Math.round(lv.pct * 100)}%` }} /></div>
            <small>{lv.next ? `${lv.next - stars} estrellas para que crezca` : "¡Llegó al nivel más alto!"}</small>
          </div>
        </button>
        <button type="button" className="perk album-btn" onClick={onAlbum}>
          <span className="perk-e" aria-hidden="true">📒</span>
          <div><b>Mi álbum</b><small>{stickers} {stickers === 1 ? "estampa" : "estampas"}</small></div>
        </button>
      </div>
      <div className="secs">
        {order.map((id) => (
          <div key={id} className="sec-wrap">
            {forMe.has(id) && <span className="for-me">Para ti</span>}
            {cards[id]}
          </div>
        ))}
      </div>
    </section>
  );
}
