import {
  Children,
  createContext,
  createElement,
  isValidElement,
  useContext,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type ImgHTMLAttributes,
  type ReactNode,
} from "react";
import { Check, CircleAlert, CircleCheck, CircleX, Copy, Info, Lightbulb } from "lucide-react";
import { Link, useLocation } from "react-router";
import type { MDXComponents } from "mdx/types";
import { getLocaleFromPathname, localePath } from "../../lib/copy";

function MarkdownLink({ href = "", children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { pathname } = useLocation();
  if (href.startsWith("/") && !href.startsWith("//")) {
    const language = props.hrefLang?.toLowerCase().split("-")[0];
    const locale =
      language === "zh" || language === "en" || language === "ja"
        ? language
        : getLocaleFromPathname(pathname);
    return (
      <Link {...props} to={localePath(locale, href)}>
        {children}
      </Link>
    );
  }
  const external = /^(https?:)?\/\//.test(href);
  return (
    <a
      target={external ? "_blank" : undefined}
      {...props}
      href={href}
      rel={external ? `${props.rel ?? ""} noopener noreferrer`.trim() : props.rel}
    >
      {children}
    </a>
  );
}

type CalloutType = "info" | "warn" | "error" | "success" | "idea";
const calloutIcons = {
  info: Info,
  warn: CircleAlert,
  error: CircleX,
  success: CircleCheck,
  idea: Lightbulb,
};

export function Callout({
  type = "info",
  title,
  icon,
  children,
  className = "",
  ...props
}: Omit<HTMLAttributes<HTMLElement>, "title"> & {
  type?: CalloutType;
  title?: ReactNode;
  icon?: ReactNode;
}) {
  const Icon = calloutIcons[type] ?? Info;
  return (
    <aside {...props} className={`docs-callout docs-callout--${type} ${className}`} role="note">
      {icon !== false && (
        <span className="docs-callout__icon">{icon ?? <Icon size={18} aria-hidden="true" />}</span>
      )}
      <div className="docs-callout__body">
        {title && <strong className="docs-callout__title">{title}</strong>}
        {children}
      </div>
    </aside>
  );
}

export function Cards({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={`docs-cards ${className}`} />;
}

export function Card({
  href,
  title,
  icon,
  children,
  className = "",
  ...props
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "title"> & {
  title: ReactNode;
  icon?: ReactNode;
}) {
  const content = (
    <>
      {icon && (
        <span className="docs-card__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <strong className="docs-card__title">{title}</strong>
      {children && <div className="docs-card__description">{children}</div>}
    </>
  );
  return href ? (
    <MarkdownLink {...props} href={href} className={`docs-card docs-card--link ${className}`}>
      {content}
    </MarkdownLink>
  ) : (
    <div className={`docs-card ${className}`}>{content}</div>
  );
}

const codeCopy = {
  zh: {
    copy: "复制代码",
    copied: "已复制",
    error: "复制失败，请手动选择代码",
    tabs: "代码示例",
    contentTabs: "内容页签",
    anchor: "链接到此章节",
  },
  en: {
    copy: "Copy code",
    copied: "Copied",
    error: "Copy failed. Select the code manually.",
    tabs: "Code examples",
    contentTabs: "Content tabs",
    anchor: "Link to this section",
  },
  ja: {
    copy: "コードをコピー",
    copied: "コピーしました",
    error: "コピーできません。コードを選択してください。",
    tabs: "コード例",
    contentTabs: "コンテンツタブ",
    anchor: "このセクションへのリンク",
  },
};

function useContentCopy() {
  return codeCopy[getLocaleFromPathname(useLocation().pathname)];
}

type CodeBlockProps = HTMLAttributes<HTMLPreElement> & {
  allowCopy?: boolean | "true" | "false";
  icon?: string;
  "data-line-numbers"?: boolean | string;
  "data-line-numbers-start"?: number | string;
};

export function CodeBlock({
  title,
  icon,
  children,
  allowCopy = true,
  className = "",
  style,
  ...props
}: CodeBlockProps) {
  const content = useRef<HTMLPreElement>(null);
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const copy = useContentCopy();
  const canCopy = allowCopy !== false && allowCopy !== "false";
  const label = status === "copied" ? copy.copied : status === "error" ? copy.error : copy.copy;
  return (
    <figure className={`docs-codeblock${!title && canCopy ? " docs-codeblock--overlay-copy" : ""}`}>
      {(title || canCopy) && (
        <div className="docs-codeblock__toolbar">
          {title && icon && (
            <span
              className="docs-codeblock__icon"
              aria-hidden="true"
              dangerouslySetInnerHTML={{ __html: icon }}
            />
          )}
          {title && <figcaption>{title}</figcaption>}
          {canCopy && (
            <button
              type="button"
              className="docs-codeblock__copy"
              aria-label={label}
              title={label}
              onBlur={() => setStatus("idle")}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(content.current?.textContent ?? "");
                  setStatus("copied");
                } catch {
                  setStatus("error");
                }
              }}
            >
              {status === "copied" ? (
                <Check size={16} aria-hidden="true" />
              ) : (
                <Copy size={16} aria-hidden="true" />
              )}
            </button>
          )}
          <span className="sr-only" role="status">
            {status === "idle" ? "" : label}
          </span>
        </div>
      )}
      <pre
        {...props}
        ref={content}
        className={`docs-codeblock__pre ${className}`}
        tabIndex={0}
        style={
          {
            ...style,
            "--docs-code-start": Number(props["data-line-numbers-start"] ?? 1) - 1,
          } as CSSProperties
        }
      >
        {children}
      </pre>
    </figure>
  );
}

type TabsState = { id: string; value: string; select: (value: string) => void };
const TabsContext = createContext<TabsState | null>(null);
const groupValues = new Map<string, string>();
const groupListeners = new Map<string, Set<() => void>>();
const storageKey = (group: string) => `cw-docs-tabs:${group}`;

function readGroup(group: string, persist: boolean) {
  const current = groupValues.get(group);
  if (current !== undefined) return current;
  if (persist) {
    try {
      return localStorage.getItem(storageKey(group)) ?? undefined;
    } catch {
      return undefined;
    }
  }
}

function selectGroup(group: string, value: string, persist: boolean) {
  groupValues.set(group, value);
  if (persist) {
    try {
      localStorage.setItem(storageKey(group), value);
    } catch {
      groupValues.set(group, value);
    }
  }
  groupListeners.get(group)?.forEach((listener) => listener());
}

function tabValues(children: ReactNode): string[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ value?: string; children?: ReactNode }>(child)) return [];
    if (child.type === CodeBlockTabsTrigger && child.props.value !== undefined)
      return [child.props.value];
    return tabValues(child.props.children);
  });
}

