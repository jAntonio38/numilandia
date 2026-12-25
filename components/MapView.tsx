import type { KeyboardEvent } from "react";
import { Fragment, useRef } from "react";
import { SECTIONS, type Section, type SectionId, type Topic } from "../helpers/questions";
import { useSwipeTabs } from "../helpers/useSwipeTabs";



interface Props {
  secId: SectionId;
  sec: Section;
  stars: Record<string, number>;
  unlocked: (i: number) => boolean;
  onOpen: (i: number) => void;
  onChange: () => void;
  /** Cambiar a otro apartado (pestañas de arriba o deslizando). */
  onSection: (s: SectionId) => void;
  /** Apartados de su grupo (Preescolar o Primaria): las pestañas de arriba. */
  group: SectionId[];
  /** Récord del reto relámpago en este apartado. */
  best: number;
  onRush: () => void;
}

/**
 * Posiciones de las islas: filas de tres que van y vuelven, como un camino.
 * Cada grupo de edad empieza en una fila nueva, con su letrero encima.
 */
function layout(T: Topic[]) {
  const xs = [130, 400, 670];
  const P: { x: number; y: number }[] = [];
  const heads: { y: number; label: string }[] = [];
  let row = 0, col = 0, bands = 0;
  T.forEach((t) => {
    if (t.band) {
      if (col > 0) { row++; col = 0; }
      bands++;
      heads.push({ y: 250 + row * 175 + bands * 74 - 128, label: t.band });
    }
    const cc = row % 2 ? 2 - col : col;
    P.push({ x: xs[cc], y: 250 + row * 175 + bands * 74 + (cc === 1 ? -34 : 0) });
    if (++col === 3) { row++; col = 0; }
  });
  return { P, heads };
}

const PALM_LEAVES =
  "M24 -70 Q2 -82 -12 -62 Q6 -72 24 -70 Q44 -88 60 -70 Q42 -76 24 -70 Q30 -96 14 -100 Q24 -86 24 -70 Q48 -58 52 -40 Q36 -60 24 -70Z";

