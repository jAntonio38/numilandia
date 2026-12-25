// Mía y Leo: los guías que acompañan al niño en cada isla. Dibujados con SVG y animados con CSS
// (respiran, parpadean, mueven la boca al hablar y saludan al celebrar).
import type { GuideId } from "./profiles";

export type Mood = "idle" | "talk" | "cheer" | "think";

interface Props { who: GuideId; mood?: Mood; className?: string; label?: string }

export function Guide({ who, mood = "idle", className = "", label }: Props) {
  const mia = who === "mia";
  const skin = mia ? "#f7c9a3" : "#e9b48b";
  const hair = mia ? "#5a3221" : "#3b2416";
  const shirt = mia ? "#ff7aa8" : "#2c7be5";
  const shirt2 = mia ? "#ff4f8b" : "#1f5fbf";
  return (
    <svg className={`guide g-${mood} ${className}`} viewBox="0 0 120 150" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <g className="g-all">
        {/* cuerpo */}
        <path d="M30 150 Q30 104 60 102 Q90 104 90 150Z" fill={shirt} />
        <path d="M44 106 Q60 116 76 106" fill="none" stroke={shirt2} strokeWidth="4" strokeLinecap="round" />
        {mia ? (
          <g fill="#fff" opacity=".9"><circle cx="52" cy="128" r="3" /><circle cx="68" cy="134" r="3" /><circle cx="60" cy="144" r="3" /></g>
        ) : (
          <path d="M60 118 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1z" fill="#ffc21a" />
        )}
        {/* brazos */}
        <path className="g-arm-l" d="M33 116 Q18 128 22 142" stroke={shirt} strokeWidth="11" fill="none" strokeLinecap="round" />
        <g className="g-arm-r">
          <path d="M87 116 Q102 128 98 142" stroke={shirt} strokeWidth="11" fill="none" strokeLinecap="round" />
          <circle cx="98" cy="143" r="6" fill={skin} />
        </g>
        <circle cx="22" cy="143" r="6" fill={skin} />
        {/* cuello y cabeza */}
        <rect x="53" y="92" width="14" height="14" rx="6" fill={skin} />
        {mia && (
          <g className="g-tails">
            <ellipse cx="22" cy="58" rx="12" ry="18" fill={hair} transform="rotate(-18 22 58)" />
            <ellipse cx="98" cy="58" rx="12" ry="18" fill={hair} transform="rotate(18 98 58)" />
            <circle cx="30" cy="42" r="6" fill="#ffc21a" /><circle cx="90" cy="42" r="6" fill="#ffc21a" />
          </g>
        )}
        <circle cx="60" cy="58" r="36" fill={skin} />
        <circle cx="25" cy="62" r="7" fill={skin} /><circle cx="95" cy="62" r="7" fill={skin} />
        {mia ? (
          <path d="M24 56 Q22 18 60 18 Q98 18 96 56 Q88 34 70 32 Q62 44 44 40 Q32 44 24 56Z" fill={hair} />
        ) : (
          <path d="M25 54 Q20 22 52 18 L56 10 L62 18 L70 11 L72 20 Q100 24 95 54 Q90 36 76 34 Q64 30 54 36 Q38 30 25 54Z" fill={hair} />
        )}
        {/* cara */}
        <g className="g-eyes" fill="#1d2b44">
          <ellipse cx="46" cy="60" rx="5" ry="6.5" /><ellipse cx="74" cy="60" rx="5" ry="6.5" />
          <circle cx="48" cy="57.5" r="1.8" fill="#fff" /><circle cx="76" cy="57.5" r="1.8" fill="#fff" />
        </g>
        <path d="M39 49 q7 -4 13 0 M68 49 q7 -4 13 0" stroke={hair} strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <circle cx="38" cy="73" r="5.5" fill="#ff7aa8" opacity=".55" /><circle cx="82" cy="73" r="5.5" fill="#ff7aa8" opacity=".55" />
        <g className="g-mouth">
          <path d="M51 74 Q60 84 69 74 Q60 79 51 74Z" fill="#c2414b" stroke="#c2414b" strokeWidth="2" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}
