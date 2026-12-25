import { useEffect, useMemo, useRef, useState } from "react";
import { APP_VERSION, CHANGELOG } from "../app/version";
import { checkForUpdate } from "../app/updates";
import { useUpdateStep } from "../app/inAppUpdate";
import { voiceFailures } from "../app/voice";
import { Numi } from "../helpers/drawings";
import { Guide } from "../helpers/guides";
import { guideOf, type Profile } from "../helpers/profiles";
import type { Progress } from "../helpers/progress";
import { SECTIONS } from "../helpers/questions";
import { useSheetDrag } from "../helpers/useSheetDrag";
import { JJStudioCard } from "./JJStudio";
import { UpdateBox } from "./UpdateBox";

interface Props {
  profiles: Profile[];
  current: Profile | null;
  prog: Progress;
  onClose: () => void;
  onOpenAll: (v: boolean) => void;
  onReset: () => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
  onNewVersion: (v: number) => void;
}

type Row = "perfiles" | "progreso" | "novedades" | "ayuda" | null;
type Check = { s: "idle" } | { s: "busy" } | { s: "new"; latest: number } | { s: "ok" } | { s: "error" };

const HELP = [
  "Cada niño tiene su perfil, con su guía (Mía o Leo), su edad y su propio progreso. Se cambia tocando su nombre arriba.",
  "La primera isla de cada edad está siempre abierta; las demás se abren al ganar estrellas en la anterior.",
  "El botón Escuchar repite la pregunta. Si se equivoca, aparece una pista.",
  "Con 3 estrellas en una isla se gana una estampa para el álbum. Las estrellas también hacen crecer a Numi.",
  "En el mapa está el Reto relámpago: tantas respuestas como pueda antes de que se acabe el tiempo.",
  "Desliza el mapa a los lados para cambiar de apartado.",
  "Todo se guarda solo en este teléfono.",
];

