import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Letras incluidas en la app (funcionan sin internet).
import "@fontsource/baloo-2/latin-600.css";
import "@fontsource/baloo-2/latin-800.css";
import "@fontsource/nunito/latin-600.css";
import "@fontsource/nunito/latin-800.css";
import "@fontsource/andika/latin-400.css";
import "@fontsource/andika/latin-700.css";
import "../base.css";
import App from "./App";
import { installNativeShell } from "./nativeShell";
import { preloadVoice } from "./voice";

// En Android: botón "atrás" y color de la barra de estado.
installNativeShell();
preloadVoice();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
