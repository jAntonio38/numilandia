import { Numi, Star } from "../helpers/drawings";

interface Props {
  stars: number;
  title: string;
  text: string;
  hasNext: boolean;
  onAgain: () => void;
  onMap: () => void;
  onNext: () => void;
}

/** Fin de la partida: estrellas ganadas y qué hacer después. */
export function End(p: Props) {
  return (
    <section className="end" aria-live="polite">
      <Numi className="jump big" />
      <h2>{p.title}</h2>
      <div className="stars">
        {[0, 1, 2].map((k) => <Star key={k} on={k < p.stars} />)}
      </div>
      <p>{p.text}</p>
      <div className="acts">
        <button type="button" onClick={p.onAgain}>Otra vez</button>
        <button type="button" onClick={p.onMap}>Al mapa</button>
        {p.hasNext && <button type="button" className="main" onClick={p.onNext}>Siguiente isla</button>}
      </div>
    </section>
  );
}
