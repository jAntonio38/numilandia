// Lo que se graba con la voz de Ximena (ElevenLabs). Cada línea es un trozo: frases enteras,
// trozos de frase, números y palabras. La app arma cada frase juntando trozos (speechPlan.ts).
// [texto] se graba tal cual; [clave, texto] cuando lo que se dice no coincide con lo escrito.
// Los trozos que siguen en otra frase terminan en "…" para que suenen a "continúa".
export type Line = string | [key: string, say: string];

const N = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve"];
const TENS = ["treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
const COLORS = ["rojo", "azul", "amarillo", "verde", "rosa"];
const SHAPES = ["el círculo", "el cuadrado", "el triángulo", "la estrella", "el corazón"];
const VOWELS = ["A", "E", "I", "O", "U"];
const WORDS = ["abeja", "árbol", "elefante", "estrella", "iglú", "isla", "oso", "ola", "uva", "sol", "pez", "luna", "casa", "mesa", "pelota", "mariposa"];
const SYL = ["a", "be", "ja", "ár", "bol", "e", "le", "fan", "te", "es", "tre", "lla", "i", "glú", "is", "la", "o", "so", "u", "va", "no", "lu", "na", "ca", "sa", "me", "pe", "lo", "ta", "ma", "ri", "po",
  "pa", "mi", "mo", "mu", "pi", "pu", "se", "si", "su", "li", "lu", "ti", "to", "tu"];
const LETTERS: [string, string][] = [["m", "eme"], ["p", "pe"], ["s", "ese"], ["l", "ele"], ["t", "te"]];

export const LINES: Line[] = [
  // Ánimo y final de isla
  "¡Muy bien!", "¡Genial!", "¡Lo lograste!", "¡Eso es!", "¡Bravo!", "Casi…", "¡Perfecto!", "¡Isla superada!",
  ["ganaste uno estrella", "Ganaste una estrella."], "Ganaste dos estrellas.", "Ganaste tres estrellas.",

  // Preescolar: frases enteras
  "¿Cuántos peces hay? Cuenta con el dedo.", "¿Cuántas estrellas de mar hay? Cuenta con el dedo.",
  "Toca cada pez y cuenta: uno, dos, tres…", "Toca cada estrella y cuenta: uno, dos, tres…",
  "¿Dónde hay más peces? Toca el grupo que tiene más.", "¿Dónde hay menos peces? Toca el grupo que tiene menos.",
  "Cuenta los dos grupos. ¿Cuál tiene más?", "Cuenta los dos grupos. ¿Cuál tiene menos?",
  ...VOWELS.map((v) => `Toca la vocal ${v}.`), ...VOWELS.map((v) => `Busca la vocal ${v}.`),
  ...COLORS.map((c) => `Toca el color ${c}.`), ...COLORS.map((c) => `Busca el color ${c}.`),
  ...SHAPES.map((s) => `Toca ${s}.`), ...SHAPES.map((s) => `Busca ${s}.`),
  ...N.slice(1, 10).map((n) => `Toca el número ${n}.`), ...N.slice(1, 10).map((n) => `Busca el número ${n}.`),
  "Toca el pez más grande.", "Toca el pez más pequeño.", "El grande ocupa más sitio.", "El pequeño es el más chiquito.",
  "Di los colores en voz alta y escucha cómo se repiten.", "¿Qué color sigue?",
  "¿Cuántas estrellas de mar hay?", "Cuenta la fila de arriba y luego la de abajo.",
  "Junta los peces. ¿Cuántos hay en total?", "Cuenta todos los peces: primero los de un lado y luego los del otro.",
  "¿Con qué vocal empieza?", "¿Con qué sílaba empieza?", "¿Cuántas palmadas tiene?", "¿Qué sílaba falta?",
  // Preescolar: trozos
  "¿Qué número va después del…", "Cuenta desde el uno hasta el…", "¿Qué número sigue?",
  "Toca la sílaba…", "Escucha el principio:…", "Da una palmada en cada trozo:…", "despacio:…",
  ...LETTERS.map(([k, s]): Line => [`la ${k}`, `La ${s}…`]), ...VOWELS.map((v): Line => [`con la ${v.toLowerCase()}`, `con la ${v.toLowerCase()}:…`]),
  ...COLORS.map((c) => `${c},`), ...WORDS.map((w) => `${w}.`), ...[...new Set(SYL)].map((s) => `${s}.`),

  // Primaria: frases enteras
  "Cuenta solo las estrellas que se quedaron.", "El pico del signo apunta al número más pequeño.",
  "¿Es par o impar?", "Haz parejas. Si no sobra ninguno, es par; si sobra uno, es impar.",
  "Mira cuánto cambia de un número al siguiente.", "¿Cuántas decenas tiene?", "¿Cuántas unidades tiene?",
  "¿Qué hora marca el reloj?", "La aguja corta marca la hora. Si la larga está en el doce, es en punto. Si está en el seis, es y media.",
  "¿Qué fracción de la barra está pintada?", "Arriba, las pintadas.",
  "¿Cuál es el área del rectángulo?", "¿Cuál es el perímetro del rectángulo?",
  "¿Cuántas quedan?", "¿Cuántos quedan?",
  // Primaria: trozos
  "¿Cuánto es…", "más…", "menos…", "por…", "entre…", "y…", "son…", "da…", "veces.",
  "Empieza en…", "y cuenta…", "Había…", "estrellas y se fueron…", "es mayor, menor o igual que…",
  "decenas y…", "decena y…", "unidades.", "unidad.",
  "Completa el diez primero:…", "son diez, y te quedan…",
  "Primero las decenas:…", "Luego suma…", "Luego resta…", "Cuenta…", "hacia delante desde…", "hacia atrás desde…",
  "es sumar…", "Piensa: ¿qué número por…",
  "Numi tiene…", "conchas y encuentra…", "más. ¿Cuántas tiene ahora?", "En la playa hay…", "cangrejos y se esconden…",
  "Hay…", "peceras con…", "peces cada una. ¿Cuántos peces hay en total?", "Numi reparte…", "conchas entre…", "amigos. ¿Cuántas le tocan a cada uno?",
  "Juntar es sumar:…", "Quitar es restar:…", "Grupos iguales: multiplica…", "Repartir es dividir:…",
  "Abajo van las partes totales:…", "Multiplica el largo por el ancho:…", "Suma los cuatro lados:…",

  // Números
  ...N.map((n) => `${n}.`), ...TENS.map((t) => `${t}.`), "cien.",
  // Del 31 al 99 enteros: suenan más naturales que "cuarenta y" + "siete".
  ...TENS.flatMap((t) => N.slice(1, 10).map((u) => `${t} y ${u}.`)),
];
