import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight, Clock, List, Menu } from "lucide-react";
import { AnchorProvider, TOCItem, type TOCItemType } from "fumadocs-core/toc";
import { findNeighbour } from "fumadocs-core/page-tree";
import { Link, isRouteErrorResponse, useLoaderData, useRouteError } from "react-router";
import type { Route } from "./+types/docs";
import { NotFoundPage } from "../components/not-found-page";
import { SiteLayout } from "../components/site-layout";
import { useLenis } from "../components/smooth-scroll";
import { Art } from "../components/ui/controls";
import { Dropdown } from "../components/ui/dropdown";
import { defaultDocsComponents } from "../components/docs/mdx-components";
import { DocsPageFooter } from "../components/docs/docs-page-footer";
import { TranslationNotice } from "../components/docs/translation-notice";
import { getPageCards, PageCardsProvider } from "../components/docs/page-cards";
import { docs } from "../lib/docs-collection";
import { getLocaleFromPathname, localePath, stripLocalePrefix, type Locale } from "../lib/copy";
import { source } from "../lib/source";
import { estimateReadingMinutes } from "../lib/reading-time";
import { SEO_COPY, absoluteUrl, buildDocsJsonLd, buildPageMeta } from "../lib/seo";

const docsCopy = {
  zh: {
    brand: "教程",
    navigation: "教程导航",
    openNavigation: "打开教程导航",
    pages: "教程页面",
    onThisPage: "本页目录",
    expand: "展开",
    collapse: "收起",
  },
  en: {
    brand: "Tutorials",
    navigation: "Tutorial navigation",
    openNavigation: "Open tutorial navigation",
    pages: "Tutorial pages",
    onThisPage: "On this page",
    expand: "Expand",
    collapse: "Collapse",
  },
  ja: {
    brand: "チュートリアル",
    navigation: "チュートリアルナビゲーション",
    openNavigation: "チュートリアルナビゲーションを開く",
    pages: "チュートリアルページ",
    onThisPage: "このページの内容",
    expand: "展開",
    collapse: "折りたたむ",
  },
} satisfies Record<Locale, Record<string, string>>;

function withLocale(url: string, locale: Locale) {
  if (!url.startsWith("/") || url.startsWith("//")) return url;
  return localePath(locale, url);
}

function readingTimeText(locale: Locale, minutes: number) {
  if (locale === "en") return `${minutes} min read`;
  if (locale === "ja") return `約 ${minutes} 分`;
  return `预计阅读 ${minutes} 分钟`;
}

type DocsLoaderArgs = Pick<Route.LoaderArgs, "params" | "request">;

const ALL_LOCALES: readonly Locale[] = ["zh", "en", "ja"];

function isLocalizedFile(filePath: string, locale: Locale): boolean {
  if (locale === "zh") return !/\.(en|ja)\.mdx?$/i.test(filePath);
  return new RegExp(`\\.${locale}\\.mdx?$`, "i").test(filePath);
}

function findLocalizedPage(canonicalPath: string, locale: Locale) {
  const segments = canonicalPath.split("/").filter(Boolean);
  for (let length = segments.length; length >= 1; length -= 1) {
    const candidate = `/${segments.slice(0, length).join("/")}`;
    const localizedPage = source.getPageByUrl(candidate, locale);
    if (localizedPage && isLocalizedFile(localizedPage.path, locale)) {
      return candidate;
    }
  }
  return undefined;
}

function buildLocaleTargets(canonicalPath: string): Record<Locale, string> {
  return Object.fromEntries(
    ALL_LOCALES.map((lang) => {
      const target = findLocalizedPage(canonicalPath, lang);
      return [lang, target ? localePath(lang, target) : localePath(lang, "/docs")];
    }),
  ) as Record<Locale, string>;
}

function loadDocs({ params, request }: DocsLoaderArgs) {
  const slugs = (params["*"] ?? "").split("/").filter(Boolean);
  const pathname = new URL(request.url).pathname;
  const locale = getLocaleFromPathname(pathname);
  const canonicalPath = stripLocalePrefix(pathname);
  const page =
    source.getPageByUrl(canonicalPath, locale) ?? source.getPage(slugs, { language: locale });

  if (!page) {
    throw new Response("Not Found", { status: 404 });
  }

  const tree = source.getPageTree(locale);
  const availableLocales = ALL_LOCALES.filter((lang) => {
    const localizedPage = source.getPageByUrl(page.url, lang);
    return localizedPage ? isLocalizedFile(localizedPage.path, lang) : false;
  });
  const normalizedLocales: Locale[] = availableLocales.length ? availableLocales : ["zh"];
  const isFallback = !normalizedLocales.includes(locale);
  const trail =
    stripLocalePrefix(page.url) === "/docs" ? [] : breadcrumbTrail(tree.children, page.url);
  const seoBreadcrumbs = [
    { name: "Class Widgets", href: localePath(locale, "/") },
    { name: docsCopy[locale].brand, href: localePath(locale, "/docs") },
    ...trail.map((node) => {
      const target = nodeUrl(node);
      return {
        name: nodeName(node),
        href: target ? localePath(locale, target) : undefined,
      };
    }),
  ];

  return {
    path: page.path,
    url: page.url,
    title: page.data.title,
    description: page.data.description,
    pageParams: page.params,
    tree,
    locale,
    availableLocales: normalizedLocales,
    isFallback,
    localeTargets: buildLocaleTargets(canonicalPath),
    seoBreadcrumbs,
  };
}

