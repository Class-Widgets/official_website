import type { MDXComponents } from "mdx/types";
import { SystemCompatibility, TranslationNotice } from "./custom-components";
import { fumadocsDefaultComponents } from "./fumadocs-components";

export { Card, Cards, CodeBlock, CodeBlockTab, CodeBlockTabs, CodeBlockTabsList, CodeBlockTabsTrigger, Callout, InlineIcon, Tab, Tabs } from "./fumadocs-components";
export { SystemCompatibility, TranslationNotice } from "./custom-components";

export const defaultDocsComponents = {
  ...fumadocsDefaultComponents,
  SystemCompatibility,
  TranslationNotice,
} satisfies MDXComponents;
