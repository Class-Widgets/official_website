import type { Route } from "./+types/community";
import { getLocaleFromPathname } from "../lib/copy";
import { buildAppPageMeta } from "../lib/seo";

export function meta({ location }: Route.MetaArgs) {
  return buildAppPageMeta("community", getLocaleFromPathname(location.pathname));
}

export { default } from "./home";
