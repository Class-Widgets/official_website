import { defineI18n } from "fumadocs-core/i18n";

export const i18n = defineI18n({
  defaultLanguage: "zh",
  languages: ["zh", "en", "ja"],
  hideLocale: "always",
  parser: "dot",
  fallbackLanguage: "zh",
});
