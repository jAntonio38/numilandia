import { useEffect, useRef, useState } from "react";
import type { Stat } from "../helpers/progress";
import { SECTIONS } from "../helpers/questions";
import { checkForUpdate } from "../app/updates";
import { useUpdateStep } from "../app/inAppUpdate";
import { UpdateBox } from "./UpdateBox";
import { APP_VERSION, CHANGELOG } from "../app/version";

type Check = { s: "idle" } | { s: "busy" } | { s: "new"; latest: number } | { s: "ok" } | { s: "error" };

interface Props {
  stats: Record<string, Stat>;
  open: boolean;
  onOpenAll: (v: boolean) => void;
  onReset: () => void;
  onNewVersion: (latest: number) => void;
}

/** Rincón para familias y docentes: aciertos por isla, abrir todas las islas, borrar progreso. */
export function Parents({ stats, open, onOpenAll, onReset, onNewVersion }: Props) {
  const [armed, setArmed] = useState(false);
  const [check, setCheck] = useState<Check>({ s: "idle" });
  const [all, setAll] = useState(false);
  const step = useUpdateStep();
  const search = () => {
    setCheck({ s: "busy" });
    void checkForUpdate().then((r) => {
      if (r.status === "new") { setCheck({ s: "new", latest: r.latest }); onNewVersion(r.latest); }
      else setCheck(r.status === "current" ? { s: "ok" } : { s: "error" });
    });
  };
  const news = all ? CHANGELOG : CHANGELOG.slice(0, 1);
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
      <h4>Versión de la app</h4>
      <div className="ver">
        <span>Versión {APP_VERSION || "de prueba"}</span>
        {check.s !== "new" && step.step === "idle" && (
          <button type="button" className="ver-btn" disabled={check.s === "busy"} onClick={search}>
            {check.s === "busy" ? "Buscando…" : "Buscar actualizaciones"}
          </button>
        )}
      </div>
      {(check.s === "new" || step.step !== "idle") && (
        <div className="upd upd-in"><UpdateBox latest={check.s === "new" ? check.latest : null} keeps="las estrellas y el progreso" /></div>
      )}
      {check.s === "ok" && <p className="note">Ya tienes la versión más reciente.</p>}
      {check.s === "error" && <p className="note">No se pudo buscar. Revisa la conexión a internet y vuelve a intentarlo.</p>}
      <h4>Novedades</h4>
      {news.map((r) => (
        <div className="rel" key={r.version}>
          <b>Versión {r.version}</b> <span>{r.date}</span>
          <ul>{r.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        </div>
      ))}
      {CHANGELOG.length > 1 && (
        <button type="button" className="ver-more" onClick={() => setAll(!all)}>
          {all ? "Ver menos" : `Ver todas las versiones (${CHANGELOG.length})`}
        </button>
      )}
      <button type="button" className="reset" onClick={reset}>{armed ? "¿Seguro? Toca otra vez para borrar" : "Borrar progreso"}</button>
    </details>
  );
}
