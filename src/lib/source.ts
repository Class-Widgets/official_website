import { loader } from "fumadocs-core/source";
import { docs } from "./docs-collection";
import { i18n } from "./i18n";

export const source = loader({
  baseUrl: "/docs",
  source: docs.toFumadocsSource(),
  i18n,
});
