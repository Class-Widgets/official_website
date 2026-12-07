import darkEn from "../assets/badge/dark-en.svg?raw";
import darkJa from "../assets/badge/dark-ja.svg?raw";
import darkZh from "../assets/badge/dark-zh.svg?raw";
import lightEn from "../assets/badge/light-en.svg?raw";
import lightJa from "../assets/badge/light-ja.svg?raw";
import lightZh from "../assets/badge/light-zh.svg?raw";

export const BADGE_LOCALES = ["zh", "en", "ja"] as const;
export const BADGE_THEMES = ["light", "dark"] as const;

export type BadgeLocale = (typeof BADGE_LOCALES)[number];
export type BadgeTheme = (typeof BADGE_THEMES)[number];

export const BADGE_SVGS: Record<BadgeTheme, Record<BadgeLocale, string>> = {
  light: { zh: lightZh, en: lightEn, ja: lightJa },
  dark: { zh: darkZh, en: darkEn, ja: darkJa },
};

export function normalizeBadgeLocale(value: string | null | undefined): BadgeLocale {
  return value === "en" || value === "ja" ? value : "zh";
}

export function normalizeBadgeTheme(value: string | null | undefined): BadgeTheme {
  return value === "dark" ? "dark" : "light";
}

export type BadgeOptions = { theme: BadgeTheme; locale: BadgeLocale };

export function getBadgeVariants(): string[] {
  return BADGE_THEMES.flatMap((theme) =>
    BADGE_LOCALES.map((locale) => `${theme}-${locale}`),
  );
}

export function parseBadgeVariant(
  variant: string | undefined,
  searchParams: URLSearchParams,
): BadgeOptions {
  const match = variant
    ?.replace(/\.svg$/i, "")
    .match(/^(light|dark)-(zh|en|ja)$/i);
  if (match) {
    return {
      theme: normalizeBadgeTheme(match[1].toLowerCase()),
      locale: normalizeBadgeLocale(match[2].toLowerCase()),
    };
  }
  return {
    theme: normalizeBadgeTheme(searchParams.get("theme")),
    locale: normalizeBadgeLocale(searchParams.get("lang")),
  };
}

export function getBadgeSvg(options: BadgeOptions): string {
  return BADGE_SVGS[options.theme][options.locale];
}
