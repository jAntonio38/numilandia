import { useEffect, useState } from "react";
import { Guide } from "../helpers/guides";
import { GUIDE_NAME, guideOf, type Kid } from "../helpers/profiles";
import { sTap } from "../app/sound";
import { speak } from "../app/voice";

interface Props {
  /** Ya hay otros perfiles: se puede volver sin crear uno. */
  onCancel?: () => void;
  onDone: (p: { kid: Kid; age: number; name: string }) => void;
}

/** Bienvenida: ¿niño o niña? (elige a su guía), ¿cuántos años? y nombre (lo escribe un adulto). */
export function Welcome({ onCancel, onDone }: Props) {
  const [step, setStep] = useState<"kid" | "hola" | "age" | "name">("kid");
  const [kid, setKid] = useState<Kid>("nina");
  const [age, setAge] = useState(5);
  const [name, setName] = useState("");
  const g = guideOf(kid);

  useEffect(() => {
    if (step === "kid") void speak(["¿Eres niño o niña?"]);
    if (step === "hola") void speak([`@${g}/hola`]);
    if (step === "age") void speak(["¿Cuántos años tienes?"]);
  }, [step, g]);

  return (
    <section className="welcome">
      {step === "kid" && (
        <>
          <h2 className="lead">¡Hola! ¿Eres niño o niña?</h2>
          <div className="kids">
            {(["nina", "nino"] as Kid[]).map((k) => (
              <button key={k} type="button" className={`kid kid-${k}`} onClick={() => { sTap(); setKid(k); setStep("hola"); }}>
                <Guide who={guideOf(k)} mood="cheer" />
                <b>{k === "nina" ? "Niña" : "Niño"}</b>
              </button>
            ))}
          </div>
          {onCancel && <button type="button" className="w-back" onClick={onCancel}>← Volver</button>}
        </>
      )}
      {step === "hola" && (
        <div className="w-card">
          <Guide who={g} mood="talk" className="w-guide" />
          <h2>¡Hola! Soy {GUIDE_NAME[g]}.</h2>
          <p>Voy a acompañarte en todas las islas.</p>
          <button type="button" className="w-go" onClick={() => { sTap(); setStep("age"); }}>¡Vamos!</button>
        </div>
      )}
      {step === "age" && (
        <div className="w-card">
          <h2>¿Cuántos años tienes?</h2>
          <div className="ages">
            {[3, 4, 5, 6, 7, 8, 9, 10, 11].map((a) => (
              <button key={a} type="button" className={a === age ? "on" : ""} onClick={() => { sTap(); setAge(a); setStep("name"); }}>{a}</button>
            ))}
          </div>
        </div>
      )}
      {step === "name" && (
        <form className="w-card" onSubmit={(e) => { e.preventDefault(); sTap(); onDone({ kid, age, name: name.trim() || (kid === "nina" ? "Niña" : "Niño") }); }}>
          <Guide who={g} mood="idle" className="w-guide sm" />
          <h2>¿Cómo se llama?</h2>
          <p className="w-small">Lo escribe un adulto. Sirve para saber de quién es cada progreso.</p>
          <input value={name} maxLength={20} onChange={(e) => setName(e.target.value)} placeholder="Nombre" autoComplete="off" aria-label="Nombre del niño o niña" />
          <button type="submit" className="w-go">{name.trim() ? "Listo" : "Saltar"}</button>
        </form>
      )}
    </section>
  );
}
