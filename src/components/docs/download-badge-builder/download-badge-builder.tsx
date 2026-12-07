import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useLocation } from "react-router";
import { getLocaleFromPathname } from "../../../lib/copy";
import type { BadgeLocale, BadgeTheme } from "../../../lib/download-badge";
import { badgeBuilderCopy } from "./copy";

const SITE = "https://cw.rinlit.cn";

const SIZES: Record<BadgeLocale, { width: number; height: number }> = {
  zh: { width: 189, height: 46 },
  en: { width: 186, height: 46 },
  ja: { width: 159, height: 46 },
};

function useClipboard() {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
      window.setTimeout(() => setState("idle"), 2000);
    } catch {
      setState("error");
      window.setTimeout(() => setState("idle"), 2000);
    }
  };
  return { state, copy };
}

function CopyButton({ text, label, copied, error }: {
  text: string;
  label: string;
  copied: string;
  error: string;
}) {
  const { state, copy } = useClipboard();
  const current = state === "copied" ? copied : state === "error" ? error : label;
  return (
    <button
      type="button"
      className={`badge-builder__copy${state === "copied" ? " is-copied" : ""}`}
      aria-label={current}
      title={current}
      onClick={() => copy(text)}
    >
      {state === "copied" ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
      <span>{current}</span>
    </button>
  );
}

function OptionGroup<T extends string>({ label, value, options, onChange }: {
  label: string;
  value: T;
  options: { value: T; label: string; hint?: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="badge-builder__field">
      <span className="badge-builder__label">{label}</span>
      <div className="badge-builder__segmented" role="radiogroup" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            className={value === option.value ? "is-active" : undefined}
            title={option.hint}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function DownloadBadgeBuilder() {
  const [theme, setTheme] = useState<BadgeTheme>("light");
  const [locale, setLocale] = useState<BadgeLocale>("zh");
  const [snippet, setSnippet] = useState<"markdown" | "html">("markdown");
  const copy = badgeBuilderCopy[getLocaleFromPathname(useLocation().pathname)];

  const path = `/downloadbadge/${theme}-${locale}.svg`;
  const url = `${SITE}${path}`;
  const size = SIZES[locale];
  const markdown = `[![${locale === "zh" ? "在官网下载 Class Widgets 2" : locale === "ja" ? "公式サイトからダウンロード" : "Download from the Official Website"}](${url})](${SITE}/download)`;
  const html = `<a href="${SITE}/download">\n  <img src="${url}" width="${size.width}" height="${size.height}" alt="${locale === "zh" ? "在官网下载 Class Widgets 2" : locale === "ja" ? "公式サイトからダウンロード" : "Download from the Official Website"}" />\n</a>`;
  const code = snippet === "markdown" ? markdown : html;

  return (
    <section className="badge-builder" aria-label={copy.title}>
      <header className="badge-builder__header">
        <strong>{copy.title}</strong>
        <p>{copy.description}</p>
      </header>

      <div className="badge-builder__body">
        <div className="badge-builder__controls">
          <OptionGroup
            label={copy.theme}
            value={theme}
            onChange={setTheme}
            options={[
              { value: "light", label: copy.themeLight, hint: copy.themeLightHint },
              { value: "dark", label: copy.themeDark, hint: copy.themeDarkHint },
            ]}
          />
          <OptionGroup
            label={copy.lang}
            value={locale}
            onChange={setLocale}
            options={[
              { value: "zh", label: copy.langZh },
              { value: "en", label: copy.langEn },
              { value: "ja", label: copy.langJa },
            ]}
          />
          <div className="badge-builder__meta">
            <span>
              {copy.sizeLabel} <code>{size.width} × {size.height}</code>
            </span>
          </div>
        </div>

        <div className={`badge-builder__preview badge-builder__preview--${theme}`} aria-live="polite">
          <span className="badge-builder__preview-label">{copy.preview}</span>
          <img src={path} width={size.width} height={size.height} alt="" />
        </div>
      </div>

      <div className="badge-builder__code">
        <div className="badge-builder__code-head">
          <div className="badge-builder__tabs" role="tablist" aria-label={copy.snippet}>
            {(["markdown", "html"] as const).map((value) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={snippet === value}
                className={snippet === value ? "is-active" : undefined}
                onClick={() => setSnippet(value)}
              >
                {value === "markdown" ? copy.markdown : copy.html}
              </button>
            ))}
          </div>
          <CopyButton text={code} label={copy.copy} copied={copy.copied} error={copy.copyError} />
        </div>
        <pre className="badge-builder__pre"><code>{code}</code></pre>
        <div className="badge-builder__url">
          <span>{copy.url}</span>
          <code>{url}</code>
          <CopyButton text={url} label={copy.copyUrl} copied={copy.copied} error={copy.copyError} />
        </div>
      </div>
    </section>
  );
}
