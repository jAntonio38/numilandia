import { allStickers } from "../helpers/rewards";

/** Álbum de estampas: una por cada isla terminada con 3 estrellas. */
export function Album({ have, onBack }: { have: string[]; onBack: () => void }) {
  const secs = allStickers();
  const total = secs.reduce((a, s) => a + s.topics.length, 0);
  return (
    <section className="album">
      <div className="mhead">
        <h2>Mi álbum · {have.length} de {total}</h2>
        <button type="button" onClick={onBack}>← Inicio</button>
      </div>
      <p className="album-tip">Gana 3 estrellas en una isla para pegar su estampa.</p>
      {secs.map((s) => (
        <div key={s.id} className="album-sec">
          <h3>{s.name}</h3>
          <div className="album-grid">
            {s.topics.map((t) => {
              const ok = have.includes(t.id);
              return (
                <div key={t.id} className={`stk ${ok ? "on" : ""}`} title={t.name}>
                  <span className="stk-e" aria-hidden="true">{ok ? t.e : "?"}</span>
                  <small>{t.name}</small>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
