import {
  useEffect,
  useId,
  useState,
  type ReactNode,
} from "react";
import { ArrowDownToLine, X } from "lucide-react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import type { Route } from "./+types/home";
import {
  Art,
  Button,
  Window,
} from "../components/ui/controls";
import { Header, Footer, type Panel } from "../components/site-layout";
import { DownloadContent, CommunityContent } from "../components/site-panels";
import {
  getLocaleFromPathname,
  localePath,
  stripLocalePrefix,
  useCopy,
  type Copy,
  type Locale,
} from "../lib/copy";
import { buildAppPageMeta } from "../lib/seo";

export function meta({ location }: Route.MetaArgs) {
  return buildAppPageMeta("home", getLocaleFromPathname(location.pathname));
}

const DOCS = "/docs";
const PLAZA = "https://plaza.cw.rinlit.cn/";

const PREVIEW_FALLBACK_TIME = "14:15:30";
const PREVIEW_START_SECONDS = 4 * 60 + 29;
const PREVIEW_START_PROGRESS = 49;

function formatClock(date: Date) {
  return [date.getHours(), date.getMinutes(), date.getSeconds()]
    .map((part) => part.toString().padStart(2, "0"))
    .join(":");
}

function formatCountdown(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function formatPreviewDate(date: Date, locale: Locale) {
  if (locale === "zh") {
    const month = new Intl.DateTimeFormat("zh-CN", { month: "long" }).format(
      date,
    );
    return `${month} ${date.getDate()} 日`;
  }
  return new Intl.DateTimeFormat(locale === "ja" ? "ja-JP" : "en-US", {
    month: "long",
    day: "numeric",
  }).format(date);
}

type PreviewMotionState = {
  date: Date | null;
  clock: string;
  previousClock: string;
  remaining: number;
  previousRemaining: number;
  progress: number;
};

function usePreviewMotion(active: boolean) {
  const [motion, setMotion] = useState<PreviewMotionState>({
    date: null,
    clock: PREVIEW_FALLBACK_TIME,
    previousClock: PREVIEW_FALLBACK_TIME,
    remaining: PREVIEW_START_SECONDS,
    previousRemaining: PREVIEW_START_SECONDS,
    progress: PREVIEW_START_PROGRESS,
  });

  useEffect(() => {
    if (!active) return;

    const startedAt = Date.now();
    const update = () => {
      const now = new Date();
      const nextClock = formatClock(now);
      const elapsedSeconds = Math.floor((Date.now() - startedAt) / 1000);
      const nextRemaining = Math.max(
        PREVIEW_START_SECONDS - elapsedSeconds,
        0,
      );
      const elapsedRatio = 1 - nextRemaining / PREVIEW_START_SECONDS;

      setMotion((current) => ({
        date: now,
        clock: nextClock,
        previousClock: current.clock,
        remaining: nextRemaining,
        previousRemaining: current.remaining,
        progress:
          PREVIEW_START_PROGRESS +
          (100 - PREVIEW_START_PROGRESS) * elapsedRatio,
      }));
    };

    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [active]);

  return {
    date: motion.date,
    clock: motion.clock,
    previousClock: motion.previousClock,
    remaining: formatCountdown(motion.remaining),
    previousRemaining: formatCountdown(motion.previousRemaining),
    progress: motion.progress,
  };
}

function AnimatedDigits({
  value,
  previousValue = value,
  className = "",
}: {
  value: string;
  previousValue?: string;
  className?: string;
}) {
  const characters = Array.from(value);
  const previousCharacters = Array.from(previousValue);

  return (
    <span className={`animated-digits ${className}`}>
      <span className="sr-only">{value}</span>
      {characters.map((character, index) => {
        const previousCharacter = previousCharacters[index] ?? character;
        const changed = previousCharacter !== character;
        return (
          <span
            key={`${index}-${previousCharacter}-${character}`}
            className="animated-digits__slot"
            aria-hidden="true"
          >
            {changed && (
              <span className="animated-digits__char animated-digits__char--old">
                {previousCharacter}
              </span>
            )}
            <span
              className={`animated-digits__char${changed ? " animated-digits__char--new" : ""}`}
            >
              {character}
            </span>
          </span>
        );
      })}
    </span>
  );
}

function Widget({
  label,
  children,
  notification = false,
  weather = false,
  className = "",
}: {
  label: string;
  children: ReactNode;
  notification?: boolean;
  weather?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`widget ${notification ? "widget--notification" : ""} ${weather ? "widget--weather" : ""} ${className}`}
    >
      <div className="widget__label">
        <span>{label}</span>
        {weather && <Art name="location.svg" width={16} height={16} />}
        {notification && <X size={18} />}
      </div>
      <div className="widget__content">{children}</div>
    </div>
  );
}

function Timer({
  time,
  previousTime = time,
  color = "#2eaa76",
  progress = PREVIEW_START_PROGRESS,
}: {
  time: string;
  previousTime?: string;
  color?: string;
  progress?: number;
}) {
  const boundedProgress = Math.min(100, Math.max(0, progress));

  return (
    <div className="timer">
      <AnimatedDigits value={time} previousValue={previousTime} />
      <span className="timer__track" aria-hidden="true">
        <span
          style={{ backgroundColor: color, width: `${boundedProgress}%` }}
        />
      </span>
    </div>
  );
}

function Activity({
  children,
  white = false,
  free = false,
}: {
  children: ReactNode;
  white?: boolean;
  free?: boolean;
}) {
  return (
    <>
      {!white && (
        <span className="activity-glow" aria-hidden="true">
          <Art name={free ? "free-glow.svg" : "activity-glow.svg"} />
        </span>
      )}
      <Art
        name={white ? "activity-white.svg" : "activity.svg"}
        width={32}
        height={32}
      />
      <span>{children}</span>
    </>
  );
}

function Rain() {
  return (
    <span className="rain-icon" aria-hidden="true">
      <Art name="rain-cloud.svg" />
      <Art name="rain-drops.svg" />
    </span>
  );
}

function WidgetWall({
  copy,
  locale,
  compact = false,
  mobile = false,
  live = false,
}: {
  copy: Copy;
  locale: Locale;
  compact?: boolean;
  mobile?: boolean;
  live?: boolean;
}) {
  const motion = usePreviewMotion(live);
  const dateLabel =
    live && motion.date
      ? formatPreviewDate(motion.date, locale)
      : compact
        ? copy.dateAugust
        : copy.dateJune;

  if (mobile)
    return (
      <div
        className={`widget-wall widget-wall--mobile${compact ? " widget-wall--compact-mobile" : ""}`}
        aria-label={copy.preview}
      >
        <div className="widget-wall__row">
          <Widget label={dateLabel}>
            <AnimatedDigits
              value={live ? motion.clock : compact ? "14:15:30" : "11:45:14"}
              previousValue={live ? motion.previousClock : undefined}
            />
          </Widget>
          <Widget label={copy.remaining}>
            <Timer
              time={live ? motion.remaining : compact ? "4:29" : "4:59"}
              previousTime={live ? motion.previousRemaining : undefined}
              progress={live ? motion.progress : PREVIEW_START_PROGRESS}
            />
          </Widget>
        </div>
        <div className="widget-wall__row">
          <Widget label={copy.current}>
            <Activity>{compact ? copy.free : copy.computing}</Activity>
          </Widget>
          <Widget label={copy.sunny} weather>
            <Art name="sun.svg" width={38} height={38} />
            <span className="weather-temperature">26°</span>
          </Widget>
        </div>
        {!compact && (
          <div className="widget-wall__row">
            <Widget label={copy.notification} notification>
              <Activity white>Class Widgets 2</Activity>
            </Widget>
          </div>
        )}
      </div>
    );
  if (compact)
    return (
      <div
        className="widget-wall widget-wall--compact"
        aria-label={copy.preview}
      >
        <div className="widget-wall__row">
          <Widget label={dateLabel}>
            <AnimatedDigits
              value={live ? motion.clock : "14:15:30"}
              previousValue={live ? motion.previousClock : undefined}
            />
          </Widget>
          <Widget label={copy.remaining}>
            <Timer
              time={live ? motion.remaining : "4:29"}
              previousTime={live ? motion.previousRemaining : undefined}
              progress={live ? motion.progress : PREVIEW_START_PROGRESS}
            />
          </Widget>
          <Widget label={copy.current}>
            <Activity free>{copy.free}</Activity>
          </Widget>
          <Widget label={copy.next}>{copy.nextLong}</Widget>
          <Widget label={copy.sunny} weather>
            <Art name="sun.svg" width={38} height={38} />
            <span className="weather-temperature">26°</span>
          </Widget>
        </div>
      </div>
    );
  return (
    <div className="widget-wall" aria-label={copy.preview}>
      <div className="widget-wall__row">
        <Widget label={copy.dateJune}>
          <span>11:45:14</span>
        </Widget>
        <Widget label={copy.remaining}>
          <Timer time="4:59" />
        </Widget>
        <Widget label={copy.current}>
          <Activity>{copy.computing}</Activity>
        </Widget>
        <Widget label={copy.next}>{copy.nextShort}</Widget>
      </div>
      <div className="widget-wall__row">
        <Widget label={copy.endsIn}>
          <Timer time="5:14" color="#d28b59" />
        </Widget>
        <Widget label={copy.next}>{copy.nextLong}</Widget>
        <Widget label={copy.sunny} weather>
          <Art name="sun.svg" width={38} height={38} />
          <span className="weather-temperature">26°</span>
        </Widget>
        <Widget label={copy.current}>
          <Activity free>{copy.free}</Activity>
        </Widget>
      </div>
      <div className="widget-wall__row">
        <Widget label={copy.rain} weather>
          <Rain />
          <span className="weather-temperature">
            30<span className="weather-minutes">{copy.minutes}</span>
          </span>
        </Widget>
        <Widget label={copy.dateAugust}>
          <span>04:08:24</span>
        </Widget>
        <Widget label={copy.notification} notification>
          <Activity white>Class Widgets 2</Activity>
          <span className="widget__separator" />
          {copy.welcome}
        </Widget>
        <Widget label={copy.remaining}>
          <Timer time="19:19" color="#46cea3" />
        </Widget>
      </div>
    </div>
  );
}

function Hero({
  copy,
  locale,
  openPanel,
}: {
  copy: Copy;
  locale: Locale;
  openPanel: (panel: Panel) => void;
}) {
  return (
    <section
      className="hero"
      data-node-id="300:217"
      aria-labelledby="hero-title"
    >
      <div className="hero__sunlight" aria-hidden="true" />
      <div className="hero__body">
        <div className="hero__brand">
          <img
            src="/images/design/logo.png"
            alt=""
            width={40}
            height={40}
            fetchPriority="high"
          />
          <span>Class Widgets 2</span>
        </div>
        <h1 id="hero-title">{copy.tagline}</h1>
        <div className="hero__art hero__art--desktop">
          <WidgetWall copy={copy} locale={locale} />
        </div>
        <div className="hero__art hero__art--mobile">
          <WidgetWall copy={copy} locale={locale} mobile />
        </div>
      </div>
      <div className="hero__actions">
        <Button
          primary
          flat
          icon={<ArrowDownToLine size={20} />}
          onClick={() => openPanel("download")}
        >
          {copy.getNow}
        </Button>
        <Button flat onClick={() => openPanel("community")}>
          {copy.communityAction}
        </Button>
      </div>
    </section>
  );
}

function Section({
  children,
  title,
  description,
  centered = false,
  nodeId,
  id,
}: {
  children: ReactNode;
  title: ReactNode;
  description?: string;
  centered?: boolean;
  nodeId: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={`home-section ${centered ? "home-section--centered" : ""}`}
      data-node-id={nodeId}
    >
      <div className="section-heading">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {children}
    </section>
  );
}

function Highlight({
  image,
  children,
  bottom = false,
  dark = false,
  alt = "",
}: {
  image: string;
  children: ReactNode;
  bottom?: boolean;
  dark?: boolean;
  alt?: string;
}) {
  return (
    <article
      className={`highlight-card ${bottom ? "highlight-card--bottom" : ""} ${dark ? "highlight-card--dark" : ""}`}
    >
      <Art
        name={image}
        width={400}
        height={300}
        className="highlight-card__art"
        alt={alt}
      />
      <p>{children}</p>
    </article>
  );
}

function ShowcaseTabs({
  labels,
  selected,
  onSelect,
  id,
  title,
}: {
  labels: string[];
  selected: number;
  onSelect: (index: number) => void;
  id: string;
  title: string;
}) {
  return (
    <div
      className="showcase-tabs"
      role="tablist"
      aria-label={title}
      aria-orientation="vertical"
    >
      {labels.map((label, index) => (
        <Button
          key={label}
          id={`${id}-tab-${index}`}
          role="tab"
          aria-selected={selected === index}
          aria-controls={`${id}-panel`}
          tabIndex={selected === index ? 0 : -1}
          primary={selected === index}
          flat
          onClick={() => onSelect(index)}
          onKeyDown={(event) => {
            if (
              [
                "ArrowDown",
                "ArrowUp",
                "ArrowRight",
                "ArrowLeft",
                "Home",
                "End",
              ].includes(event.key)
            ) {
              event.preventDefault();
              const next =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? labels.length - 1
                    : (selected +
                        (["ArrowDown", "ArrowRight"].includes(event.key)
                          ? 1
                          : labels.length - 1)) %
                      labels.length;
              onSelect(next);
              document.getElementById(`${id}-tab-${next}`)?.focus();
            }
          }}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}

function Editor({ copy }: { copy: Copy }) {
  const [selected, setSelected] = useState(0);
  const tabId = useId();
  const options = [copy.timeline, copy.schedule, copy.subjects];
  const assets = [
    "editor-timeline.png",
    "editor-schedule.png",
    "editor-subjects.png",
  ];
  return (
    <div className="editor-showcase" data-node-id="1085:1931">
      <ShowcaseTabs
        labels={options}
        selected={selected}
        onSelect={setSelected}
        id={tabId}
        title={copy.editorTitle}
      />
      <div
        id={`${tabId}-panel`}
        role="tabpanel"
        aria-labelledby={`${tabId}-tab-${selected}`}
        className="editor-showcase__image"
      >
        <Art
          key={assets[selected]}
          name={assets[selected]}
          width={700}
          height={525}
          alt={`${options[selected]} · ${copy.editorAlt}`}
        />
      </div>
    </div>
  );
}

function Themes({ copy }: { copy: Copy }) {
  const [selected, setSelected] = useState(0);
  const tabId = useId();
  const themes = [
    {
      label: copy.lightEffect,
      image: "theme-default.png",
      width: 450,
      height: 195,
    },
    {
      label: copy.classic,
      image: "theme-cw1.png",
      width: 450,
      height: 201,
    },
    {
      label: copy.skeuomorphic,
      image: "theme-vista.png",
      width: 450,
      height: 199,
    },
    {
      label: copy.fluent,
      image: "theme-win10.png",
      width: 450,
      height: 178,
    },
  ];
  const options = themes.map((theme) => theme.label);
  const activeTheme = themes[selected];
  return (
    <article className="theme-card">
      <p>{copy.themeTitle}</p>
      <div className="theme-card__body">
        <ShowcaseTabs
          labels={options}
          selected={selected}
          onSelect={setSelected}
          id={tabId}
          title={copy.themeTitle}
        />
        <div
          id={`${tabId}-panel`}
          className="theme-card__preview"
          role="tabpanel"
          aria-labelledby={`${tabId}-tab-${selected}`}
        >
          <Art
            key={activeTheme.image}
            name={activeTheme.image}
            width={activeTheme.width}
            height={activeTheme.height}
            alt={`${options[selected]} · ${copy.themeAlt}`}
          />
        </div>
      </div>
    </article>
  );
}

function PluginPreview({ copy }: { copy: Copy }) {
  return (
    <a
      className="plugin-preview"
      href={PLAZA}
      target="_blank"
      rel="noreferrer"
      data-external-title={copy.plaza}
      data-external-description={copy.plazaNotice}
    >
      <div className="plugin-preview__grid" aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => (
          <div className={`plugin-tile plugin-tile--${index}`} key={index}>
            <Art name={`plugin-${index}.png`} width={95} height={95} />
          </div>
        ))}
      </div>
      <div className="plugin-preview__fade" />
      <p>{copy.pluginPreview}</p>
    </a>
  );
}

function More({ copy, locale }: { copy: Copy; locale: Locale }) {
  return (
    <div className="more-grid">
      <article className="more-card">
        <p>{copy.notificationDescription}</p>
        <div className="more-card__content">
          <Art
            name="more-content-notification.png"
            width={516}
            height={177}
            className="more-card__slot-art"
            alt={copy.notification}
          />
        </div>
      </article>
      <article className="more-card more-card--report" data-node-id="1085:2047">
        <div className="more-card--report__scene">
          <p>{copy.reportDescription}</p>
          <div className="more-card--report__content" aria-hidden="true">
            <Art
              name="more-content-detection.png"
              width={431}
              height={275}
              className="more-card--report__art"
            />
          </div>
        </div>
      </article>
      <a
        className="more-card"
        href={localePath(locale, DOCS)}
      >
        <p>{copy.developmentDescription}</p>
        <div className="more-card__content">
          <Art
            name="more-content-plugins.png"
            width={516}
            height={177}
            className="more-card__slot-art"
            alt={copy.plaza}
          />
        </div>
      </a>
      <a className="more-card" href={localePath(locale, DOCS)}>
        <p>{copy.documentationDescription}</p>
        <div className="more-card__content">
          <Art
            name="more-content-docs.png"
            width={516}
            height={177}
            className="more-card__slot-art"
            alt={copy.docs}
          />
        </div>
      </a>
    </div>
  );
}

export default function Home() {
  const { copy, locale, changeLocale, hydrated } = useCopy();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const basePath = stripLocalePrefix(location.pathname);
  const requestedPanel =
    (hydrated ? params.get("panel") : null) ??
    (basePath === "/download"
      ? "download"
      : basePath === "/community"
        ? "community"
        : null);
  const panel: Panel =
    requestedPanel === "download" || requestedPanel === "community"
      ? requestedPanel
      : null;
  const openPanel = (next: Panel) => {
    const search = new URLSearchParams(params);
    if (next) search.set("panel", next);
    else search.delete("panel");
    if (basePath !== "/")
      navigate(
        { pathname: localePath(locale, "/"), search: search.toString() },
        { preventScrollReset: true },
      );
    else setParams(search, { preventScrollReset: true });
  };
  return (
    <>
      <a href="#main" className="skip-link">
        {copy.skip}
      </a>
      <Header
        copy={copy}
        locale={locale}
        changeLocale={changeLocale}
        openPanel={openPanel}
        panelLinks
      />
      <main id="main" className="homepage">
        <Hero copy={copy} locale={locale} openPanel={openPanel} />
        <div className="sections">
          <Section
            nodeId="300:430"
            title={
              <>
                {copy.introBefore}
                <span className="text-accent">{copy.introAccent}</span>
                {copy.introAfter}
              </>
            }
            description={copy.intro}
          >
            <div className="desktop-preview">
              <Art name="desktop.png" width={1224} height={300} alt={copy.preview} />
              <WidgetWall copy={copy} locale={locale} compact live />
              <div className="desktop-preview__mobile">
                <WidgetWall copy={copy} locale={locale} compact mobile live />
              </div>
            </div>
          </Section>
          <Section nodeId="1085:1959" title={copy.highlightsTitle}>
            <div className="highlight-grid">
              <Highlight image="highlight-design.png" alt={copy.highlightDesign}>
                {copy.highlightDesign}
              </Highlight>
              <Highlight image="highlight-editor.png" bottom alt={copy.highlightEditor}>
                {copy.highlightEditor}
              </Highlight>
              <Highlight image="highlight-ecosystem.png" bottom dark alt={copy.highlightEcosystem}>
                {copy.highlightEcosystem}
              </Highlight>
            </div>
          </Section>
          <Section
            nodeId="1085:1837"
            title={copy.editorTitle}
            description={copy.editorDescription}
            centered
          >
            <Editor copy={copy} />
          </Section>
          <Section
            nodeId="1081:1730"
            id="ecosystem"
            title={
              <>
                <span className="text-accent">{copy.customizeAccent}</span>
                {copy.customizeAfter}
              </>
            }
            description={copy.customizeDescription}
          >
            <div className="customize-grid">
              <PluginPreview copy={copy} />
              <Themes copy={copy} />
            </div>
          </Section>
          <Section nodeId="1085:1971" title={copy.convenienceTitle}>
            <div className="highlight-grid">
              <Highlight image="feature-mini.png" alt={copy.miniDescription}>
                {copy.miniDescription}
              </Highlight>
              <Highlight image="feature-calendar.png" bottom dark alt={copy.calendarDescription}>
                {copy.calendarDescription}
              </Highlight>
              <Highlight image="feature-swap.png" alt={copy.swapDescription}>
                {copy.swapDescription}
              </Highlight>
            </div>
          </Section>
          <Section nodeId="1085:2040" title={copy.moreTitle}>
            <More copy={copy} locale={locale} />
          </Section>
        </div>
        <Footer copy={copy} locale={locale} openPanel={openPanel} />
      </main>
      {panel && (
        <Window
          title={
            panel === "download" ? copy.downloadTitle : copy.communityTitle
          }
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
