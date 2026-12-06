import type { Route } from "./+types/download";
import { getLocaleFromPathname } from "../lib/copy";
import { buildAppPageMeta } from "../lib/seo";

export function meta({ location }: Route.MetaArgs) {
  return buildAppPageMeta("download", getLocaleFromPathname(location.pathname));
}

export { default } from "./home";
