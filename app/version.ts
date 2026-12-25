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
    version: "8",
    date: "25 dic 2026",
    notes: [
      "Actualiza sin salir de la app: toca «Actualizar», mira cómo avanza la descarga y luego «Instalar». La primera vez Android pide permitirlo. (Las estrellas y el progreso se quedan.) Esta versión todavía se instala como antes; las siguientes, ya desde la app.",
      "Pestañas arriba del mapa para cambiar entre Preescolar, Primaria y Las tablas: tócalas o desliza el mapa a los lados.", "La ventana «Acerca de» se cierra bajando la rayita con el dedo.",
    ],
  },
  {
    version: "7",
    date: "22 dic 2026",
    notes: [
      "Las islas de cada apartado ahora van por edades: Preescolar en 3, 4 y 5 años, y Primaria por grados (1.º y 2.º, 3.º y 4.º, 5.º y 6.º). La primera isla de cada edad siempre está abierta.",
      "Preescolar: 6 islas nuevas de colores y formas: Pareja de colores, Figuras de colores, Sombras, Mezclar colores, Color y forma y ¿Cuántos lados?. Colores nuevos (naranja, morado y café) y formas nuevas (rectángulo, óvalo y rombo).",
      "Primaria: 5 islas nuevas para multiplicar: Grupos iguales, ¿Qué número falta?, Problemas de multiplicar, Por 10 y por 100, y Multiplicar grande.",
      "Nuevo apartado «Las tablas»: una isla por cada tabla del 1 al 10 y una de todas mezcladas. Antes de practicar, puedes ver y escuchar la tabla completa.",
    ],
  },
  {
    version: "6",
    date: "22 dic 2026",
    notes: [
      "Nuevo sello de JJ Studio: al abrir la app, el monograma JJ se convierte en Chispa, la estrellita con audífonos (un toque lo salta).",
      "Toca a Numi o el nombre «Numilandia» para ver «Acerca de», con la versión y la tarjeta de JJ Studio.",
    ],
  },
  {
    version: "5",
    date: "22 dic 2026",
    notes: [
      "Voz nueva, más dulce y natural: Ximena lee las preguntas, las pistas y los aplausos.",
      "Pantalla de inicio animada: Numi rebota y parpadea, los peces nadan, el sol gira y hay burbujas y nubes.",
      "Preescolar: 4 islas nuevas (Colores, ¿Qué sigue?, Juntar y Primera sílaba) y más variedad en las demás.",
      "Primaria: 5 islas nuevas (Par o impar, Decenas, El reloj, Problemas y Área y perímetro).",
      "Cada isla que ya tiene estrellas queda abierta para repetirla.",
    ],
  },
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
