import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { fumadocsMdx } from "fumadocs-mdx/vite";
import { defineConfig } from "vite";
import { remarkInclude } from "fumadocs-core/mdx-plugins/remark-include";

export default defineConfig({
  publicDir: "public",
  plugins: [
    fumadocsMdx({
      globalOptions: {
        mdxOptions: {
          remarkCodeTabOptions: { parseMdx: true },
          remarkPlugins: (plugins) => [remarkInclude, ...plugins],
        },
      },
    }),
    tailwindcss(),
    reactRouter(),
  ],
  server: {
    host: true,
  },
  resolve: {
    tsconfigPaths: true,
  },
});