export function MapView({ secId, sec, stars, unlocked, onOpen, onChange, onSection, group, best, onRush }: Props) {
  const ORDER = group;
  const zone = useRef<HTMLDivElement>(null);
  const idx = ORDER.indexOf(secId);
  const swipe = useSwipeTabs(zone, idx, ORDER.length, (i) => onSection(ORDER[i]));
  const T = sec.topics, { P, heads } = layout(T);
  const H = Math.max(...P.map((p) => p.y)) + 110;
  const cur = T.findIndex((t, i) => unlocked(i) && !stars[t.id]);
  const path = P.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");
  const key = (i: number) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onOpen(i);
    }
  };
  const label = { fill: "#fff", stroke: "rgba(0,40,70,.55)", paintOrder: "stroke" as const };

  return (
    <section>
      <div className="stabs" role="tablist" aria-label="Apartados" style={{ ["--n" as string]: ORDER.length }}>
        <span className="stabs-ind" aria-hidden="true" style={{ transform: `translateX(${idx * 100}%)` }} />
        {ORDER.map((id) => (
          <button key={id} type="button" role="tab" aria-selected={id === secId} onClick={() => id !== secId && onSection(id)}>
            {SECTIONS[id].name}
          </button>
        ))}
      </div>
      <div className="szone" ref={zone} {...swipe}>
      <div className="mhead">
        <h2>{sec.title}</h2>
        <button type="button" onClick={onChange}>← Inicio</button>
      </div>
      <button type="button" className="rush-btn" onClick={onRush}>
        <span aria-hidden="true">⚡</span><b>Reto relámpago</b><small>{best ? `Récord: ${best}` : "¿Cuántas puedes?"}</small>
      </button>
      <svg className="map" viewBox={`0 0 800 ${H}`} role="img" aria-label={`Mapa: ${sec.title}`}>
        <rect width="800" height={H} fill="url(#gsea)" />
        <rect width="800" height="120" fill="url(#gsky)" />
        <circle cx={secId === "pre" ? 640 : 520} cy="58" r="32" fill="var(--gold)" opacity=".9" />
        <g fill="#fff" opacity=".85">
          <ellipse cx="140" cy="54" rx="46" ry="14" />
          <ellipse cx="170" cy="44" rx="28" ry="14" />
          <ellipse cx="330" cy="80" rx="38" ry="11" />
        </g>
        <path d="M0 120 Q100 110 200 120 T400 120 T600 120 T800 120 V130 H0Z" fill="var(--sea2)" />
        <g stroke="#fff" strokeWidth={3} fill="none" opacity=".35" strokeLinecap="round">
          <path d="M40 170 q14 -8 28 0 q14 8 28 0" />
          <path d="M520 150 q14 -8 28 0 q14 8 28 0" />
          <path d={`M260 ${H - 20} q14 -8 28 0 q14 8 28 0`} />
        </g>
        {secId === "pre" && (
          <>
            <use href="#fish" x="250" y="150" width="50" height="50" style={{ color: "var(--pink)" }} opacity=".8" />
            <use href="#fish" x="560" y={H - 70} width="44" height="44" style={{ color: "var(--gold)" }} opacity=".8" />
          </>
        )}
        <path d={path} stroke="#fff" strokeWidth={5} strokeDasharray="2 14" strokeLinecap="round" fill="none" opacity=".8" />
        {heads.map((h) => (
          <g key={h.label} transform={`translate(400 ${h.y})`}>
            <rect x={-Math.max(120, h.label.length * 8.6)} y={-24} width={2 * Math.max(120, h.label.length * 8.6)} height={44} rx={22} fill="rgba(0,40,70,.45)" stroke="rgba(255,255,255,.5)" strokeWidth={2} />
            <text y={7} textAnchor="middle" fontSize="22" fill="#fff" fontWeight={800}>{h.label}</text>
          </g>
        ))}
        {T.map((t, i) => {
          const u = unlocked(i), s = stars[t.id] || 0, p = P[i];
          return (
            <g
              key={t.id}
              className={`isl ${u ? "" : "lock"}`}
              transform={`translate(${p.x} ${p.y})`}
              tabIndex={0}
              role="button"
              aria-label={`Isla ${i + 1}: ${t.name}, ${t.sub}. ${u ? `${s} de 3 estrellas` : "Bloqueada"}`}
              opacity={u ? 1 : 0.6}
              onClick={() => onOpen(i)}
              onKeyDown={key(i)}
            >
              <ellipse rx="86" ry="32" cy="6" fill="var(--shal)" opacity=".8" />
              <ellipse rx="64" ry="22" cy="6" fill="var(--sand2)" />
              <ellipse rx="62" ry="19" cy="1" fill="var(--sand)" />
              {i % 2 === 0 ? (
                <>
                  <path d="M30 -2 Q36 -40 24 -70" stroke="var(--trunk)" strokeWidth={7} fill="none" strokeLinecap="round" />
                  <path d={PALM_LEAVES} fill="var(--leaf)" stroke="var(--leaf2)" strokeWidth={2} />
                </>
              ) : (
                <path d="M-30 -6 q6 -22 18 -4 q8 -16 16 2Z" fill="var(--leaf)" />
              )}
              <circle r="21" cy="-4" fill={u ? "var(--coral)" : "#7a8ea0"} stroke="#fff" strokeWidth={4} />
              {u ? (
                <text y="5" textAnchor="middle" fontSize="26" fill="#fff">{i + 1}</text>
              ) : (
                <g transform="translate(0 -6)">
                  <path d="M-9 -6 v-6 a9 9 0 0 1 18 0 v6" stroke="#fff" strokeWidth={4} fill="none" />
                  <rect x="-13" y="-6" width="26" height="20" rx="4" fill="#fff" />
                </g>
              )}
              {[0, 1, 2].map((k) => (
                <use key={k} href="#st" x={-45 + k * 24} y={-77} width="22" height="22" fill={k < s ? "var(--gold)" : "rgba(255,255,255,.45)"} stroke={k < s ? "#e59a00" : "rgba(0,0,0,.15)"} />
              ))}
              <text y="50" textAnchor="middle" fontSize="21" strokeWidth={4} {...label}>{t.name}</text>
              <text y="70" textAnchor="middle" fontSize="15" strokeWidth={3} {...label}>{t.sub}</text>
            </g>
          );
        })}
        {cur >= 0 && (
          <g transform={`translate(${P[cur].x + 44} ${P[cur].y - 82})`}>
            <g className="bob"><use href="#numi" width="62" height="62" /></g>
          </g>
        )}
      </svg>
      <div className="list">
        {T.map((t, i) => {
          const u = unlocked(i), s = stars[t.id] || 0;
          return (
            <Fragment key={t.id}>
              {t.band && <h3 className="band">{t.band}</h3>}
              <button type="button" aria-disabled={!u} onClick={() => onOpen(i)}>
                {`${i + 1}. ${t.name}`}
                <span>{u ? t.sub : "Bloqueada"}</span>
                <i>{"★".repeat(s) + "☆".repeat(3 - s)}</i>
              </button>
            </Fragment>
          );
        })}
      </div>
      </div>
    </section>
  );
}
