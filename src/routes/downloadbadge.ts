import type { Route } from "./+types/downloadbadge";
import {
  getBadgeSvg,
  parseBadgeVariant,
} from "../lib/download-badge";

export function loader({ request, params }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const variant = parseBadgeVariant(params.variant, url.searchParams);

  return new Response(getBadgeSvg(variant), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
