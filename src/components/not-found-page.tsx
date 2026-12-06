import {
  BookOpen,
  House,
} from "lucide-react";
import { localePath, useCopy } from "../lib/copy";
import { Art, Button } from "./ui/controls";
import { SiteLayout } from "./site-layout";

export function NotFoundPage() {
  const { copy, locale } = useCopy();

  return (
    <SiteLayout
      activePage={null}
      panelLinks
      contentClassName="homepage not-found-page"
    >
      <main id="main" className="not-found-main">
        <section
          className="not-found-hero"
          aria-labelledby="not-found-title"
        >
          <div className="not-found-art" aria-hidden="true">
            <Art
              name="404.png"
              width={128}
              height={128}
              className="not-found-art__image"
            />
          </div>
          <div className="not-found-copy">
            <h1 id="not-found-title">{copy.notFoundTitle}</h1>
            <p className="not-found-description">
              {copy.notFoundDescription}
            </p>
            <div className="not-found-actions">
              <Button
                primary
                flat
                href={localePath(locale, "/")}
                icon={<House size={20} />}
              >
                {copy.backHome}
              </Button>
              <Button
                flat
                href={localePath(locale, "/docs")}
                icon={<BookOpen size={20} />}
              >
                {copy.browseDocs}
              </Button>
            </div>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}
