import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, PencilLine } from "lucide-react";
import { Link } from "react-router";
import type { Locale } from "../../lib/copy";
import { docsEditUrl } from "../../lib/docs-repository";

type NeighbourPage = {
  name: ReactNode;
  href: string;
  external?: boolean;
};

type FooterCopy = {
  pagination: string;
  previous: string;
  next: string;
  edit: string;
  updated: string;
};

const footerCopy = {
  zh: {
    pagination: "上一篇与下一篇",
    previous: "上一篇",
    next: "下一篇",
    edit: "在 GitHub 编辑此页面",
    updated: "最后更新于",
  },
  en: {
    pagination: "Previous and next pages",
    previous: "Previous",
    next: "Next",
    edit: "Edit this page on GitHub",
    updated: "Last updated",
  },
  ja: {
    pagination: "前のページと次のページ",
    previous: "前へ",
    next: "次へ",
    edit: "GitHub でこのページを編集",
    updated: "最終更新",
  },
} satisfies Record<Locale, FooterCopy>;

const dateLocales: Record<Locale, string> = {
  zh: "zh-CN",
  en: "en-US",
  ja: "ja-JP",
};

function PageLink({
  page,
  direction,
  label,
}: {
  page: NeighbourPage;
  direction: "previous" | "next";
  label: string;
}) {
  const Icon = direction === "previous" ? ChevronLeft : ChevronRight;
  const content = (
    <>
      <span className="docs-pagination__label">
        {direction === "previous" && <Icon size={16} aria-hidden="true" />}
        {label}
        {direction === "next" && <Icon size={16} aria-hidden="true" />}
      </span>
      <strong className="docs-pagination__title">{page.name}</strong>
    </>
  );

  return page.external ? (
    <a
      className={`docs-pagination__link docs-pagination__link--${direction}`}
      href={page.href}
      target="_blank"
      rel="noreferrer"
    >
      {content}
    </a>
  ) : (
    <Link className={`docs-pagination__link docs-pagination__link--${direction}`} to={page.href}>
      {content}
    </Link>
  );
}

export function DocsPageFooter({
  locale,
  pagePath,
  lastModified,
  previous,
  next,
}: {
  locale: Locale;
  pagePath: string;
  lastModified?: Date;
  previous?: NeighbourPage;
  next?: NeighbourPage;
}) {
  const copy = footerCopy[locale];
  const modifiedDate =
    lastModified &&
    new Intl.DateTimeFormat(dateLocales[locale], {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "Asia/Shanghai",
    }).format(lastModified);

  return (
    <footer className="docs-page-footer">
      <nav className="docs-pagination" aria-label={copy.pagination}>
        <div className="docs-pagination__slot">
          {previous && <PageLink page={previous} direction="previous" label={copy.previous} />}
        </div>
        <div className="docs-pagination__slot docs-pagination__slot--next">
          {next && <PageLink page={next} direction="next" label={copy.next} />}
        </div>
      </nav>

      <div className="docs-footer-meta">
        <a className="docs-edit-link" href={docsEditUrl(pagePath)} target="_blank" rel="noreferrer">
          <PencilLine size={17} aria-hidden="true" />
          <span>{copy.edit}</span>
        </a>
        {modifiedDate && lastModified ? (
          <p className="docs-updated">
            {copy.updated}{" "}
            <time dateTime={lastModified.toISOString().slice(0, 10)}>{modifiedDate}</time>
          </p>
        ) : null}
      </div>
    </footer>
  );
}
