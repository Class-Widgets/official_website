import type { MouseEvent, ReactNode } from "react";
import { ArrowDownToLine, Globe2 } from "lucide-react";
import { Art, Button, NavButton, Pill, Window } from "./ui/controls";
import { Dropdown } from "./ui/dropdown";
import { DownloadContent, CommunityContent } from "./site-panels";
import { useLenis } from "./smooth-scroll";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { localePath, locales, useCopy, type Copy, type Locale } from "../lib/copy";

const REPOSITORY = "https://github.com/RinLit-233-shiroko/Class-Widgets-2";
const DOCS = "/docs";
const PLAZA = "https://plaza.cw.rinlit.cn/";
export type Panel = "download" | "community" | null;

function LanguageMenu({
  locale,
  copy,
  onChange,
}: {
  locale: Locale;
  copy: Copy;
  onChange: (locale: Locale) => void;
}) {
  return (
    <Dropdown
      className="language-control"
      triggerClassName="language-control-trigger"
      menuClassName="language-menu"
      icon={<Globe2 size={18} />}
      label={copy.language}
      triggerLabel={`${copy.language}: ${locales[locale]}`}
      value={locale}
      options={(Object.keys(locales) as Locale[]).map((language) => ({
        value: language,
        label: locales[language],
        lang: language,
      }))}
      onChange={onChange}
    />
  );
}

export function Header({
  copy,
  locale,
  changeLocale,
  openPanel,
  activePage = "home",
  leadingControls,
  showHeaderFade = false,
  panelLinks = false,
}: {
  copy: Copy;
  locale: Locale;
  changeLocale: (locale: Locale) => void;
  openPanel: (panel: Panel) => void;
  activePage?: "home" | "docs" | null;
  leadingControls?: ReactNode;
  showHeaderFade?: boolean;
  panelLinks?: boolean;
}) {
  const lenis = useLenis();
  const openPanelLink = (panel: Panel) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    openPanel(panel);
  };

  return (
    <>
      {showHeaderFade && <div className="site-header-fade" aria-hidden="true" />}
      <header className="site-header" data-node-id="300:389">
        {leadingControls && <div className="site-header-leading">{leadingControls}</div>}
        <div className="header-navigation">
          <Pill className="navigation-pill">
            <nav aria-label="Class Widgets">
              <NavButton
                active={activePage === "home"}
                href={localePath(locale, "/")}
                onClick={(event: MouseEvent<HTMLAnchorElement>) => {
                  if (activePage !== "home") return;
                  event.preventDefault();
                  openPanel(null);
                  if (lenis) lenis.scrollTo(0);
                  else window.scrollTo({ top: 0 });
                }}
              >
                {copy.home}
              </NavButton>
              <NavButton
                active={activePage === "docs"}
                aria-current={activePage === "docs" ? "page" : undefined}
                href={localePath(locale, DOCS)}
                aria-label={copy.docs}
              >
                <span className="nav-label-full">{copy.docs}</span>
                <span className="nav-label-compact">{copy.docsShort}</span>
              </NavButton>
              <NavButton
                aria-label={copy.community}
                {...(panelLinks
                  ? {
                      href: localePath(locale, "/community"),
                      onClick: openPanelLink("community"),
                    }
                  : { onClick: () => openPanel("community") })}
              >
                <span className="nav-label-full">{copy.community}</span>
                <span className="nav-label-compact">{copy.communityShort}</span>
              </NavButton>
              <NavButton
                href={PLAZA}
                target="_blank"
                rel="noreferrer"
                aria-label={copy.ecosystem}
                data-external-title={copy.plaza}
                data-external-description={copy.plazaNotice}
              >
                <span className="nav-label-full">{copy.ecosystem}</span>
                <span className="nav-label-compact">{copy.ecosystemShort}</span>
              </NavButton>
            </nav>
          </Pill>
        </div>
        <div className="header-actions">
          <Button
            primary
            icon={<ArrowDownToLine size={20} />}
            aria-label={copy.get}
            {...(panelLinks
              ? {
                  href: localePath(locale, "/download"),
                  onClick: openPanelLink("download"),
                }
              : { onClick: () => openPanel("download") })}
          >
            {copy.get}
          </Button>
          <LanguageMenu copy={copy} locale={locale} onChange={changeLocale} />
        </div>
      </header>
    </>
  );
}

