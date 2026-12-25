import { useEffect, useRef, useState } from "react";
import { pick, type Question, type Section } from "../helpers/questions";
import { Guide } from "../helpers/guides";
import type { GuideId } from "../helpers/profiles";
import { sNo, sOk, sWin } from "../app/sound";
import { hush, speak } from "../app/voice";

interface Props {
  sec: Section;
  /** Islas abiertas de las que salen las preguntas. */
  pool: number[];
  guide: GuideId;
  best: number;
  /** Preescolar: más tiempo y cada pregunta se lee. */
  pre: boolean;
  onDone: (score: number) => void;
  onExit: () => void;
}

/** Reto relámpago: tantas respuestas correctas como se pueda antes de que se acabe el tiempo. */
export function Rush({ sec, pool, guide, best, pre, onDone, onExit }: Props) {
  const SECS = pre ? 90 : 60;
  const [phase, setPhase] = useState<"ready" | "go" | "done">("ready");
  const [left, setLeft] = useState(SECS);
  const [score, setScore] = useState(0);
  const [q, setQ] = useState<Question | null>(null);
  const [flash, setFlash] = useState<"" | "ok" | "no">("");
  const lock = useRef(false);
  const scoreRef = useRef(0);

  const next = () => {
    const t = sec.topics[pick(pool)];
    const nq = sec.gen[t.id]();
    setQ(nq);
    if (pre) void speak([nq.say]);
  };

  useEffect(() => { void speak([`@${guide}/reto`]); return () => hush(); }, [guide]);
  useEffect(() => {
    if (phase !== "go") return;
    const t = window.setInterval(() => setLeft((l) => {
      if (l <= 1) {
        window.clearInterval(t);
        setPhase("done");
        sWin();
        const s = scoreRef.current;
        void speak([`@${guide}/tiempo`, s > best && s > 0 ? `@${guide}/record` : null]);
        onDone(s);
        return 0;
      }
      return l - 1;
    }), 1000);
    return () => window.clearInterval(t);
  }, [phase]);

  const answer = (v: string) => {
    if (!q || lock.current || phase !== "go") return;
    lock.current = true;
    if (v === q.ans) { sOk(); scoreRef.current++; setScore(scoreRef.current); setFlash("ok"); }
    else { sNo(); setFlash("no"); }
    window.setTimeout(() => { setFlash(""); lock.current = false; next(); }, v === q.ans ? 350 : 800);
  };

  if (phase === "ready") {
    return (
      <section className="rush rush-intro">
        <Guide who={guide} mood="talk" className="rush-guide" />
        <h2>⚡ Reto relámpago</h2>
        <p>Responde todas las que puedas en {SECS} segundos. Tu récord: <b>{best}</b>.</p>
        <div className="acts">
          <button type="button" onClick={onExit}>← Mapa</button>
          <button type="button" className="main" onClick={() => { hush(); setPhase("go"); next(); }}>¡Empezar!</button>
        </div>
      </section>
    );
  }
  if (phase === "done") {
    const rec = score > best && score > 0;
    return (
      <section className="rush end">
        <Guide who={guide} mood="cheer" className="rush-guide" />
        <h2>{rec ? "¡Nuevo récord!" : "¡Se acabó el tiempo!"}</h2>
        <p className="rush-score">{score} {score === 1 ? "respuesta correcta" : "respuestas correctas"}</p>
        {!rec && <p>Tu récord: {best}</p>}
        <div className="acts">
          <button type="button" onClick={onExit}>Al mapa</button>
          <button type="button" className="main" onClick={() => { scoreRef.current = 0; setScore(0); setLeft(SECS); setPhase("go"); next(); }}>Otra vez</button>
        </div>
      </section>
    );
  }
  return (
    <section className={`play rush ${flash}`}>
      <div className="top">
        <button type="button" onClick={onExit}>← Salir</button>
        <h2>⚡ {score}</h2>
        <span className={`rush-time ${left <= 10 ? "low" : ""}`}>{left} s</span>
      </div>
      <div className="rush-bar"><i style={{ width: `${(left / SECS) * 100}%` }} /></div>
      {q && (
        <>
          <p className="q">{q.text}</p>
          {q.vis && <div className="vis">{q.vis}</div>}
          {q.eq && <div className="eq">{q.eq}</div>}
          <div className={`opts ${pre ? "pre" : ""}`} style={{ ["--n" as string]: q.opts.length }}>
            {q.opts.map((o, k) => (
              <button key={o} type="button" className={flash && o === q.ans ? "ok" : ""} aria-label={q.show ? `Opción ${k + 1}` : undefined} onClick={() => answer(o)}>
                {q.show ? q.show(o) : o}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
