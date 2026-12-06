import type { MetaDescriptor } from "react-router";
import { localePath, type Locale } from "./copy";

export const SITE_URL = "https://cw.rinlit.cn";
export const SITE_NAME = "Class Widgets 2";
export const REPOSITORY_URL = "https://github.com/RinLit-233-shiroko/Class-Widgets-2";
export const PLAZA_URL = "https://plaza.cw.rinlit.cn/";

export const SOFTWARE_SCREENSHOTS = [
  "/images/design/feature-mini.png",
  "/images/design/feature-swap.png",
  "/images/design/highlight-design.png",
  "/images/design/highlight-editor.png",
] as const;

const ALL_LOCALES: readonly Locale[] = ["zh", "en", "ja"];

const HREFLANG_MAP: Record<Locale, string> = {
  zh: "zh-CN",
  en: "en",
  ja: "ja",
};

const OG_LOCALE_MAP: Record<Locale, string> = {
  zh: "zh_CN",
  en: "en_US",
  ja: "ja_JP",
};

const OG_IMAGES: Record<Locale, { path: string; alt: string }> = {
  zh: {
    path: "/images/og-zh.png",
    alt: "Class Widgets 2 · 课程表的终极形态",
  },
  en: {
    path: "/images/og-en.png",
    alt: "Class Widgets 2 · The Ultimate Timetable",
  },
  ja: {
    path: "/images/og-ja.png",
    alt: "Class Widgets 2 · 時間割、その究極形。",
  },
};

type PageSeo = {
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
};

type LocaleSeoCopy = {
  home: PageSeo;
  download: PageSeo;
  community: PageSeo;
  docsSuffix: string;
  docsFallbackDescription: string;
  notFoundTitle: string;
  notFoundDescription: string;
  keywords: string;
  featureList: string[];
};

