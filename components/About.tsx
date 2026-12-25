import { useEffect, useRef } from "react";
import { useSheetDrag } from "../helpers/useSheetDrag";
import { APP_VERSION } from "../app/version";
import { Numi } from "../helpers/drawings";
import { JJStudioCard } from "./JJStudio";

/** Ventana «Acerca de»: se abre al tocar a Numi o el nombre de la app. */
export function About({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null), bg = useRef<HTMLDivElement>(null);
  // Se cierra bajando la rayita o la cabecera con el dedo.
  const drag = useSheetDrag(box, onClose, bg);
  useEffect(() => {
    closeRef.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  return (
    <div className="about-bg" ref={bg} onClick={onClose} role="presentation">
      <div className="about" ref={box} role="dialog" aria-modal="true" aria-labelledby="about-t" onClick={(e) => e.stopPropagation()}>
        <div className="about-grab" {...drag}><span /></div>
        <button ref={closeRef} type="button" className="about-x" onClick={onClose} aria-label="Cerrar">✕</button>
        <div className="about-head" {...drag}>
          <Numi />
          <div>
            <h2 id="about-t">Numilandia</h2>
            <p>{APP_VERSION ? `Versión ${APP_VERSION}` : "Versión de desarrollo"}</p>
          </div>
        </div>
        <p className="about-txt">Un juego para aprender matemáticas, vocales y sílabas, de los 3 a los 11 años.</p>
        <JJStudioCard appName="Numilandia" />
      </div>
    </div>
  );
}
