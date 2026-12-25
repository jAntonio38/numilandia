import { Guide } from "../helpers/guides";
import type { GuideId } from "../helpers/profiles";
import type { Question } from "../helpers/questions";

export interface Run {
  t: number;
  n: number;
  ok: number;
  res: boolean[];
  q: Question;
  miss: boolean;
  hint: boolean;
  bad: string[];
  good: string | null;
}

interface Props {
  run: Run;
  title: string;
  total: number;
  pre: boolean;
  bubble: string;
  jump: number;
  guide: GuideId;
  speaking: boolean;
  note: string;
  onAnswer: (v: string) => void;
  onHint: () => void;
  onBack: () => void;
  onListen: () => void;
  onRepeat: () => void;
}

/** Una pregunta: dibujo, operación, botones de respuesta y la guía (Mía o Leo) que habla. */
export function Play(p: Props) {
  const { run: r, run: { q } } = p;
  // Con la pista, el dibujo de ayuda sustituye al normal (por ejemplo, el rectángulo con cuadritos).
  const vis = r.hint && q.hid ? q.hid : (q.vis ?? null);
  return (
    <section className="play">
      <div className="top">
        <button type="button" onClick={p.onBack}>← Mapa</button>
        <h2>{`${p.title} · ${r.n + 1} de ${p.total}`}</h2>
        <button type="button" onClick={p.onListen}>{p.speaking ? "Parar" : "Escuchar"}</button>
      </div>
      {p.note && <p className="vnote">{p.note}</p>}
      <div className="dots">
        {Array.from({ length: p.total }, (_, k) => (
          <i key={k} className={k < r.res.length ? (r.res[k] ? "d" : "m") : k === r.n ? "c" : ""} />
        ))}
      </div>
      <p className="q">{q.text}</p>
      {q.listen && (
        <div className="vis">
          <button type="button" className="again" onClick={p.onRepeat}>Escuchar otra vez</button>
        </div>
      )}
      {vis && <div className="vis">{vis}</div>}
      {q.eq && <div className="eq">{q.eq}</div>}
      <div className={`opts ${p.pre ? "pre" : ""}`} style={{ ["--n" as string]: q.opts.length }}>
        {q.opts.map((o, k) => {
          const no = r.bad.includes(o), ok = r.good === o;
          return (
            <button
              key={o}
              type="button"
              className={ok ? "ok" : no ? "no" : ""}
              disabled={no}
              aria-label={q.show ? `Opción ${k + 1}` : undefined}
              onClick={() => p.onAnswer(o)}
            >
              {q.show ? q.show(o) : o}
            </button>
          );
        })}
      </div>
      <div className="say">
        <span key={p.jump} className={`say-guide ${p.jump ? "jump" : ""}`}><Guide who={p.guide} mood={p.speaking ? "talk" : r.good ? "cheer" : "idle"} /></span>
        <p aria-live="polite">{p.bubble}</p>
        {q.hid && !r.hint && <button type="button" className="hint" onClick={p.onHint}>Pista</button>}
      </div>
    </section>
  );
}
