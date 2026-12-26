# Numilandia

Juego para que los niños aprendan, con dos apartados y un mapa de islas en cada uno:

- **Preescolar (3 a 5 años)**, 21 islas por edades. 3 años: contar, colores, pareja de colores, vocales,
  más y menos, tamaños. 4 años: formas, figuras de colores, sombras, primera letra, números, palmadas,
  qué sigue, patrones. 5 años: mezclar colores, color y forma, cuántos lados, sílabas, primera sílaba,
  juntar y contar hasta 10. Todo con dibujos y voz, casi sin leer.
- **Primaria (6 a 11 años)**, 19 islas por grados. 1.º y 2.º: sumas, restas, mayor o menor, par o impar,
  series, decenas, sumas hasta 20, el reloj, grupos iguales. 3.º y 4.º: hasta 100, tablas, qué número
  falta, problemas de multiplicar, división, problemas. 5.º y 6.º: por 10 y por 100, multiplicar grande,
  fracciones, área y perímetro.
- **Bosque de las letras (4 a 6 años)**: letras y sus nombres, mayúsculas y minúsculas, primera letra,
  encontrar el dibujo, unir sílabas y el abecedario.
- **Mercado de Numi (6 a 11 años)**: precios, monedas, billetes, ¿me alcanza?, el cambio, medir con la
  regla, los días y los meses.
- **Las tablas (7 a 11 años)**: una isla por tabla del 1 al 10 (primero las fáciles) y todas mezcladas.
  Cada tabla se puede ver y escuchar antes de practicarla. Todas están abiertas.

La primera isla de cada edad está siempre abierta; las demás se abren al ganar estrellas en la anterior.

**Perfiles y guías.** Al empezar se elige si es niño o niña (su guía será Leo o Mía), la edad y un
nombre opcional. Cada niño tiene su progreso (`helpers/profiles.ts`, `helpers/progress.ts`). Los guías
(`helpers/guides.tsx`) hablan con voces grabadas de ElevenLabs: «Lulu» para Mía y «Chuysito» para Leo
(frases «@mia/…» y «@leo/…» en `static/voz/clips.json`; las preguntas las sigue leyendo Ximena). Las tablas («Escuchar la tabla») las lee el guía con frases enteras (`@mia/7x8`, `@leo/t7`…).

**Premios y modos.** Estampas del álbum y Numi que crece con las estrellas (`helpers/rewards.ts`,
`components/Album.tsx`, `components/NumiGrow.tsx`), y el reto relámpago (`components/Rush.tsx`).

**Para familias y docentes** se abre tocando el logo, con un candado (una multiplicación):
`components/Family.tsx`.

Numi, el personaje, lee cada pregunta en voz alta, celebra los aciertos y da pistas cuando hay un
error. Las estrellas de cada isla abren la siguiente. En "Para familias y docentes" se ven los
aciertos por isla y se pueden abrir todas las islas. El progreso se guarda solo en el teléfono.

Hecho con React + Vite y Capacitor para Android, la misma base que JJMusik.

## Descargar el APK

Cada cambio en la rama `main` compila un APK automáticamente y lo publica en **Releases**.
Desde el móvil (el repositorio es público, no hace falta iniciar sesión):

