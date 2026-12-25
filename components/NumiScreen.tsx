import { LEVELS, numiLevel } from "../helpers/rewards";
import { NumiGrow } from "./NumiGrow";

const GIFT: Record<string, string> = { "": "Recién nacido", gorra: "🧢 Gorra", lentes: "👓 Lentes", capa: "🦸 Capa", corona: "👑 Corona", estrellas: "✨ Estrellas" };

/** Mi Numi: cómo ha crecido con tus estrellas y lo que gana en cada nivel. */
export function NumiScreen({ stars, onBack }: { stars: number; onBack: () => void }) {
  const lv = numiLevel(stars);
  const next = LEVELS[lv.n + 1];
  return (
    <section className="numis">
      <div className="mhead">
        <h2>Mi Numi</h2>
        <button type="button" onClick={onBack}>← Inicio</button>
      </div>
      <div className="numis-hero">
        <div className="numis-glow" aria-hidden="true" />
        <NumiGrow stars={stars} className="numis-big" />
        <h3>{lv.name}</h3>
        <p className="numis-stars">★ {stars} {stars === 1 ? "estrella" : "estrellas"}</p>
        {next ? (
          <>
            <div className="numis-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(lv.pct * 100)}>
              <i style={{ width: `${Math.max(4, Math.round(lv.pct * 100))}%` }} />
            </div>
            <p className="numis-next">Faltan <b>{next.at - stars}</b> {next.at - stars === 1 ? "estrella" : "estrellas"} para que sea <b>{next.name}</b>.</p>
          </>
        ) : (
          <p className="numis-next">¡Llegó al nivel más alto! 🏆</p>
        )}
      </div>
      <p className="album-tip">Gana estrellas en las islas para que Numi crezca y consiga cosas nuevas.</p>
      <div className="numis-levels">
        {LEVELS.map((l, i) => {
          const got = i <= lv.n, isNext = i === lv.n + 1;
          return (
            <div key={l.name} className={`nlv ${got ? "got" : ""} ${isNext ? "next" : ""} ${i === lv.n ? "now" : ""}`}>
              <span className="nlv-numi">{got || isNext ? <NumiGrow stars={l.at} /> : <span className="nlv-q">?</span>}</span>
              <div className="nlv-text">
                <b>{got || isNext ? l.name : "¿?"}</b>
                <small>{got || isNext ? GIFT[l.gift] : "Sorpresa"}</small>
                <small className="nlv-at">{l.at ? `Desde ${l.at} ★` : "Al empezar"}</small>
              </div>
              <span className="nlv-mark" aria-hidden="true">{i === lv.n ? "Ahora" : got ? "✓" : isNext ? "Siguiente" : "🔒"}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
