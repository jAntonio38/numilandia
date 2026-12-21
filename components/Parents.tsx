import { useEffect, useRef, useState } from "react";
import type { Stat } from "../helpers/progress";
import { SECTIONS } from "../helpers/questions";

interface Props {
  stats: Record<string, Stat>;
  open: boolean;
  onOpenAll: (v: boolean) => void;
  onReset: () => void;
}

/** Rincón para familias y docentes: aciertos por isla, abrir todas las islas, borrar progreso. */
export function Parents({ stats, open, onOpenAll, onReset }: Props) {
  const [armed, setArmed] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const reset = () => {
    if (!armed) {
      setArmed(true);
      timer.current = window.setTimeout(() => setArmed(false), 4000);
      return;
    }
    window.clearTimeout(timer.current);
    setArmed(false);
    onReset();
  };
  return (
    <details className="parents">
      <summary>Para familias y docentes</summary>
      <p className="note">
        Aciertos a la primera en cada isla. Preescolar: partidas de 5 preguntas. Primaria: partidas de 8. Todas las
        preguntas se leen en voz alta; el botón Escuchar las repite. El progreso se guarda solo en este teléfono.
      </p>
      <label className="chk">
        <input type="checkbox" checked={open} onChange={(e) => onOpenAll(e.target.checked)} /> Abrir todas las islas
        (para empezar en el nivel del niño)
      </label>
      {Object.values(SECTIONS).map((X) => (
        <div key={X.name}>
          <h4>{X.name}</h4>
          {X.topics.map((t) => {
            const s = stats[t.id] ?? { ok: 0, tot: 0 }, p = s.tot ? Math.round((s.ok / s.tot) * 100) : 0;
            return (
              <div className="row" key={t.id}>
                <span>{t.name}</span>
                <div className="bar"><i style={{ width: `${p}%` }} /></div>
                <b>{s.tot ? `${p}%` : "—"}</b>
              </div>
            );
          })}
        </div>
      ))}
      <button type="button" className="reset" onClick={reset}>{armed ? "¿Seguro? Toca otra vez para borrar" : "Borrar progreso"}</button>
    </details>
  );
}
