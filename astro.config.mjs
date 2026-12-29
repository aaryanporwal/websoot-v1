import { defineConfig } from "astro/config";
import react from "@astrojs/react";

export default defineConfig({
  site: "https://aaryan.cc",
  integrations: [react()],
  image: {
    layout: "constrained",
  },
  vite: {
    build: {
      target: "es2022",
    },
  },
});