export const SEO_COPY: Record<Locale, LocaleSeoCopy> = {
  zh: {
    home: {
      title: "Class Widgets 2 · 课程表的终极形态",
      description:
        "Class Widgets 2 是一款美观易用、可高度自定义的开源桌面课程表小组件，支持 Windows、macOS 与 Linux，内置课程表编辑器、灵动通知、主题与插件广场。",
      ogDescription:
        "重新认识课程表。美观易用的桌面课程表小组件，支持时间线编辑、灵活调休换课、灵动通知、主题美化与插件扩展。",
    },
    download: {
      title: "下载 Class Widgets 2 · 获取桌面课程表应用",
      description:
        "免费下载 Class Widgets 2 桌面课表应用，支持 Windows、macOS（Apple 芯片 / Intel）与 Linux，提供正式版、预览版及便携版。",
    },
    community: {
      title: "交流社区 · Class Widgets 2",
      description:
        "加入 Class Widgets 2 官方 QQ 群、Discord 社区与 GitHub 讨论区，分享桌面搭配、交流使用心得与插件开发经验。",
    },
    docsSuffix: "Class Widgets 2 教程文档",
    docsFallbackDescription:
      "Class Widgets 2 官方教程与开发文档，涵盖安装指南、课程表配置、插件开发 SDK API 与主题制作。",
    notFoundTitle: "页面未找到 · Class Widgets 2",
    notFoundDescription: "你访问的页面不存在或已被移动。",
    keywords:
      "Class Widgets,Class Widgets 2,桌面课程表,桌面课表,课程表软件,电子课表,教学进度,课表小组件,插件广场",
    featureList: [
      "实时显示当前活动、倒计时与即将进行的课程",
      "内置时间线、课程表与科目编辑器，支持日历导入",
      "浮窗、迷你模式、调休与灵活换课",
      "灵动通知系统与崩溃智能检测",
      "内置 5 款主题并支持插件广场一站式扩展",
    ],
  },
  en: {
    home: {
      title: "Class Widgets 2 · The Ultimate Timetable",
      description:
        "Free, open-source desktop timetable widgets for Windows, macOS, and Linux, with a redesigned editor, dynamic notifications, built-in themes, and plugins.",
      ogDescription:
        "Evolved desktop timetable. Real-time lesson widgets, Schedule Editor, flexible class swaps, dynamic notifications, themes, and plugins.",
    },
    download: {
      title: "Download Class Widgets 2 · Desktop Timetable App",
      description:
        "Download Class Widgets 2 for Windows, macOS (Apple silicon / Intel), and Linux. Free stable and preview releases, plus a portable build.",
    },
    community: {
      title: "Community · Class Widgets 2",
      description:
        "Join the Class Widgets 2 community on QQ, Discord, and GitHub Discussions to share desktop setups, tips, and plugin development.",
    },
    docsSuffix: "Class Widgets 2 Docs",
    docsFallbackDescription:
      "Official Class Widgets 2 user guides and developer documentation covering installation, timetable setup, plugins, and themes.",
    notFoundTitle: "Page Not Found · Class Widgets 2",
    notFoundDescription: "The page you requested could not be found.",
    keywords:
      "Class Widgets,Class Widgets 2,desktop timetable,class schedule widget,timetable app,student schedule,open source",
    featureList: [
      "Real-time desktop widgets for current activity, countdown, and upcoming classes",
      "Redesigned Schedule Editor with calendar file import",
      "Floating widgets, Mini Mode, Reschedule Day, and Class Swap",
      "Dynamic notifications and smart crash diagnostics",
      "Five built-in themes and Plugin Plaza extensions",
    ],
  },
  ja: {
    home: {
      title: "Class Widgets 2 · 時間割、その究極形。",
      description:
        "Class Widgets 2 は Windows・macOS・Linux 対応のオープンソース時間割ウィジェット。時間割エディター、ダイナミック通知、テーマ、プラグインプラザを備えています。",
      ogDescription:
        "進化した時間割。リアルタイムの授業ウィジェット、時間割エディター、振替日や授業の振替、ダイナミック通知、テーマとプラグインに対応。",
    },
    download: {
      title: "Class Widgets 2 をダウンロード · デスクトップ時間割",
      description:
        "Windows・macOS（Apple シリコン / Intel）・Linux 向け Class Widgets 2 を無料ダウンロード。安定版とプレビュー版を用意しています。",
    },
    community: {
      title: "コミュニティ · Class Widgets 2",
      description:
        "Class Widgets 2 の QQ グループ、Discord、GitHub Discussions に参加して、デスクトップ設定やプラグイン開発の情報を共有しましょう。",
    },
    docsSuffix: "Class Widgets 2 ドキュメント",
    docsFallbackDescription:
      "Class Widgets 2 公式ユーザーガイドおよびプラグイン・テーマ開発者向けドキュメント。",
    notFoundTitle: "ページが見つかりません · Class Widgets 2",
    notFoundDescription: "お探しのページは見つかりませんでした。",
    keywords:
      "Class Widgets,Class Widgets 2,デスクトップ時間割,時間割アプリ,授業スケジュール,ウィジェット",
    featureList: [
      "現在のアクティビティや終了まであと、今後の授業をリアルタイム表示",
      "タイムラインとカレンダーインポート対応の時間割エディター",
      "フローティングウィジェット、ミニモード、振替日と授業の振替",
      "ダイナミック通知システムとスマート問題検出",
      "5 つの内蔵テーマとプラグインプラザによる拡張",
    ],
  },
};

export type AppRouteKey = "home" | "download" | "community";

const APP_ROUTE_PATHS: Record<AppRouteKey, string> = {
  home: "/",
  download: "/download",
  community: "/community",
};

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? `${SITE_URL}/` : `${SITE_URL}${normalized}`;
}

function buildAlternateLinks(
  canonicalPath: string,
  availableLocales: readonly Locale[],
): MetaDescriptor[] {
  const links: MetaDescriptor[] = availableLocales.map((lang) => ({
    tagName: "link",
    rel: "alternate",
    hrefLang: HREFLANG_MAP[lang],
    href: absoluteUrl(localePath(lang, canonicalPath)),
  }));
  const defaultLocale = availableLocales.includes("zh") ? "zh" : availableLocales[0];
  if (defaultLocale) {
    links.push({
      tagName: "link",
      rel: "alternate",
      hrefLang: "x-default",
      href: absoluteUrl(localePath(defaultLocale, canonicalPath)),
    });
  }
  return links;
}

type BuildMetaInput = {
  locale: Locale;
  canonicalPath: string;
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
  type?: "website" | "article";
  availableLocales?: readonly Locale[];
  noIndex?: boolean;
  jsonLd?: Record<string, unknown>;
};