export function Footer({
  copy,
  locale,
  openPanel,
}: {
  copy: Copy;
  locale: Locale;
  openPanel: (panel: Panel) => void;
}) {
  return (
    <footer className="site-footer" data-node-id="1085:2250">
      <div className="footer-inner">
        <div className="footer-main">
          <a href={localePath(locale, "/#main")} className="footer-brand">
            <Art name="logo.png" width={48} height={48} />
            <span>Class Widgets</span>
          </a>
          <nav aria-label="Class Widgets links">
            <Button
              flat
              href={PLAZA}
              target="_blank"
              rel="noreferrer"
              data-external-title={copy.plaza}
              data-external-description={copy.plazaNotice}
            >
              {copy.plaza}
            </Button>
            <Button
              flat
              href={REPOSITORY}
              target="_blank"
              rel="noreferrer"
              data-external-title={copy.source}
            >
              {copy.source}
            </Button>
            <Button flat onClick={() => openPanel("community")}>
              {copy.community}
            </Button>
            <Button
              primary
              flat
              icon={<ArrowDownToLine size={20} />}
              onClick={() => openPanel("download")}
            >
              {copy.getNow}
            </Button>
          </nav>
        </div>
        <div className="footer-legal">
          <span>{copy.copyright}</span>
          <span className="footer-divider" />
          <a href="https://beian.miit.gov.cn/" target="_blank" rel="noreferrer">
            琼ICP备2026014960号-1
          </a>
          <span className="footer-divider" />
          <a
            className="footer-police"
            href="https://beian.mps.gov.cn/#/query/webSearch?code=46010002002491"
            target="_blank"
            rel="noreferrer"
          >
            <Art name="beian.png" width={16} height={17} />
            <span>琼公网安备46010002002491号</span>
          </a>
        </div>
      </div>
    </footer>
  );
}

export function SiteLayout({
  children,
  leadingControls,
  activePage = "docs",
  panelLinks = false,
  contentClassName = "homepage docs-page",
  localeHrefs,
}: {
  children: ReactNode;
  leadingControls?: ReactNode;
  activePage?: "home" | "docs" | null;
  panelLinks?: boolean;
  contentClassName?: string;
  localeHrefs?: Record<Locale, string>;
}) {
  const { copy, locale, changeLocale, hydrated } = useCopy();
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const switchLocale = (next: Locale) => {
    if (!localeHrefs) {
      changeLocale(next);
      return;
    }
    navigate(
      {
        pathname: localeHrefs[next],
        search: location.search,
        hash: location.hash,
      },
      { preventScrollReset: true },
    );
  };
  const panel = hydrated ? params.get("panel") : null;
  const openPanel = (next: Panel) => {
    const search = new URLSearchParams(params);
    if (next) search.set("panel", next);
    else search.delete("panel");
    setParams(search, { preventScrollReset: true });
  };
  return (
    <>
      <a href="#main" className="skip-link">
        {copy.skip}
      </a>
      <Header
        copy={copy}
        locale={locale}
        changeLocale={switchLocale}
        openPanel={openPanel}
        activePage={activePage}
        leadingControls={leadingControls}
        panelLinks={panelLinks}
        showHeaderFade
      />
      <div className={contentClassName}>
        {children}
        <Footer copy={copy} locale={locale} openPanel={openPanel} />
      </div>
      {(panel === "download" || panel === "community") && (
        <Window
          title={panel === "download" ? copy.downloadTitle : copy.communityTitle}
          closeLabel={copy.close}
          onClose={() => openPanel(null)}
        >
          {panel === "download" ? (
            <DownloadContent copy={copy} locale={locale} />
          ) : (
            <CommunityContent copy={copy} />
          )}
        </Window>
      )}
    </>
  );
}
