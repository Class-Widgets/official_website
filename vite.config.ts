import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { fumadocsMdx } from "fumadocs-mdx/vite";
import { defineConfig } from "vite";

export default defineConfig({
  publicDir: "public",
  plugins: [fumadocsMdx(), tailwindcss(), reactRouter()],
  server: {
    host: true,
  },
  resolve: {
    tsconfigPaths: true,
  },
});