1. Toca este enlace: **[Descargar Numilandia.apk](https://github.com/jAntonio38/numilandia/releases/latest/download/Numilandia.apk)**
   (o entra en **Releases → Numilandia (versión N) → Assets → Numilandia.apk**).
2. Cuando termine la descarga, ábrelo y permite "instalar apps de origen desconocido" si te lo pide.
3. Para actualizar, descarga e instala de nuevo: se instala encima y conserva el progreso.

### Avisos de versión nueva

Al abrir la app, se mira en GitHub (como mucho cada 6 horas) si la última versión publicada
tiene un número mayor que el de la app. Si lo tiene, en la pantalla de inicio sale un aviso con
**Descargar** y **Ahora no** (se esconde un día). Nunca sale a mitad de una partida. En
**Para familias y docentes** están el número de versión, el botón **Buscar actualizaciones**
y las novedades.

- El número de versión es el de la compilación en GitHub Actions (`GITHUB_RUN_NUMBER`), y
  GitHub lo lee del título de la versión publicada: "Numilandia (versión N)".
- Para anotar las novedades de una versión, añade una entrada arriba de `CHANGELOG` en
  `app/version.ts` con el número que tendrá la próxima compilación.
- Necesita que el repositorio sea público: con un repositorio privado GitHub no responde a
  la app, y el aviso no sale (no da error, simplemente no avisa).

Es un APK de prueba (debug): sirve para instalarlo y probarlo, no para subirlo a Google Play.

### La firma del APK

Para que cada versión se instale encima de la anterior, el APK se firma siempre con la misma
clave, guardada en los secretos del repositorio `NUMI_FIRMA` (el archivo .jks en base64) y
`NUMI_FIRMA_CLAVE`. Sin esos secretos se compila igual, con una firma de prueba que cambia, y
habría que desinstalar antes de instalar cada versión nueva.

## La voz

La app trae una voz grabada (Ximena, de ElevenLabs) en `static/voz/`: unos 330 trozos cortos
(frases, fragmentos, palabras, sílabas y números del 0 al 100) que `app/speechPlan.ts` junta para
decir cualquier frase del juego con el menor número de trozos posible.

- `app/voiceLines.ts`: la lista de trozos y lo que dice cada uno.
- `npx tsx scripts/voice-coverage.ts`: comprueba que todas las frases que dice el juego se pueden
  armar con los trozos (debe decir "0 sin cubrir").
- `npx tsx scripts/voice-batches.ts`: reparte los trozos en tandas de menos de 1000 letras para
  grabarlas (`scripts/voz/tandas.json`).
- `npx tsx scripts/voice-cut.ts <tanda> <archivo.mp3> [--write]`: corta la grabación de una tanda
  por los silencios y guarda los trozos y `static/voz/clips.json`.

Si a una frase le faltara algún trozo, se usa la voz del teléfono:
en Android el motor de voz del teléfono (plugin `@capacitor-community/text-to-speech`),
en español de México si está disponible y si no en otro español. Si el teléfono no tiene voz en
español, la app lo avisa: se activa en **Ajustes → Idioma → Salida de texto a voz**.
En el navegador usa la voz del propio navegador.

## Trabajar en el ordenador

```bash
npm install
npm run dev        # abre el juego en el navegador
npm run typecheck  # revisa el código
npm run build      # genera la web en dist/
```

Para compilar el APK en local hacen falta Node 24, Java 21 y Android Studio:

```bash
npm run android:sync
npx cap open android
```

## Dónde está cada cosa

- `helpers/questions.tsx`: las islas de cada apartado y cómo se crea cada pregunta.
  Para añadir una isla: un generador nuevo en `PRE` o `PRI` y una entrada en `SECTIONS`.
- `helpers/drawings.tsx`: Numi, peces, estrellas de mar, formas y los dibujos de las palabras.
- `app/App.tsx`: el recorrido del juego (inicio, mapa, partida, final) y las estrellas.
- `app/updates.ts` y `app/version.ts`: avisos de versión nueva y novedades.
- `components/JJStudio.tsx` y `JJStudio.css`: el sello de JJ Studio (presentación al abrir y tarjeta de «Acerca de»).
  Son los mismos archivos en todas las apps de JJ Studio: para una app nueva, cópialos tal cual.
- `app/voice.ts`: la voz. `app/sound.ts`: los sonidos. `app/nativeShell.ts`: el botón "atrás".
- `assets/`: el icono y la pantalla de inicio. Si cambian, regenera los de Android con:

```bash
npx capacitor-assets generate --android --iconBackgroundColor '#1d8fd8' --iconBackgroundColorDark '#0b2848' --splashBackgroundColor '#1d8fd8' --splashBackgroundColorDark '#0b2848'
```
