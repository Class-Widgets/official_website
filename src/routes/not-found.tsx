import type { Route } from "./+types/not-found";
import { NotFoundPage } from "../components/not-found-page";
import {
  getLocaleFromPathname,
  stripLocalePrefix,
} from "../lib/copy";
import { SEO_COPY, buildPageMeta } from "../lib/seo";

export function meta({ location }: Route.MetaArgs) {
  const locale = getLocaleFromPathname(location.pathname);
  const seo = SEO_COPY[locale];
  return buildPageMeta({
    locale,
    canonicalPath: stripLocalePrefix(location.pathname),
    title: seo.notFoundTitle,
    description: seo.notFoundDescription,
    noIndex: true,
  });
}

export default function NotFoundRoute() {
  return <NotFoundPage />;
}
