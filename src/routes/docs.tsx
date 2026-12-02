import { useState, type AnchorHTMLAttributes, type ReactNode } from "react";
import { CircleAlert, CircleCheck, CircleX, ChevronDown, ChevronRight, Info, Lightbulb, List, Menu } from "lucide-react";
import {
  AnchorProvider,
  TOCItem,
  type TOCItemType,
} from "fumadocs-core/toc";
import { Link, useLoaderData } from "react-router";
import type { Route } from "./+types/docs";
import { SiteLayout } from "../components/site-layout";
import { Art } from "../components/ui/controls";
import { Dropdown } from "../components/ui/dropdown";
import { docs } from "../lib/docs-collection";
import {
  getLocaleFromPathname,
  localePath,
  stripLocalePrefix,
  type Locale,
} from "../lib/copy";
import { source } from "../lib/source";

const docsCopy = {
  zh: {
    brand: "教程",
    navigation: "教程导航",
    openNavigation: "打开教程导航",
    pages: "教程页面",
    onThisPage: "本页目录",
  },
  en: {
    brand: "Tutorials",
    navigation: "Tutorial navigation",
    openNavigation: "Open tutorial navigation",
    pages: "Tutorial pages",
    onThisPage: "On this page",
  },
  ja: {
    brand: "チュートリアル",
    navigation: "チュートリアルナビゲーション",
    openNavigation: "チュートリアルナビゲーションを開く",
    pages: "チュートリアルページ",
    onThisPage: "このページの内容",
  },
} satisfies Record<Locale, Record<string, string>>;

function withLocale(url: string, locale: Locale) {
  if (!url.startsWith("/") || url.startsWith("//")) return url;
  return localePath(locale, url);
}

type DocsLoaderArgs = Pick<Route.LoaderArgs, "params" | "request">;

function loadDocs({ params, request }: DocsLoaderArgs) {
  const slugs = (params["*"] ?? "").split("/").filter(Boolean);
  const pathname = new URL(request.url).pathname;
  const locale = getLocaleFromPathname(pathname);
  const canonicalPath = stripLocalePrefix(pathname);
  const page =
    source.getPageByUrl(canonicalPath, locale) ??
    source.getPage(slugs, { language: locale });

  if (!page) {
    throw new Response("Not Found", { status: 404 });
  }

  return {
    path: page.path,
    url: page.url,
    title: page.data.title,
    tree: source.getPageTree(locale),
    locale,
  };
}

export function loader(args: Route.LoaderArgs) {
  return loadDocs(args);
}

export function clientLoader(args: Route.ClientLoaderArgs) {
  return loadDocs(args);
}

type TreeNode = ReturnType<typeof source.getPageTree>["children"][number];

type CalloutType = "info" | "warn" | "error" | "success" | "idea";

const calloutIcons = {
  info: Info,
  warn: CircleAlert,
  error: CircleX,
  success: CircleCheck,
  idea: Lightbulb,
} satisfies Record<CalloutType, typeof Info>;

function Callout({
  type = "info",
  title,
  children,
}: {
  type?: CalloutType;
  title?: string;
  children: ReactNode;
}) {
  const Icon = calloutIcons[type] ?? Info;

  return (
    <aside className={`docs-callout docs-callout--${type}`} role="note">
      <Icon className="docs-callout__icon" size={18} aria-hidden="true" />
      <div className="docs-callout__body">
        {title && <strong className="docs-callout__title">{title}</strong>}
        {children}
      </div>
    </aside>
  );
}

function TOCList({
  toc,
  menu = false,
}: {
  toc: TOCItemType[];
  menu?: boolean;
}) {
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
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              const heading = document.getElementById(decodeURIComponent(item.url.slice(1)));
              if (!heading) return;
              event.preventDefault();
              const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              requestAnimationFrame(() => {
                heading.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "start" });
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
        <li role={menu ? "presentation" : undefined} className="docs-nav-separator" key={`${node.name}-${depth}`}>
          {node.name}
        </li>
      );
    }

    if (node.type === "folder") {
      const folderName =
        typeof node.name === "string" ? node.name : String(node.name ?? "");
      const isExpanded = expandedFolder === folderName;
      return (
        <li role={menu ? "presentation" : undefined} className="docs-nav-folder" key={`${node.name}-${depth}`}>
          <button
            type="button"
            aria-expanded={isExpanded}
            onClick={() => setExpandedFolder(isExpanded ? null : folderName)}
          >
            <span>{node.name}</span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>
          {isExpanded ? (
            <ul role={menu ? "group" : undefined}>
              <NavigationItems
                nodes={node.children}
                currentPath={currentPath}
                expandedFolder={expandedFolder}
                setExpandedFolder={setExpandedFolder}
                depth={depth + 1}
                menu={menu}
                locale={locale}
              />
            </ul>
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
  const { path, title, tree, url, locale } = useLoaderData<typeof loader>();
  const [expandedFolder, setExpandedFolder] = useState<string | null>(() => {
    const activeFolder = tree.children.find(
      (node) =>
        node.type === "folder" &&
        node.children.some(
          (child) => child.type === "page" && child.url === url,
        ),
    );
    return activeFolder?.name
      ? typeof activeFolder.name === "string"
        ? activeFolder.name
        : null
      : null;
  });
  const copy = docsCopy[locale];
  const entry = docs.getPage(path) ?? docs.getPage(path, { language: locale });
  const Content = entry?.body;
  const toc = entry?.toc ?? [];
  const localizedLink = ({
    href,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href ? withLocale(href, locale) : href} {...props} />
  );

  return (
    <SiteLayout
      leadingControls={
        <Dropdown
          align="start"
          label={copy.navigation}
          triggerLabel={copy.openNavigation}
          icon={<Menu size={20} />}
          menuClassName="docs-navigation-menu"
          menuContent={
            <div className="docs-navigation-content">
              <div className="docs-sidebar-heading">{copy.brand}</div>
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
        <aside
          className="docs-sidebar"
          aria-label={copy.navigation}
        >
          <Link
            className="docs-sidebar-brand"
            to={withLocale("/docs", locale)}
          >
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
                  <Link to={withLocale("/", locale)}>Class Widgets</Link>
                  <ChevronRight size={14} aria-hidden="true" />
                  <span>{copy.brand}</span>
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
            <div className={`docs-content-layout${toc.length ? " docs-content-layout--with-toc" : ""}`}>
              <article className="docs-article">
                <h1>{title}</h1>
                <div className="docs-prose">
                  {Content ? <Content components={{ a: localizedLink, Callout }} /> : null}
                </div>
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
