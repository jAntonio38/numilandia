import { UpdateBox } from "./UpdateBox";

/** Aviso en la pantalla de inicio (para el adulto): hay una versión nueva. Se actualiza desde aquí. */
export function UpdateBanner({ latest, onLater }: { latest: number; onLater: () => void }) {
  return (
    <div className="upd">
      <UpdateBox latest={latest} keeps="las estrellas y el progreso" onLater={onLater} />
    </div>
  );
}
