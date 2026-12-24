import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],

  server: {
    proxy: {
      "/api": {
        target: "http://localhost:8080/englishmate-backend-1.0-SNAPSHOT",
        changeOrigin: true,
      },
    },
  },
});