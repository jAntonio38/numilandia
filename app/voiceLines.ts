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

  // Versión 7: más colores y formas, multiplicar y las tablas
  "naranja,", "morado,", "café,", "roja,", "amarilla,", "morada,",
  "Toca…", "Busca…", "Toca el color…", "Busca el color…", "Toca la figura de color…",
  "el círculo.", "el cuadrado.", "el triángulo.", "la estrella.", "el corazón.", "el rectángulo.", "el óvalo.", "el rombo.", "el pentágono.", "el hexágono.",
  "Toca el pez del mismo color que la pelota.", "Busca el pez del color de la pelota.",
  "¿De quién es esta sombra? Toca la figura igual.", "Fíjate en la forma de la sombra: sus puntas y sus lados.",
  "Si mezclas…", "¿qué color sale?", "hacen…", "Imagina que mezclas las dos pinturas con un pincel.",
  "Fíjate en dos cosas: la forma y el color.", "¿Cuántos lados tiene…", "Pasa el dedo por cada lado y cuenta.",
  "grupos de…", "peces. ¿Cuántos peces hay?", "Suma…", "vez.",
  "¿Qué número falta?", "por qué número da…", "Cuenta de…", "en…", "hasta llegar a…",
  "En la tabla del…", "se suma…", "cada vez.", "La tabla del…",
  "Separa…", "Multiplica cada parte por…", "y súmalas.",
  "Por diez: escribe el número y agrega un cero al final.", "Por cien: escribe el número y agrega dos ceros al final.",
  "Cada caja tiene…", "lápices. ¿Cuántos lápices hay en…", "cajas?",
  "Un pulpo tiene ocho brazos. ¿Cuántos brazos tienen…", "pulpos?",
  "Una semana tiene siete días. ¿Cuántos días hay en…", "semanas?",
  "Una mesa tiene cuatro patas. ¿Cuántas patas tienen…", "mesas?",
  "Numi compra…", "paletas de…", "pesos. ¿Cuánto paga?",

  // Gran actualización: bienvenida, letras, mercado e islas nuevas
  "¿Eres niño o niña?", "¿Cuántos años tienes?",
  "Toca la letra…", "Busca la letra…", "Es la letra…",
  "eme.", "ene.", "de.", "ce.", "efe.", "erre.", "ge.", "ele.", "ese.",
  ...VOWELS.map((v) => `Es la vocal ${v}.`),
  "¿Cuál es la misma letra, pero minúscula?", "Busca la misma letra, pero pequeña.",
  "¿Con qué letra empieza?", "Toca el dibujo de:…", "¿Qué palabra es?", "Dilas juntas:…",
  "¿Qué letra sigue?", "Di el abecedario en voz alta desde el principio.",
  "¿Qué número va antes del…", "Cuenta hacia atrás desde el…",
  "¿Cuál cuesta más?", "¿Cuál cuesta menos?", "Compara los dos precios:…",
  "¿Cuánto dinero hay?", "Suma las monedas: primero las más grandes.", "Primero suma los billetes y luego las monedas.",
  "Tienes…", "pesos. El juguete cuesta…", "pesos. ¿Te alcanza?", "Te alcanza si tienes igual o más dinero de lo que cuesta.",
  "Pagas con…", "pesos algo que cuesta…", "¿Cuánto te dan de cambio?", "El cambio es lo que sobra:…",
  "¿Cuánto mide el lápiz?", "Mira en qué número de la regla termina la punta. El lápiz empieza en el cero.",
  "¿Qué día va después del…", "¿Qué día va antes del…",
  "Di los días en orden: lunes, martes, miércoles, jueves, viernes, sábado y domingo.",
  "lunes.", "martes.", "miércoles.", "jueves.", "viernes.", "sábado.", "domingo.",
  "¿Qué mes va después de…", "Di los meses en orden, desde enero hasta diciembre.",
  "enero.", "febrero.", "marzo.", "abril.", "mayo.", "junio.", "julio.", "agosto.", "septiembre.", "octubre.", "noviembre.", "diciembre.",
  "Redondea…", "a la decena más cercana.", "está entre…", "Mira las unidades: si son cinco o más, sube. Si son menos, baja.",
  "¿Qué número romano es este?",
  "I vale uno, V vale cinco, X vale diez y L vale cincuenta. Si una letra menor va antes de una mayor, se resta.",

  // Números
  ...N.map((n) => `${n}.`), ...TENS.map((t) => `${t}.`), "cien.",
  // Del 31 al 99 enteros: suenan más naturales que "cuarenta y" + "siete".
  ...TENS.flatMap((t) => N.slice(1, 10).map((u) => `${t} y ${u}.`)),
];
