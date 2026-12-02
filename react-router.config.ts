import type { Config } from "@react-router/dev/config";

export default {
  appDirectory: "src",
  ssr: false,
  prerender: [
    "/",
    "/download",
    "/community",
    "/docs",
    "/en",
    "/en/download",
    "/en/community",
    "/en/docs",
    "/ja",
    "/ja/download",
    "/ja/community",
    "/ja/docs",
  ],
} satisfies Config;
