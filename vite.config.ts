import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // User site: https://iruka-shokunin.github.io/
  base: "/",
  plugins: [react(), tailwindcss()],
  server: {
    host: "127.0.0.1",
    port: 47321,
    strictPort: true,
  },
  preview: {
    host: "127.0.0.1",
    port: 47321,
    strictPort: true,
  },
});
