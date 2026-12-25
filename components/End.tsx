import { Star } from "../helpers/drawings";
import { Guide } from "../helpers/guides";
import type { GuideId } from "../helpers/profiles";

interface Props {
  stars: number;
  title: string;
  text: string;
  guide: GuideId;
  /** Estampa nueva para el álbum (con 3 estrellas por primera vez). */
  sticker?: string;
  /** Numi subió de nivel. */
  level?: string;
  hasNext: boolean;
  onAgain: () => void;
  onMap: () => void;
  onNext: () => void;
}

const CONFETTI = ["#ff5d3d", "#ffc21a", "#2fa865", "#2c7be5", "#ff7aa8", "#8b5cf6"];

/** Fin de la partida: estrellas, premios y qué hacer después. La guía celebra. */
export function End(p: Props) {
  return (
    <section className="end" aria-live="polite">
      {p.stars === 3 && (
        <div className="confetti" aria-hidden="true">
          {Array.from({ length: 28 }, (_, i) => (
            <i key={i} style={{ left: `${(i * 37) % 100}%`, background: CONFETTI[i % CONFETTI.length], animationDelay: `${(i % 7) * 0.12}s`, ["--r" as string]: `${(i * 53) % 360}deg` }} />
          ))}
        </div>
      )}
      <Guide who={p.guide} mood="cheer" className="end-guide" />
      <h2>{p.title}</h2>
      <div className="stars">
        {[0, 1, 2].map((k) => <span key={k} className="star-pop" style={{ animationDelay: `${0.2 + k * 0.25}s` }}><Star on={k < p.stars} /></span>)}
      </div>
      <p>{p.text}</p>
      {p.sticker && (
        <div className="prize"><span className="prize-e">{p.sticker}</span><div><b>¡Estampa nueva!</b><span>Ya está en tu álbum.</span></div></div>
      )}
      {p.level && (
        <div className="prize lvl"><span className="prize-e">🎉</span><div><b>¡Numi creció!</b><span>Ahora es {p.level}.</span></div></div>
      )}
      <div className="acts">
        <button type="button" onClick={p.onAgain}>Otra vez</button>
        <button type="button" onClick={p.onMap}>Al mapa</button>
        {p.hasNext && <button type="button" className="main" onClick={p.onNext}>Siguiente isla</button>}
      </div>
    </section>
  );
}
