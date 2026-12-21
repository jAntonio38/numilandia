/** Aviso en la pantalla de inicio (para el adulto): hay una versión nueva. */
export function UpdateBanner({ latest, onDownload, onLater }: { latest: number; onDownload: () => void; onLater: () => void }) {
  return (
    <div className="upd" role="status">
      <div>
        <b>Hay una versión nueva ({latest})</b>
        <p>Descárgala e instálala encima: las estrellas y el progreso se quedan.</p>
      </div>
      <div className="upd-btns">
        <button type="button" className="upd-go" onClick={onDownload}>Descargar</button>
        <button type="button" className="upd-later" onClick={onLater}>Ahora no</button>
      </div>
    </div>
  );
}
