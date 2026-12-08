import type { Locale } from "~/lib/copy";

export type BadgeBuilderCopy = {
  title: string;
  description: string;
  theme: string;
  themeAuto: string;
  themeLight: string;
  themeDark: string;
  themeAutoHint: string;
  themeLightHint: string;
  themeDarkHint: string;
  lang: string;
  langZh: string;
  langEn: string;
  langJa: string;
  preview: string;
  sizes: string;
  sizeLabel: string;
  sizeHint: string;
  snippet: string;
  markdown: string;
  html: string;
  copy: string;
  copied: string;
  copyError: string;
  url: string;
  copyUrl: string;
};

export const badgeBuilderCopy: Record<Locale, BadgeBuilderCopy> = {
  zh: {
    title: "生成徽章",
    description: "选择主题和语言，复制下面的代码即可嵌入 README、个人主页或文档。",
    theme: "主题",
    themeAuto: "自动",
    themeLight: "浅色",
    themeDark: "深色",
    themeAutoHint: "跟随页面明暗自动切换徽章",
    themeLightHint: "用于浅色页面，徽章为深色底",
    themeDarkHint: "用于深色页面，徽章为浅色底",
    lang: "语言",
    langZh: "简体中文",
    langEn: "English",
    langJa: "日本語",
    preview: "预览",
    sizes: "尺寸",
    sizeLabel: "高度",
    sizeHint: "文字已转为矢量轮廓，不依赖设备字体。",
    snippet: "嵌入代码",
    markdown: "Markdown",
    html: "HTML",
    copy: "复制",
    copied: "已复制",
    copyError: "复制失败",
    url: "图片地址",
    copyUrl: "复制地址",
  },
  en: {
    title: "Build a badge",
    description:
      "Pick a theme and language, then copy the snippet into a README, profile, or docs page.",
    theme: "Theme",
    themeAuto: "Auto",
    themeLight: "Light page",
    themeDark: "Dark page",
    themeAutoHint: "Switch badges with the page color scheme",
    themeLightHint: "For light pages; the badge is dark",
    themeDarkHint: "For dark pages; the badge is light",
    lang: "Language",
    langZh: "简体中文",
    langEn: "English",
    langJa: "日本語",
    preview: "Preview",
    sizes: "Size",
    sizeLabel: "Height",
    sizeHint: "Text is outlined, so it renders identically without local fonts.",
    snippet: "Embed code",
    markdown: "Markdown",
    html: "HTML",
    copy: "Copy",
    copied: "Copied",
    copyError: "Copy failed",
    url: "Image URL",
    copyUrl: "Copy URL",
  },
  ja: {
    title: "バッジを生成",
    description:
      "テーマと言語を選び、コードをコピーして README やプロフィール、ドキュメントに貼り付けます。",
    theme: "テーマ",
    themeAuto: "自動",
    themeLight: "ライトページ",
    themeDark: "ダークページ",
    themeAutoHint: "ページの明暗に合わせてバッジを切り替え",
    themeLightHint: "明るい背景向け。バッジは濃色",
    themeDarkHint: "暗い背景向け。バッジは淡色",
    lang: "言語",
    langZh: "簡体字中国語",
    langEn: "English",
    langJa: "日本語",
    preview: "プレビュー",
    sizes: "サイズ",
    sizeLabel: "高さ",
    sizeHint: "文字はアウトライン化済みで、端末フォントに依存しません。",
    snippet: "埋め込みコード",
    markdown: "Markdown",
    html: "HTML",
    copy: "コピー",
    copied: "コピーしました",
    copyError: "コピーに失敗しました",
    url: "画像 URL",
    copyUrl: "URL をコピー",
  },
};