export function meta({ loaderData, location }: Route.MetaArgs) {
  const locale = loaderData?.locale ?? getLocaleFromPathname(location.pathname);
  const seo = SEO_COPY[locale];
  if (!loaderData) {
    return buildPageMeta({
      locale,
      canonicalPath: "/docs",
      title: seo.notFoundTitle,
      description: seo.notFoundDescription,
      noIndex: true,
    });
  }
  const canonicalPath = stripLocalePrefix(loaderData.url);
  const suffix = locale === "zh" ? "Class Widgets 2 教程文档" : seo.docsSuffix;
  const pageTitle = `${loaderData.title} | ${suffix}`;
  const description = loaderData.description?.trim() || seo.docsFallbackDescription;
  const pageUrl = absoluteUrl(localePath(locale, canonicalPath));

  return buildPageMeta({
    locale,
    canonicalPath,
    title: pageTitle,
    description,
    type: "article",
    availableLocales: loaderData.availableLocales,
    noIndex: loaderData.isFallback,
    jsonLd: buildDocsJsonLd({
      locale,
      url: pageUrl,
      title: loaderData.title,
      description,
      breadcrumbs: loaderData.seoBreadcrumbs,
    }),
  });
}

export function loader(args: Route.LoaderArgs) {
  return loadDocs(args);
}

export function clientLoader(args: Route.ClientLoaderArgs) {
  return loadDocs(args);
}

export function ErrorBoundary() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFoundPage />;
  }
  throw error;
}

type TreeNode = ReturnType<typeof source.getPageTree>["children"][number];

function folderIndex(node: Extract<TreeNode, { type: "folder" }>) {
  return (
    node.index ??
    node.children.find(
      (child): child is Extract<TreeNode, { type: "page" }> =>
        child.type === "page" && /(^|\/)index(?:\.(?:en|ja))?\.mdx?$/.test(child.$ref ?? ""),
    )
  );
}

function breadcrumbTrail(nodes: TreeNode[], currentUrl: string): TreeNode[] {
  for (const node of nodes) {
    if (node.type === "page") {
      if (node.url === currentUrl) return [node];
      continue;
    }
    if (node.type === "folder") {
      if (folderIndex(node)?.url === currentUrl) return [node];
      const nested = breadcrumbTrail(node.children, currentUrl);
      if (nested.length) return [node, ...nested];
    }
  }
  return [];
}

function nodeName(node: TreeNode) {
  return typeof node.name === "string" ? node.name : String(node.name ?? "");
}

function nodeUrl(node: TreeNode) {
  return node.type === "page"
    ? node.url
    : node.type === "folder"
      ? folderIndex(node)?.url
      : undefined;
}

