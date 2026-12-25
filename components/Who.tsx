import { Guide } from "../helpers/guides";
import { guideOf, type Profile } from "../helpers/profiles";
import { loadProgress } from "../helpers/progress";

interface Props {
  profiles: Profile[];
  current: string | null;
  onPick: (id: string) => void;
  onAdd: () => void;
}

/** ¿Quién va a jugar? Cada niño con su guía y sus estrellas. */
export function Who({ profiles, current, onPick, onAdd }: Props) {
  return (
    <section className="who">
      <h2 className="lead">¿Quién va a jugar?</h2>
      <div className="who-list">
        {profiles.map((p) => {
          const stars = Object.values(loadProgress(p.id).stars).reduce((a, b) => a + b, 0);
          return (
            <button key={p.id} type="button" className={`who-card ${p.id === current ? "on" : ""}`} style={{ ["--c" as string]: p.color }} onClick={() => onPick(p.id)}>
              <Guide who={guideOf(p.kid)} />
              <b>{p.name}</b>
              <span>{p.age} años · ★ {stars}</span>
            </button>
          );
        })}
        <button type="button" className="who-card who-add" onClick={onAdd}>
          <span className="who-plus">+</span>
          <b>Otro niño o niña</b>
        </button>
      </div>
    </section>
  );
}
