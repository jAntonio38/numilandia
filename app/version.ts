// Datos de la versión, puestos al compilar (vite.config.ts).
declare const __NUMI_VERSION__: string;

/** Número de versión ("3"), o vacío si se compiló fuera de GitHub. */
export const APP_VERSION = __NUMI_VERSION__;

export interface Release {
  version: string;
  date: string;
  notes: string[];
}

/** Novedades de cada versión, lo más nuevo arriba. El número es el de la compilación en GitHub. */
export const CHANGELOG: Release[] = [
  {
    version: "4",
    date: "21 dic 2026",
    notes: ["El enlace de descarga en GitHub ya se puede tocar (antes salía como texto)."],
  },
  {
    version: "3",
    date: "21 dic 2026",
    notes: [
      "La app avisa en la pantalla de inicio cuando hay una versión nueva, y se descarga con un toque.",
      "En «Para familias y docentes»: número de versión, botón «Buscar actualizaciones» y estas novedades.",
    ],
  },
  {
    version: "2",
    date: "21 dic 2026",
    notes: ["Firma fija: desde ahora cada versión se instala encima de la anterior y el progreso se queda."],
  },
  {
    version: "1",
    date: "21 dic 2026",
    notes: ["Primera versión para Android: Preescolar (11 islas) y Primaria (9 islas), con voz en español."],
  },
];
