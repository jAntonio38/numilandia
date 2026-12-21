import type { SectionId } from "../helpers/questions";

/** Pantalla de inicio: elegir Preescolar o Primaria. */
export function Home({ onPick }: { onPick: (s: SectionId) => void }) {
  return (
    <section>
      <h2 className="lead">¿Quién va a jugar hoy?</h2>
      <div className="secs">
        <button type="button" className="sec pre" onClick={() => onPick("pre")}>
          <svg viewBox="0 0 400 190" aria-hidden="true">
            <rect width="400" height="190" fill="url(#gsea)" />
            <rect width="400" height="60" fill="url(#gsky)" />
            <circle cx="330" cy="34" r="20" fill="var(--gold)" />
            <ellipse cx="200" cy="165" rx="170" ry="34" fill="var(--sand2)" />
            <ellipse cx="200" cy="160" rx="166" ry="28" fill="var(--sand)" />
            <use href="#fish" x="34" y="66" width="74" height="74" style={{ color: "var(--pink)" }} />
            <use href="#fish" x="292" y="70" width="58" height="58" style={{ color: "var(--gold)" }} />
            <use href="#sf" x="88" y="134" width="40" height="40" style={{ color: "var(--coral)" }} />
            <use href="#numi" x="140" y="40" width="120" height="120" />
            <circle cx="284" cy="152" r="15" fill="#2c7be5" />
            <rect x="306" y="138" width="28" height="28" rx="3" fill="#2fa865" />
            <path d="M344 166 L358 138 L372 166Z" fill="#e8412c" />
          </svg>
          <div>
            <h3>Preescolar</h3>
            <p>Contar, números, vocales, sílabas, formas y patrones. Todo con dibujos y voz, casi sin leer.</p>
            <span className="age">3 a 5 años</span>
          </div>
        </button>
        <button type="button" className="sec pri" onClick={() => onPick("pri")}>
          <svg viewBox="0 0 400 190" aria-hidden="true">
            <rect width="400" height="190" fill="url(#gsea)" />
            <rect width="400" height="60" fill="url(#gsky)" />
            <ellipse cx="200" cy="165" rx="170" ry="34" fill="var(--sand2)" />
            <ellipse cx="200" cy="160" rx="166" ry="28" fill="var(--sand)" />
            <g fontFamily="'Baloo 2',sans-serif" fontWeight={800} fill="#fff" stroke="rgba(0,40,70,.5)" strokeWidth={5} paintOrder="stroke">
              <text x="26" y="112" fontSize="50">7×8</text>
              <text x="300" y="108" fontSize="50">½</text>
              <text x="292" y="172" fontSize="34" fill="var(--coral)">= 56</text>
              <text x="40" y="172" fontSize="34">+ −</text>
            </g>
            <use href="#numi" x="140" y="40" width="120" height="120" />
          </svg>
          <div>
            <h3>Primaria</h3>
            <p>Sumas, restas, series, tablas de multiplicar, división y fracciones.</p>
            <span className="age">6 a 11 años</span>
          </div>
        </button>
      </div>
    </section>
  );
}
