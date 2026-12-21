# Numilandia

Juego para que los niños aprendan, con dos apartados y un mapa de islas en cada uno:

- **Preescolar (3 a 5 años)**: contar, más y menos, números, vocales, primera letra, palmadas
  (contar sílabas), formas, sílabas, tamaños y patrones. Todo con dibujos y voz, casi sin leer.
- **Primaria (6 a 11 años)**: sumas y restas hasta 10, mayor o menor, series, sumas hasta 20,
  sumas y restas hasta 100, tablas de multiplicar, división y fracciones.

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

En Android la app usa el motor de voz del teléfono (plugin `@capacitor-community/text-to-speech`),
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
- `app/voice.ts`: la voz. `app/sound.ts`: los sonidos. `app/nativeShell.ts`: el botón "atrás".
- `assets/`: el icono y la pantalla de inicio. Si cambian, regenera los de Android con:

```bash
npx capacitor-assets generate --android --iconBackgroundColor '#1d8fd8' --iconBackgroundColorDark '#0b2848' --splashBackgroundColor '#1d8fd8' --splashBackgroundColorDark '#0b2848'
```