export function CodeBlockTabs({
  children,
  defaultValue,
  groupId,
  persist = false,
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  defaultValue?: string;
  groupId?: string;
  persist?: boolean;
}) {
  const id = useId();
  const values = tabValues(children);
  const [localValue, setLocalValue] = useState(defaultValue ?? values[0] ?? "");
  const sharedValue = useSyncExternalStore(
    (listener) => {
      if (!groupId) return () => {};
      const listeners = groupListeners.get(groupId) ?? new Set<() => void>();
      groupListeners.set(groupId, listeners);
      listeners.add(listener);
      const onStorage = (event: StorageEvent) => {
        if (persist && (event.key === storageKey(groupId) || event.key === null)) {
          groupValues.delete(groupId);
          listeners.forEach((notify) => notify());
        }
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        if (!listeners.size) groupListeners.delete(groupId);
        window.removeEventListener("storage", onStorage);
      };
    },
    () => (groupId ? readGroup(groupId, persist) : undefined),
    () => undefined,
  );
  const requested = sharedValue ?? localValue;
  const value = values.includes(requested) ? requested : (values[0] ?? "");
  return (
    <TabsContext
      value={{
        id,
        value,
        select: (next) => {
          setLocalValue(next);
          if (groupId) selectGroup(groupId, next, persist);
        },
      }}
    >
      <div {...props} className={`docs-code-tabs ${className}`}>
        {children}
      </div>
    </TabsContext>
  );
}

function useCodeTabs() {
  const state = useContext(TabsContext);
  if (!state) throw new Error("CodeBlockTabs components must be inside CodeBlockTabs.");
  return state;
}

