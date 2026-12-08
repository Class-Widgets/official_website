import { Link, useLocation } from "react-router";
import { getLocaleFromPathname, stripLocalePrefix } from "../../lib/copy";
import { Callout } from "./fumadocs-components";

const messages = {
  zh: {
    title: "翻译进行中",
    before: "此文档仍在翻译中，请前往",
    link: "简体中文页面",
    after: "查看完整内容。",
  },
  en: {
    title: "Translations in progress",
    before: "This documentation is currently being localized. Please use the ",
    link: "Simplified Chinese version",
    after: " for the complete content.",
  },
  ja: {
    title: "翻訳作業中",
    before: "このドキュメントは現在ローカライズ中です。完全な内容は",
    link: "簡体字中国語版",
    after: "をご利用ください。",
  },
};

export function TranslationNotice({ href }: { href?: string }) {
  const { pathname } = useLocation();
  const locale = getLocaleFromPathname(pathname);
  if (locale === "zh") return null;
  const copy = messages[locale];

  return (
    <Callout type="warn" title={copy.title}>
      <p>
        {copy.before}
        <Link to={stripLocalePrefix(href ?? pathname)} hrefLang="zh-CN">
          {copy.link}
        </Link>
        {copy.after}
      </p>
    </Callout>
  );
}
