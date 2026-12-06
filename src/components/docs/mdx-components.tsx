import type { MDXComponents } from "mdx/types";
import { SystemCompatibility, TranslationNotice } from "./custom-components";
import { fumadocsDefaultComponents } from "./fumadocs-components";
import { PageCards } from "./page-cards";

export { Card, Cards, CodeBlock, CodeBlockTab, CodeBlockTabs, CodeBlockTabsList, CodeBlockTabsTrigger, Callout, InlineIcon, Tab, Tabs } from "./fumadocs-components";
export { SystemCompatibility, TranslationNotice } from "./custom-components";
export { PageCards } from "./page-cards";

export const defaultDocsComponents = {
  ...fumadocsDefaultComponents,
  SystemCompatibility,
  TranslationNotice,
  PageCards,
} satisfies MDXComponents;