function TOCList({ toc, menu = false }: { toc: TOCItemType[]; menu?: boolean }) {
  const lenis = useLenis();

  return (
    <ul className="docs-toc-list" role={menu ? "group" : undefined}>
      {toc.map((item) => (
        <li key={item.url} role={menu ? "presentation" : undefined}>
          <TOCItem
            href={item.url}
            data-depth={item.depth}
            role={menu ? "menuitem" : undefined}
            tabIndex={menu ? -1 : undefined}
            autoScroll={false}
            onClick={(event) => {
              if (
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              const heading = document.getElementById(decodeURIComponent(item.url.slice(1)));
              if (!heading) return;
              event.preventDefault();
              requestAnimationFrame(() => {
                if (lenis) {
                  lenis.scrollTo(heading);
                } else {
                  const reducedMotion = window.matchMedia(
                    "(prefers-reduced-motion: reduce)",
                  ).matches;
                  heading.scrollIntoView({
                    behavior: reducedMotion ? "instant" : "smooth",
                    block: "start",
                  });
                }
              });
              window.history.replaceState(window.history.state, "", item.url);
            }}
          >
            {item.title}
          </TOCItem>
        </li>
      ))}
    </ul>
  );
}

function NavigationItems({
  nodes,
  currentPath,
  expandedFolder,
  setExpandedFolder,
  depth = 0,
  menu = false,
  locale,
}: {
  nodes: TreeNode[];
  currentPath: string;
  expandedFolder: string | null;
  setExpandedFolder: (folder: string | null) => void;
  depth?: number;
  menu?: boolean;
  locale: Locale;
}) {
  return nodes.map((node) => {
    if (node.type === "separator") {
      return (
        <li
          role={menu ? "presentation" : undefined}
          className="docs-nav-separator"
          key={`${node.name}-${depth}`}
        >
          {node.name}
        </li>
      );
    }

    if (node.type === "folder") {
      const folderName = typeof node.name === "string" ? node.name : String(node.name ?? "");
      const isExpanded = expandedFolder === folderName;
      const indexPage = folderIndex(node);
      const children = node.children.filter(
        (child) => child.type !== "page" || child.url !== indexPage?.url,
      );
      const copy = docsCopy[locale];
      return (
        <li
          role={menu ? "presentation" : undefined}
          className="docs-nav-folder"
          key={`${node.name}-${depth}`}
        >
          <div className="docs-nav-folder__row">
            {indexPage ? (
              <Link
                className={indexPage.url === currentPath ? "is-current" : undefined}
                to={withLocale(indexPage.url, locale)}
                onClick={() => setExpandedFolder(folderName)}
                aria-current={indexPage.url === currentPath ? "page" : undefined}
                role={menu ? "menuitem" : undefined}
                tabIndex={menu ? -1 : undefined}
                data-menu-keep-open={menu ? "" : undefined}
              >
                {node.name}
              </Link>
            ) : (
              <button
                type="button"
                className="docs-nav-folder__label"
                aria-expanded={isExpanded}
                onClick={() => setExpandedFolder(isExpanded ? null : folderName)}
              >
                {node.name}
              </button>
            )}
            {children.length > 0 && (
              <button
                type="button"
                className="docs-nav-folder__toggle"
                aria-label={`${isExpanded ? copy.collapse : copy.expand} ${folderName}`}
                aria-expanded={isExpanded}
                role={menu ? "menuitem" : undefined}
                tabIndex={menu ? -1 : undefined}
                onClick={() => setExpandedFolder(isExpanded ? null : folderName)}
              >
                <ChevronDown size={16} aria-hidden="true" />
              </button>
            )}
          </div>
          {children.length > 0 ? (
            <div
              className={`docs-nav-folder__collapsible${isExpanded ? " is-expanded" : ""}`}
              aria-hidden={!isExpanded}
              inert={!isExpanded}
            >
              <div className="docs-nav-folder__collapsible-inner">
                <ul role={menu ? "group" : undefined}>
                  <NavigationItems
                    nodes={children}
                    currentPath={currentPath}
                    expandedFolder={expandedFolder}
                    setExpandedFolder={setExpandedFolder}
                    depth={depth + 1}
                    menu={menu}
                    locale={locale}
                  />
                </ul>
              </div>
            </div>
          ) : null}
        </li>
      );
    }

    return (
      <li role={menu ? "presentation" : undefined} key={node.url}>
        <Link
          className={node.url === currentPath ? "is-current" : undefined}
          to={withLocale(node.url, locale)}
          role={menu ? "menuitem" : undefined}
          tabIndex={menu ? -1 : undefined}
          aria-current={node.url === currentPath ? "page" : undefined}
        >
          {node.name}
        </Link>
      </li>
    );
  });
}

export default function DocsPage() {
  const { path, title, description, pageParams, tree, url, locale, isFallback, localeTargets } =
    useLoaderData<typeof loader>();
  const [expandedFolder, setExpandedFolder] = useState<string | null>(() => {
    const activeFolder = breadcrumbTrail(tree.children, url).find((node) => node.type === "folder");
    return activeFolder ? nodeName(activeFolder) : null;
  });
  const copy = docsCopy[locale];
  const entry = docs.getPage(path, pageParams);
  const Content = entry?.body;
  const toc = entry?.toc ?? [];
  const pageCards = getPageCards(tree, url);
  const readingMinutes = estimateReadingMinutes(entry?.structuredData);
  const neighbours = findNeighbour(tree, url);
  const previous = neighbours.previous && {
    name: neighbours.previous.name,
    href: withLocale(neighbours.previous.url, locale),
    external: neighbours.previous.external,
  };
  const next = neighbours.next && {
    name: neighbours.next.name,
    href: withLocale(neighbours.next.url, locale),
    external: neighbours.next.external,
  };
  const trail = stripLocalePrefix(url) === "/docs" ? [] : breadcrumbTrail(tree.children, url);
  const breadcrumbs = [
    { name: copy.brand, href: "/docs" as string | undefined },
    ...trail.map((node) => ({ name: node.name, href: nodeUrl(node) })),
  ];

  return (
    <SiteLayout
      localeHrefs={localeTargets}
      leadingControls={
        <Dropdown
          align="start"
          label={copy.navigation}
          triggerLabel={copy.openNavigation}
          icon={<Menu size={20} />}
          menuClassName="docs-navigation-menu"
          menuContent={
            <div className="docs-navigation-content">
              <ul className="docs-nav-list" role="group" aria-label={copy.pages}>
                <NavigationItems
                  nodes={tree.children}
                  currentPath={url}
                  expandedFolder={expandedFolder}
                  setExpandedFolder={setExpandedFolder}
                  locale={locale}
                  menu
                />
              </ul>
            </div>
          }
        />
      }
    >
      <div className="docs-frame">
        <aside className="docs-sidebar" aria-label={copy.navigation}>
          <Link className="docs-sidebar-brand" to={withLocale("/docs", locale)}>
            <Art
              name="docs-tutorial.png"
              width={48}
              height={48}
              className="docs-sidebar-brand__icon"
            />
            <span>{copy.brand}</span>
          </Link>
          <nav>
            <ul className="docs-nav-list">
              <NavigationItems
                nodes={tree.children}
                currentPath={url}
                expandedFolder={expandedFolder}
                setExpandedFolder={setExpandedFolder}
                locale={locale}
              />
            </ul>
          </nav>
        </aside>

        <main id="main" className="docs-main">
          <AnchorProvider key={path} toc={toc} single>
            <div className="docs-toolbar-wrap">
              <div className="docs-toolbar">
                <nav className="docs-breadcrumbs" aria-label={copy.navigation}>
                  <Link className="docs-breadcrumbs__root" to={withLocale("/", locale)}>
                    Class Widgets
                  </Link>
                  <span className="docs-breadcrumbs__ellipsis" aria-hidden="true">
                    …
                  </span>
                  {breadcrumbs.map((item, index) => {
                    const isCurrent = index === breadcrumbs.length - 1;
                    const className =
                      index < breadcrumbs.length - 2 ? "docs-breadcrumbs__overflow" : undefined;
                    return (
                      <Fragment key={item.href ?? index}>
                        <ChevronRight className={className} size={14} aria-hidden="true" />
                        {isCurrent || !item.href ? (
                          <span className={className} aria-current={isCurrent ? "page" : undefined}>
                            {item.name}
                          </span>
                        ) : (
                          <Link className={className} to={withLocale(item.href, locale)}>
                            {item.name}
                          </Link>
                        )}
                      </Fragment>
                    );
                  })}
                </nav>
                {toc.length > 0 ? (
                  <Dropdown
                    className="docs-toc-inline"
                    triggerClassName="docs-toc-trigger"
                    menuClassName="docs-toc-menu"
                    label={copy.onThisPage}
                    triggerLabel={copy.onThisPage}
                    icon={<List size={16} />}
                    menuContent={
                      <div className="docs-toc-menu-content">
                        <TOCList toc={toc} menu />
                      </div>
                    }
                  >
                    {copy.onThisPage}
                    <ChevronDown size={12} aria-hidden="true" />
                  </Dropdown>
                ) : null}
              </div>
            </div>
            <div
              className={`docs-content-layout${toc.length ? " docs-content-layout--with-toc" : ""}`}
            >
              <article className="docs-article">
                <h1>{title}</h1>
                {readingMinutes ? (
                  <div className="docs-article-meta">
                    <Clock size={14} aria-hidden="true" />
                    <span>{readingTimeText(locale, readingMinutes)}</span>
                  </div>
                ) : null}
                {description && <p className="docs-description">{description}</p>}
                <div className="docs-prose">
                  {isFallback ? <TranslationNotice href={url} /> : null}
                  {Content ? (
                    <PageCardsProvider cards={pageCards}>
                      <Content components={defaultDocsComponents} />
                    </PageCardsProvider>
                  ) : null}
                </div>
                <DocsPageFooter
                  locale={locale}
                  pagePath={path}
                  lastModified={entry?.lastModified}
                  previous={previous}
                  next={next}
                />
              </article>
              {toc.length > 0 ? (
                <aside className="docs-toc" aria-label={copy.onThisPage}>
                  <div className="docs-toc__heading">{copy.onThisPage}</div>
                  <div className="docs-toc-scroll">
                    <nav>
                      <TOCList toc={toc} />
                    </nav>
                  </div>
                </aside>
              ) : null}
            </div>
          </AnchorProvider>
        </main>
      </div>
    </SiteLayout>
  );
}
