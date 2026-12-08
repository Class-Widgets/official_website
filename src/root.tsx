import "./app.css";
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
} from "react-router";
import type { ReactNode } from "react";
import { ExternalLinkProvider } from "./components/external-link-provider";
import { SmoothScrollProvider } from "./components/smooth-scroll";
import { getLocaleFromPathname } from "./lib/copy";

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const locale = getLocaleFromPathname(pathname);
  return (
    <html lang={locale === "zh" ? "zh-CN" : locale}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link
          rel="icon"
          type="image/png"
          sizes="128x128"
          href="/images/cw2_logo128.png"
        />
        <link rel="apple-touch-icon" href="/images/design/logo.png" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <ExternalLinkProvider>
      <SmoothScrollProvider>
        <Outlet />
      </SmoothScrollProvider>
    </ExternalLinkProvider>
  );
}
