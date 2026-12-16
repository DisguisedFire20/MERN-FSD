
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const BACKEND = "https://mern-fsd-xxod.onrender.com";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: BACKEND,
        changeOrigin: true,
      },
    },
  },
});
