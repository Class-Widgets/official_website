import fs from "node:fs";
import path from "node:path";
import type { Config } from "@react-router/dev/config";
import { getBadgeVariants } from "./src/lib/download-badge";
import { buildSitemapXml, getAllPrerenderPaths } from "./src/lib/docs-paths";

export default {
  appDirectory: "src",
  ssr: false,
  prerender: {
    paths: () => [
      ...getAllPrerenderPaths(),
      ...getBadgeVariants().map((variant) => `/downloadbadge/${variant}.svg`),
    ],
    concurrency: 4,
  },
  buildEnd: async ({ reactRouterConfig }) => {
    const clientDir = path.join(reactRouterConfig.buildDirectory, "client");
    if (!fs.existsSync(clientDir)) return;
    const spaFallback = path.join(clientDir, "__spa-fallback.html");
    if (fs.existsSync(spaFallback)) {
      fs.copyFileSync(spaFallback, path.join(clientDir, "404.html"));
    }
    fs.writeFileSync(
      path.join(clientDir, "sitemap.xml"),
      buildSitemapXml(),
      "utf8",
    );
  },
} satisfies Config;
