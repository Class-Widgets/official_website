import { useEffect, useState, type ReactNode } from "react";
import { ExternalLinkDialog } from "./external-link-dialog";

type PendingExternalLink = {
  href: string;
  siteTitle?: string;
  description?: string;
};

export function ExternalLinkProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<PendingExternalLink | null>(null);

  useEffect(() => {
    const intercept = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (
        !anchor ||
        anchor.target !== "_blank" ||
        anchor.dataset.externalDialog === "false"
      ) {
        return;
      }
      const url = new URL(anchor.href);
      if (!/^https?:$/.test(url.protocol) || url.origin === window.location.origin) {
        return;
      }
      event.preventDefault();
      setPending({
        href: url.href,
        siteTitle: anchor.dataset.externalTitle || undefined,
        description: anchor.dataset.externalDescription || undefined,
      });
    };
    document.addEventListener("click", intercept, true);
    return () => document.removeEventListener("click", intercept, true);
  }, []);

  return (
    <>
      {children}
      {pending && (
        <ExternalLinkDialog
          href={pending.href}
          siteTitle={pending.siteTitle}
          description={pending.description}
          onClose={() => setPending(null)}
        />
      )}
    </>
  );
}
