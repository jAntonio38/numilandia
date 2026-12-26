import { useEffect, useState } from "react";
import { hasClips, isSpeaking, onVoice, speak, hush } from "../app/voice";

interface Props {
  n: number;
  /** El guía del niño (mia o leo): si tiene la tabla grabada, la lee él. */
  guide: string;
  onPractice: () => void;
  onBack: () => void;
}

/** Repaso de una tabla antes de practicarla: la tabla completa, para verla y escucharla. */
export function Learn({ n, guide, onPractice, onBack }: Props) {
  const rows = Array.from({ length: 10 }, (_, i) => i + 1);
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => onVoice((v) => setSpeaking(v.speaking)), []);
  const listen = async () => {
    if (isSpeaking()) { hush(); return; }
    const own = [`@${guide}/t${n}`, ...rows.map((b) => `@${guide}/${n}x${b}`)];
    if (await hasClips(own)) void speak(own);
    else void speak([`La tabla del ${n}.`, ...rows.map((b) => `${n} × ${b} = ${n * b}.`)]);
  };
  return (
    <section className="learn">
      <div className="mhead">
        <h2>{`Tabla del ${n}`}</h2>
        <button type="button" onClick={onBack}>← Mapa</button>
      </div>
      <div className="learn-card">
        <p className="learn-tip">Mírala con calma y escúchala. Cada fila suma {n} más que la anterior.</p>
        <ol className="ttable">
          {rows.map((b) => (
            <li key={b}>
              <span className="tt-q">{n} × {b}</span>
              <span className="tt-eq">=</span>
              <b>{n * b}</b>
              <span className="tt-dots" aria-hidden="true">
                {Array.from({ length: b }, (_, i) => <i key={i} />)}
              </span>
            </li>
          ))}
        </ol>
        <div className="learn-btns">
          <button type="button" className="learn-listen" onClick={() => void listen()}>{speaking ? "■ Parar" : "🔊 Escuchar la tabla"}</button>
          <button type="button" className="learn-go" onClick={() => { hush(); onPractice(); }}>¡A practicar!</button>
        </div>
      </div>
    </section>
  );
}