export function buildPageMeta({
  locale,
  canonicalPath,
  title,
  description,
  ogTitle,
  ogDescription,
  type = "website",
  availableLocales = ALL_LOCALES,
  noIndex = false,
  jsonLd,
}: BuildMetaInput): MetaDescriptor[] {
  const copy = SEO_COPY[locale];
  const ogImage = OG_IMAGES[locale];
  const ogImageUrl = absoluteUrl(ogImage.path);
  const effectiveUrl = noIndex
    ? absoluteUrl(canonicalPath)
    : absoluteUrl(localePath(locale, canonicalPath));
  const resolvedOgTitle = ogTitle ?? title;
  const resolvedOgDescription = ogDescription ?? description;

  const descriptors: MetaDescriptor[] = [
    { title },
    { name: "description", content: description },
    { name: "keywords", content: copy.keywords },
    {
      name: "robots",
      content: noIndex
        ? "noindex, follow"
        : "index, follow, max-image-preview:large, max-snippet:-1",
    },
    { tagName: "link", rel: "canonical", href: effectiveUrl },
    ...buildAlternateLinks(canonicalPath, availableLocales),
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:type", content: type },
    { property: "og:locale", content: OG_LOCALE_MAP[locale] },
    ...availableLocales
      .filter((lang) => lang !== locale)
      .map((lang) => ({
        property: "og:locale:alternate",
        content: OG_LOCALE_MAP[lang],
      })),
    { property: "og:title", content: resolvedOgTitle },
    { property: "og:description", content: resolvedOgDescription },
    { property: "og:url", content: effectiveUrl },
    { property: "og:image", content: ogImageUrl },
    { property: "og:image:type", content: "image/png" },
    { property: "og:image:width", content: "1280" },
    { property: "og:image:height", content: "720" },
    { property: "og:image:alt", content: ogImage.alt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: resolvedOgTitle },
    { name: "twitter:description", content: resolvedOgDescription },
    { name: "twitter:image", content: ogImageUrl },
    { name: "twitter:image:alt", content: ogImage.alt },
  ];

  if (jsonLd) {
    descriptors.push({ "script:ld+json": jsonLd });
  }

  return descriptors;
}

export function buildSoftwareJsonLd(locale: Locale, pageUrl: string): Record<string, unknown> {
  const copy = SEO_COPY[locale];
  const ogImage = OG_IMAGES[locale];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: ["Class Widgets", "CW2"],
        inLanguage: ["zh-CN", "en", "ja"],
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE_URL}/#software`,
        name: SITE_NAME,
        alternateName: "Class Widgets",
        url: pageUrl,
        downloadUrl: absoluteUrl(localePath(locale, "/download")),
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Windows 10, Windows 11, macOS, Linux",
        softwareVersion: "2.0",
        inLanguage: HREFLANG_MAP[locale],
        description: copy.home.description,
        image: absoluteUrl(ogImage.path),
        screenshot: SOFTWARE_SCREENSHOTS.map((src) => absoluteUrl(src)),
        featureList: copy.featureList,
        license: "https://github.com/RinLit-233-shiroko/Class-Widgets-2/blob/main/LICENSE",
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "CNY",
        },
        author: {
          "@type": "Person",
          name: "RinLit",
          url: "https://github.com/RinLit-233-shiroko",
        },
        sameAs: [REPOSITORY_URL, PLAZA_URL],
      },
    ],
  };
}

export function buildAppPageMeta(routeKey: AppRouteKey, locale: Locale): MetaDescriptor[] {
  const copy = SEO_COPY[locale];
  const page = copy[routeKey];
  const canonicalPath = APP_ROUTE_PATHS[routeKey];
  const pageUrl = absoluteUrl(localePath(locale, canonicalPath));

  return buildPageMeta({
    locale,
    canonicalPath,
    title: page.title,
    description: page.description,
    ogTitle: page.ogTitle,
    ogDescription: page.ogDescription,
    type: "website",
    availableLocales: ALL_LOCALES,
    jsonLd: buildSoftwareJsonLd(locale, pageUrl),
  });
}

export function buildDocsJsonLd({
  locale,
  url,
  title,
  description,
  breadcrumbs,
}: {
  locale: Locale;
  url: string;
  title: string;
  description: string;
  breadcrumbs: Array<{ name: string; href?: string }>;
}): Record<string, unknown> {
  const ogImage = OG_IMAGES[locale];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        headline: title,
        description,
        url,
        inLanguage: HREFLANG_MAP[locale],
        image: absoluteUrl(ogImage.path),
        author: {
          "@type": "Person",
          name: "RinLit",
          url: "https://github.com/RinLit-233-shiroko",
        },
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          url: `${SITE_URL}/`,
          logo: {
            "@type": "ImageObject",
            url: absoluteUrl("/images/design/logo.png"),
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.name,
          ...(crumb.href ? { item: absoluteUrl(crumb.href) } : {}),
        })),
      },
    ],
  };
}