/** «Para familias y docentes»: se abre desde el logo. Un candado sencillo evita que los niños cambien cosas. */
export function Family(p: Props) {
  const box = useRef<HTMLDivElement>(null), bg = useRef<HTMLDivElement>(null);
  const drag = useSheetDrag(box, p.onClose, bg);
  const [open, setOpen] = useState(false);
  const [row, setRow] = useState<Row>(null);
  const [check, setCheck] = useState<Check>({ s: "idle" });
  const [armed, setArmed] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const step = useUpdateStep();
  // Candado: una multiplicación fácil para un adulto.
  const gate = useMemo(() => {
    const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4), r = a * b;
    const o = [r, r + a, r - b].sort(() => Math.random() - 0.5);
    return { a, b, r, o };
  }, []);
  const [wrong, setWrong] = useState(false);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") p.onClose(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [p]);
  const search = () => {
    setCheck({ s: "busy" });
    void checkForUpdate().then((r) => {
      if (r.status === "new") { setCheck({ s: "new", latest: r.latest }); p.onNewVersion(r.latest); }
      else setCheck(r.status === "current" ? { s: "ok" } : { s: "error" });
    });
  };
  const toggle = (r: Row) => setRow((c) => (c === r ? null : r));
  const name = p.current?.name ?? "";

  return (
    <div className="about-bg" ref={bg} onClick={p.onClose} role="presentation">
      <div className="about fam" ref={box} role="dialog" aria-modal="true" aria-labelledby="fam-t" onClick={(e) => e.stopPropagation()}>
        <div className="about-grab" {...drag}><span /></div>
        <button type="button" className="about-x" onClick={p.onClose} aria-label="Cerrar">✕</button>
        <div className="about-head" {...drag}>
          <Numi />
          <div>
            <h2 id="fam-t">Numilandia</h2>
            <p>{APP_VERSION ? `Versión ${APP_VERSION}` : "Versión de desarrollo"} · Para familias y docentes</p>
          </div>
        </div>

        {!open ? (
          <div className="gate">
            <p><b>Solo para adultos.</b> Para entrar, ¿cuánto es {gate.a} × {gate.b}?</p>
            <div className="gate-btns">
              {gate.o.map((v) => (
                <button key={v} type="button" onClick={() => (v === gate.r ? setOpen(true) : setWrong(true))}>{v}</button>
              ))}
            </div>
            {wrong && <p className="note">Esa no es. Pide ayuda a un adulto.</p>}
          </div>
        ) : (
          <>
            <div className="fam-upd">
              {check.s === "new" || step.step !== "idle" ? (
                <UpdateBox latest={check.s === "new" ? check.latest : null} keeps="las estrellas, los perfiles y el progreso" />
              ) : (
                <div className="ver">
                  <span>{check.s === "ok" ? "Tienes la versión más reciente." : check.s === "error" ? "No se pudo buscar. Revisa internet." : "La app avisa sola cuando hay una versión nueva."}</span>
                  <button type="button" className="ver-btn" disabled={check.s === "busy"} onClick={search}>{check.s === "busy" ? "Buscando…" : "Buscar actualizaciones"}</button>
                </div>
              )}
            </div>

            <div className="rows">
              <button type="button" className="frow" aria-expanded={row === "perfiles"} onClick={() => toggle("perfiles")}>👨‍👩‍👧 <span>Perfiles ({p.profiles.length})</span><i>⌄</i></button>
              {row === "perfiles" && (
                <div className="fpanel">
                  {p.profiles.map((x) => (
                    <div className="fprof" key={x.id}>
                      <Guide who={guideOf(x.kid)} />
                      <input defaultValue={x.name} maxLength={20} aria-label={`Nombre de ${x.name}`} onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== x.name && p.onRename(x.id, e.target.value.trim())} />
                      <span>{x.age} años</span>
                      <button type="button" className="fdel" onClick={() => (armed === x.id ? (p.onDelete(x.id), setArmed(null)) : setArmed(x.id))}>{armed === x.id ? "¿Borrar?" : "Borrar"}</button>
                    </div>
                  ))}
                  <button type="button" className="ver-btn" onClick={p.onAdd}>+ Agregar otro niño o niña</button>
                </div>
              )}

              <button type="button" className="frow" aria-expanded={row === "progreso"} onClick={() => toggle("progreso")}>📊 <span>Progreso de {name}</span><i>⌄</i></button>
              {row === "progreso" && (
                <div className="fpanel">
                  <label className="chk">
                    <input type="checkbox" checked={p.prog.open} onChange={(e) => p.onOpenAll(e.target.checked)} /> Abrir todas las islas de {name}
                  </label>
                  <p className="note">Aciertos a la primera en cada isla · estampas: {p.prog.stickers.length}</p>
                  {Object.entries(SECTIONS).map(([id, X]) => (
                    <div key={id}>
                      <h4>{X.name}{p.prog.best[id] ? ` · récord del reto: ${p.prog.best[id]}` : ""}</h4>
                      {X.topics.map((t) => {
                        const s = p.prog.stats[t.id] ?? { ok: 0, tot: 0 }, pc = s.tot ? Math.round((s.ok / s.tot) * 100) : 0;
                        return (
                          <div className="row" key={t.id}>
                            <span>{t.name}</span>
                            <div className="bar"><i style={{ width: `${pc}%` }} /></div>
                            <b>{s.tot ? `${pc}%` : "—"}</b>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                  <button type="button" className="reset" onClick={() => (armed === "reset" ? (p.onReset(), setArmed(null)) : setArmed("reset"))}>
                    {armed === "reset" ? `¿Seguro? Toca otra vez para borrar el progreso de ${name}` : `Borrar el progreso de ${name}`}
                  </button>
                </div>
              )}

              <button type="button" className="frow" aria-expanded={row === "novedades"} onClick={() => toggle("novedades")}>🆕 <span>Novedades</span><i>⌄</i></button>
              {row === "novedades" && (
                <div className="fpanel">
                  {(all ? CHANGELOG : CHANGELOG.slice(0, 2)).map((r) => (
                    <div className="rel" key={r.version}>
                      <b>Versión {r.version}</b> <span>{r.date}</span>
                      <ul>{r.notes.map((n) => <li key={n}>{n}</li>)}</ul>
                    </div>
                  ))}
                  {CHANGELOG.length > 2 && <button type="button" className="ver-more" onClick={() => setAll(!all)}>{all ? "Ver menos" : `Ver todas (${CHANGELOG.length})`}</button>}
                </div>
              )}

              <button type="button" className="frow" aria-expanded={row === "ayuda"} onClick={() => toggle("ayuda")}>💡 <span>Ayuda</span><i>⌄</i></button>
              {row === "ayuda" && (
                <div className="fpanel">
                  <ul className="help">{HELP.map((h) => <li key={h}>{h}</li>)}</ul>
                  <h4>Voz</h4>
                  {voiceFailures().length === 0 ? <p className="note">Todas las voces grabadas cargaron bien en este teléfono.</p> : (
                    <>
                      <p className="note">Algunos trozos de voz no cargaron (los últimos {voiceFailures().length}). Si lo ves, mándale una captura a quien te pasó la app:</p>
                      <ul className="help vfail">{voiceFailures().map((f) => <li key={f}>{f}</li>)}</ul>
                    </>
                  )}
                </div>
              )}
            </div>
          </>
        )}
        <JJStudioCard appName="Numilandia" />
      </div>
    </div>
  );
}
