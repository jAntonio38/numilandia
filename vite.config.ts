import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Misma estructura que JJMusik: app/, components/, helpers/, static/.
export default defineConfig({
  plugins: [react()],
  publicDir: "static",
  base: "./",
  build: { outDir: "dist", sourcemap: false },
});
