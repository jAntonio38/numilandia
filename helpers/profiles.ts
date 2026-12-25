// Perfiles: varios niños en el mismo teléfono, cada uno con su guía (Mía o Leo), su edad y su progreso.
// Se guarda solo en este teléfono.
export type Kid = "nina" | "nino";
export type GuideId = "mia" | "leo";

export interface Profile {
  id: string;
  name: string;
  kid: Kid;
  /** Edad del niño (3 a 11): elige el apartado con que empieza. */
  age: number;
  /** Color de su tarjeta. */
  color: string;
  created: number;
}

interface Store { list: Profile[]; current: string | null }

const KEY = "numilandia-perfiles";
/** Progreso de antes de los perfiles: pasa al primer perfil que se cree. */
export const OLD_PROGRESS = "numilandia-v1";
export const COLORS = ["#ff7aa8", "#2c7be5", "#2fa865", "#ff8a3d", "#8b5cf6", "#ffc21a"];

export const guideOf = (k: Kid): GuideId => (k === "nina" ? "mia" : "leo");
export const GUIDE_NAME: Record<GuideId, string> = { mia: "Mía", leo: "Leo" };

export function loadProfiles(): Store {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "{}");
    const list: Profile[] = Array.isArray(v.list) ? v.list.filter((p: Profile) => p && p.id && (p.kid === "nina" || p.kid === "nino")) : [];
    return { list, current: list.some((p) => p.id === v.current) ? v.current : list[0]?.id ?? null };
  } catch {
    return { list: [], current: null };
  }
}

export function saveProfiles(s: Store) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sin espacio: sigue en memoria */ }
}

export const progressKey = (id: string) => `numilandia-v1:${id}`;

/** Crea un perfil. El primero se queda con el progreso que ya había. */
export function addProfile(s: Store, p: Omit<Profile, "id" | "created" | "color">): Store {
  const id = `p${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
  const color = COLORS[s.list.length % COLORS.length];
  if (!s.list.length) {
    try {
      const old = localStorage.getItem(OLD_PROGRESS);
      if (old && !localStorage.getItem(progressKey(id))) localStorage.setItem(progressKey(id), old);
    } catch { /* nada */ }
  }
  return { list: [...s.list, { ...p, id, color, created: Date.now() }], current: id };
}

export function removeProfile(s: Store, id: string): Store {
  try { localStorage.removeItem(progressKey(id)); } catch { /* nada */ }
  const list = s.list.filter((p) => p.id !== id);
  return { list, current: s.current === id ? list[0]?.id ?? null : s.current };
}
