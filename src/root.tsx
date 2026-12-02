import "./app.css";
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import type { ReactNode } from "react";
import { ExternalLinkProvider } from "./components/external-link-provider";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light" />
        <meta
          name="description"
          content="Class Widgets 2：美观、易用、可自定义的桌面课表组件。探索时间线、课程表编辑器、插件和主题。"
        />
        <meta
          property="og:title"
          content="Class Widgets 2 · 课程表的终极形态"
        />
        <meta property="og:description" content="探索未来形态的桌面课程表。" />
        <meta property="og:type" content="website" />
        <link rel="icon" href="/favicon.ico" />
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
      <Outlet />
    </ExternalLinkProvider>
  );
}
