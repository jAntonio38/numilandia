import { Numi } from "../helpers/drawings";
import { numiLevel } from "../helpers/rewards";

/** Numi con lo que ha ganado (gorra, lentes, capa, corona…). Crece un poco con cada nivel. */
export function NumiGrow({ stars, className = "" }: { stars: number; className?: string }) {
  const { n } = numiLevel(stars);
  return (
    <span className={`ngrow lv${n} ${className}`} style={{ ["--s" as string]: 0.86 + n * 0.05 }}>
      {n >= 3 && <svg className="ng-cape" viewBox="0 0 100 100" aria-hidden="true"><path d="M22 52 Q50 44 78 52 L88 96 Q50 86 12 96Z" fill="#e8412c" /></svg>}
      <Numi />
      <svg className="ng-acc" viewBox="0 0 100 100" aria-hidden="true">
        {n === 1 && <g><path d="M24 30 Q50 6 76 30Z" fill="#2c7be5" /><rect x="22" y="28" width="62" height="7" rx="3.5" fill="#1f5fbf" /></g>}
        {n >= 2 && <g fill="none" stroke="#1d2b44" strokeWidth="3.5"><circle cx="39" cy="47" r="9" /><circle cx="61" cy="47" r="9" /><path d="M48 47 h4" /></g>}
        {n >= 4 && <path d="M30 24 L34 8 L43 18 L50 4 L57 18 L66 8 L70 24Z" fill="#ffc21a" stroke="#e59a00" strokeWidth="2" strokeLinejoin="round" />}
        {n >= 5 && <g fill="#ffc21a"><path d="M8 20 l2 5 5 1 -4 3 1 5 -4 -3 -4 3 1 -5 -4 -3 5 -1z" /><path d="M86 30 l2 5 5 1 -4 3 1 5 -4 -3 -4 3 1 -5 -4 -3 5 -1z" /></g>}
      </svg>
    </span>
  );
}
