import { defineConfig } from "astro/config";
import react from "@astrojs/react";

export default defineConfig({
  site: "https://aaryan.cc",
  integrations: [react()],
  image: {
    layout: "constrained",
    // Scrapbook post images are optimized at build time (src/pages/scrapbook.astro).
    remotePatterns: [
      { protocol: "https", hostname: "scrapbook.hackclub-assets.com" },
    ],
  },
  vite: {
    build: {
      target: "es2022",
    },
  },
});
