import type { StructuredData } from "fumadocs-core/mdx-plugins/remark-structure";

const cjkPattern = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/g;
const latinWordPattern = /[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g;

export function estimateReadingMinutes(structuredData?: StructuredData) {
  if (!structuredData) return;
  const text = [
    ...structuredData.headings.map((heading) => heading.content),
    ...structuredData.contents.map((content) => content.content),
  ].join(" ");
  const cjkCount = text.match(cjkPattern)?.length ?? 0;
  const latinWordCount = text.replace(cjkPattern, " ").match(latinWordPattern)?.length ?? 0;
  if (cjkCount === 0 && latinWordCount === 0) return;
  return Math.max(1, Math.ceil(cjkCount / 300 + latinWordCount / 200));
}
