import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr"; //
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), svgr(), tailwindcss()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
  test: {
    globals: true, // Erlaubt describe, test, expect ohne Import
    environment: "jsdom", // Simuliert den Browser
    setupFiles: "./src/tests/setup.ts", // Lädt globale Test-Einstellungen
  },
});