export function CodeBlockTabsList({
  className = "",
  children,
  "aria-label": label,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  const copy = useContentCopy();
  return (
    <div
      {...props}
      className={`docs-code-tabs__list ${className}`}
      role="tablist"
      aria-label={label ?? copy.tabs}
    >
      {children}
    </div>
  );
}

export function CodeBlockTabsTrigger({ value, children }: { value: string; children?: ReactNode }) {
  const tabs = useCodeTabs();
  const suffix = encodeURIComponent(value);
  return (
    <button
      type="button"
      role="tab"
      id={`${tabs.id}-tab-${suffix}`}
      aria-controls={`${tabs.id}-panel-${suffix}`}
      aria-selected={tabs.value === value}
      tabIndex={tabs.value === value ? 0 : -1}
      onClick={() => tabs.select(value)}
      onKeyDown={(event) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        const list = event.currentTarget.closest('[role="tablist"]');
        const triggers = Array.from(
          list?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? [],
        );
        const current = triggers.indexOf(event.currentTarget);
        const backwards = getComputedStyle(event.currentTarget).direction === "rtl";
        const delta = (event.key === "ArrowRight" ? 1 : -1) * (backwards ? -1 : 1);
        const next =
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? triggers.length - 1
              : (current + delta + triggers.length) % triggers.length;
        event.preventDefault();
        triggers[next]?.focus();
        triggers[next]?.click();
      }}
    >
      {children}
    </button>
  );
}

export function CodeBlockTab({ value, children }: { value: string; children?: ReactNode }) {
  const tabs = useCodeTabs();
  const suffix = encodeURIComponent(value);
  return (
    <div
      role="tabpanel"
      id={`${tabs.id}-panel-${suffix}`}
      aria-labelledby={`${tabs.id}-tab-${suffix}`}
      hidden={tabs.value !== value}
      className="docs-code-tabs__panel"
      tabIndex={0}
    >
      {children}
    </div>
  );
}

export function Tabs({
  items,
  children,
  defaultIndex = 0,
  groupId,
  persist = false,
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  items: ReactNode[];
  defaultIndex?: number;
  groupId?: string;
  persist?: boolean;
}) {
  const copy = useContentCopy();
  const panels = Children.toArray(children).filter(
    (child) => isValidElement(child) && child.type === Tab,
  );
  const values = items.map((item, index) => (typeof item === "string" ? item : String(index)));
  return (
    <CodeBlockTabs
      {...props}
      defaultValue={values[defaultIndex]}
      groupId={groupId}
      persist={persist}
      className={`docs-content-tabs ${className}`}
    >
      <CodeBlockTabsList aria-label={copy.contentTabs}>
        {items.map((item, index) => (
          <CodeBlockTabsTrigger key={values[index]} value={values[index]}>
            {item}
          </CodeBlockTabsTrigger>
        ))}
      </CodeBlockTabsList>
      {panels.map(
        (panel, index) =>
          values[index] !== undefined && (
            <CodeBlockTab key={values[index]} value={values[index]}>
              {panel}
            </CodeBlockTab>
          ),
      )}
    </CodeBlockTabs>
  );
}

export function Tab({ children, className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...props} className={`docs-content-tabs__body ${className}`}>
      {children}
    </div>
  );
}

export function InlineIcon({
  src,
  alt = "",
  size = 16,
  children,
  className = "",
}: {
  src: string;
  alt?: string;
  size?: number;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`docs-inline-icon ${className}`}
      style={{ "--docs-inline-icon-size": `${size}px` } as CSSProperties}
    >
      <img src={src} alt={alt} width={size} height={size} />
      {children && <span>{children}</span>}
    </span>
  );
}

function MarkdownImage({
  src,
  alt = "",
  ...props
}: Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src?: string | { src: string; width?: number; height?: number };
}) {
  const data = typeof src === "object" ? src : { src, width: undefined, height: undefined };
  return (
    <img
      loading="lazy"
      decoding="async"
      width={data.width}
      height={data.height}
      {...props}
      src={data.src}
      alt={alt}
    />
  );
}

function heading(level: 1 | 2 | 3 | 4 | 5 | 6) {
  return function MarkdownHeading({ id, children, ...props }: HTMLAttributes<HTMLHeadingElement>) {
    const copy = useContentCopy();
    return createElement(
      `h${level}`,
      { ...props, id },
      <>
        {children}
        {id && (
          <a className="docs-heading-anchor" href={`#${id}`} aria-label={copy.anchor}>
            #
          </a>
        )}
      </>,
    );
  };
}

export const fumadocsDefaultComponents = {
  a: MarkdownLink,
  img: MarkdownImage,
  pre: CodeBlock,
  h1: heading(1),
  h2: heading(2),
  h3: heading(3),
  h4: heading(4),
  h5: heading(5),
  h6: heading(6),
  Callout,
  Card,
  Cards,
  Tabs,
  Tab,
  InlineIcon,
  CodeBlockTabs,
  CodeBlockTabsList,
  CodeBlockTabsTrigger,
  CodeBlockTab,
} satisfies MDXComponents;
