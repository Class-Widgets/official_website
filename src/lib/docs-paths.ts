import fs from "node:fs";
import path from "node:path";

export type SiteLocale = "zh" | "en" | "ja";

export type DocRouteEntry = {
  canonicalPath: string;
  availableLocales: SiteLocale[];
  lastmod: string;
};

const LOCALES: readonly SiteLocale[] = ["zh", "en", "ja"];
const SITE_URL = "https://cw.rinlit.cn";

const HREFLANG_MAP: Record<SiteLocale, string> = {
  zh: "zh-CN",
  en: "en",
  ja: "ja",
};

function withLocalePrefix(locale: SiteLocale, canonicalPath: string): string {
  if (locale === "zh") return canonicalPath;
  return canonicalPath === "/" ? `/${locale}` : `/${locale}${canonicalPath}`;
}

function toAbsoluteUrl(routePath: string): string {
  return routePath === "/" ? `${SITE_URL}/` : `${SITE_URL}${routePath}`;
}

function collectMdxFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const files: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectMdxFiles(fullPath));
    } else if (entry.isFile() && /\.mdx$/i.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

function parseDocFile(contentRoot: string, filePath: string): { canonicalPath: string; locale: SiteLocale } {
  const rel = path.relative(contentRoot, filePath).split(path.sep).join("/");
  const localeMatch = rel.match(/\.(en|ja)\.mdx$/i);
  const locale: SiteLocale =
    localeMatch?.[1] === "en" || localeMatch?.[1] === "ja" ? localeMatch[1] : "zh";
  const withoutExt = rel.replace(/(?:\.(?:en|ja))?\.mdx$/i, "");
  const withoutIndex = withoutExt.replace(/(?:^|\/)index$/i, "");
  const canonicalPath = withoutIndex ? `/docs/${withoutIndex}` : "/docs";
  return { canonicalPath, locale };
}

export function getDocRouteEntries(contentRoot = path.resolve("content/docs")): DocRouteEntry[] {
  const files = collectMdxFiles(contentRoot);
  const byPath = new Map<string, { locales: Set<SiteLocale>; mtimeMs: number }>();

  for (const file of files) {
    const { canonicalPath, locale } = parseDocFile(contentRoot, file);
    const stat = fs.statSync(file);
    const existing = byPath.get(canonicalPath);
    if (existing) {
      existing.locales.add(locale);
      existing.mtimeMs = Math.max(existing.mtimeMs, stat.mtimeMs);
    } else {
      byPath.set(canonicalPath, {
        locales: new Set([locale]),
        mtimeMs: stat.mtimeMs,
      });
    }
  }

  return Array.from(byPath.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([canonicalPath, info]) => ({
      canonicalPath,
      availableLocales: LOCALES.filter((lang) => info.locales.has(lang)),
      lastmod: new Date(info.mtimeMs).toISOString().slice(0, 10),
    }));
}

export function getAllPrerenderPaths(contentRoot = path.resolve("content/docs")): string[] {
  const appPaths = ["/", "/download", "/community"];
  const docEntries = getDocRouteEntries(contentRoot);
  const paths: string[] = [];

  for (const locale of LOCALES) {
    for (const appPath of appPaths) {
      paths.push(withLocalePrefix(locale, appPath));
    }
    for (const doc of docEntries) {
      paths.push(withLocalePrefix(locale, doc.canonicalPath));
    }
  }

  return paths;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function buildSitemapXml(contentRoot = path.resolve("content/docs")): string {
  const today = new Date().toISOString().slice(0, 10);
  const appEntries: DocRouteEntry[] = [
    { canonicalPath: "/", availableLocales: [...LOCALES], lastmod: today },
    { canonicalPath: "/download", availableLocales: [...LOCALES], lastmod: today },
    { canonicalPath: "/community", availableLocales: [...LOCALES], lastmod: today },
  ];
  const entries = [...appEntries, ...getDocRouteEntries(contentRoot)];

  const urlNodes: string[] = [];

  for (const entry of entries) {
    const defaultLocale = entry.availableLocales.includes("zh")
      ? "zh"
      : entry.availableLocales[0];

    for (const locale of entry.availableLocales) {
      const loc = toAbsoluteUrl(withLocalePrefix(locale, entry.canonicalPath));
      const alternates = entry.availableLocales.map((altLocale) => {
        const href = toAbsoluteUrl(withLocalePrefix(altLocale, entry.canonicalPath));
        return `    <xhtml:link rel="alternate" hreflang="${HREFLANG_MAP[altLocale]}" href="${escapeXml(href)}" />`;
      });
      if (defaultLocale) {
        const defaultHref = toAbsoluteUrl(withLocalePrefix(defaultLocale, entry.canonicalPath));
        alternates.push(
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(defaultHref)}" />`,
        );
      }

      urlNodes.push(
        [
          "  <url>",
          `    <loc>${escapeXml(loc)}</loc>`,
          `    <lastmod>${entry.lastmod}</lastmod>`,
          ...alternates,
          "  </url>",
        ].join("\n"),
      );
    }
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urlNodes,
    "</urlset>",
    "",
  ].join("\n");
}
