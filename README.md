# Class Widgets 2 官网

基于 React、React Router、TypeScript 和 Tailwind CSS 构建，教程文档使用 Fumadocs MDX。

使用单一浅色外观。预览如下
![网页预览](./readme-img.png)

## 开发与检查

需要 Node.js 22.12 或更新版本。使用 npm 安装依赖：

```sh
npm ci
npm run dev
npm run format
npm run format:check
npm run lint
npm run typecheck
npm run build
```

提交前 `lint-staged` 会自动格式化暂存的代码文件；完整检查可使用 `npm run format:check`。

WebStorm 可直接在根目录 `package.json` 的 npm Scripts 中运行 `dev`。

静态产物位于 `build/client`。首页、`/download`、`/community` 和 `/docs` 在构建时预渲染，不需要运行生产服务端。构建时将 SPA shell 复制为 `404.html`，供静态托管处理未匹配路径。EdgeOne 上不要配置 `/*` 到 SPA shell 的普通重写，否则 JavaScript、样式和校验文件也会返回 HTML，导致页面白屏。

对了我们还有个不错的徽章（不仅支持深浅色还有多语言哦）！具体请参照 [开发文档-下载徽章](https://cw.rinlit.cn/docs/development/download-badge)

<a href="https://cw.rinlit.cn/download">
    <picture>
        <source
          media="(prefers-color-scheme: dark)"
          srcset="src/assets/badge/dark-zh.svg">
        <img src="src/assets/badge/light-zh.svg" height="54" alt="在官网下载 Class Widgets 2" />
      </picture>
</a>

## 文档撰写

> [!TIP]
>
> 在参与贡献之前，你或许应该看看我们的 [教程编写规范](./DOCS_GUIDELINES.md)

文档内容位于 `content/docs`，访问路径统一以 `/docs` 开头。`content/docs/index.mdx` 是文档首页，其他 `.md` 或 `.mdx` 文件会根据目录和文件名自动生成页面。

文档按读者分为两个部分：

- `guide/`：面向普通用户的快速上手指南。
- `development/`：面向插件、Widget 和界面开发者的开发文档。

每个目录的 `index.mdx` 是目录首页。安装教程位于 `guide/download-and-install.mdx`（`/docs/guide/download-and-install`），开发概览位于 `development/overview.mdx`。在对应 `meta.json` 的 `pages` 中添加正文文件名来控制顺序；目录标题直接链接到该目录首页，箭头单独控制展开。

最小页面结构：

```mdx
---
title: 安装
---

## Windows

在正文中填写安装步骤。
```

注意：

- `title` 必填，并会显示为页面标题和侧栏名称。
- 页面标题由文档框架统一渲染，正文标题从 `##` 开始，不需要再写 `#`，否则会出现重复的一级标题。
- 文件名建议使用小写英文和短横线，例如 `getting-started.mdx`、`import-calendar.mdx`。
- 默认中文文件不带语言后缀，英文和日文分别使用 `.en.mdx`、`.ja.mdx`。

### 国际化结构

站点按 URL 路径区分语言，简体中文为默认语言且不带前缀：

- 中文：`/`、`/docs`、`/download`、`/community`
- 英文：`/en`、`/en/docs`、`/en/download`、`/en/community`
- 日文：`/ja`、`/ja/docs`、`/ja/download`、`/ja/community`

推荐目录结构：

```text
content/docs/
├── index.mdx
├── index.en.mdx
├── index.ja.mdx
├── meta.json
├── meta.en.json
├── meta.ja.json
├── guide/
│   ├── meta.json
│   ├── meta.en.json
│   ├── meta.ja.json
│   ├── index.mdx
│   ├── index.en.mdx
│   └── index.ja.mdx
└── development/
    ├── meta.json
    ├── meta.en.json
    ├── meta.ja.json
    ├── index.mdx
    ├── index.en.mdx
    └── index.ja.mdx
```

规则：

- 同一页面必须放在相同目录，并使用相同基础文件名。
- 中文使用 `page.mdx`，英文使用 `page.en.mdx`，日文使用 `page.ja.mdx`。
- 目录标题和排序使用 `meta.json`；对应语言使用 `meta.en.json`、`meta.ja.json`。
- 缺少某语言的正文或 `meta` 文件时自动回退中文。
- 正文中的 `/docs/...` 站内链接会自动保留当前语言路径前缀。
- 翻译完成前，在英文或日文目录首页写 `<TranslationNotice />` 即可显示翻译中提示，无需导入。组件自动使用当前页面的语言，链接至对应的简体中文页面；如需指定目标，使用 `<TranslationNotice href="/docs/guide" />`。简体中文页面中该组件不显示。翻译完成后移除这行即可。

正文内小图标可直接使用已注册的 `<InlineIcon src="/images/design/install-guide/windows.svg">Windows 徽标</InlineIcon>`，无需导入。组件统一提供 16px 尺寸、零圆角、零外边距与行内对齐，并保持图标和文字不拆行；只有图标时，用 `alt` 提供说明。
- 页面标题和正文按语言分别撰写，文件名、目录层级和链接目标保持一致。

### 新增页面

直接在 `content/docs` 中新建 `.mdx` 文件。例如：

```text
content/docs/
├── index.mdx
├── getting-started.mdx
└── advanced/
    ├── meta.json
    ├── index.mdx
    └── plugins.mdx
```

对应地址：

- `content/docs/getting-started.mdx` → `/docs/getting-started`
- `content/docs/advanced/index.mdx` → `/docs/advanced`
- `content/docs/advanced/plugins.mdx` → `/docs/advanced/plugins`

保存文件后，开发服务器会自动更新页面与侧栏。若开发服务器是在新增教程路由之前启动的，需要重启一次 `npm run dev`。

### 目录与排序

默认按文件名排序。需要调整侧栏标题、顺序或分组时，在对应目录添加 `meta.json`：

```json
{
  "title": "高级教程",
  "pages": [
    "index",
    "---扩展---",
    "plugins",
    "themes",
    "..."
  ]
}
```

- `title` 是侧栏中的目录名称。
- `pages` 按数组顺序展示页面。
- `---扩展---` 会生成一个分组分隔标题。
- `...` 表示在指定顺序之后自动收录剩余页面。
- 一旦提供 `pages`，没有列出的页面和目录不会进入导航。新增页面后如果侧栏没有出现，先检查这里。
- 页面地址在整个导航树中不能重复。

### 正文格式

常用 Markdown 写法：

````mdx
## 安装前准备

正文段落。

### 下载文件

1. 打开下载页面。
2. 选择对应平台。
3. 解压或运行安装程序。

- 列表项
- 另一个列表项

[前往安装教程](/docs/getting-started)

```ts
const platform = "windows";
```
````

链接教程内其他页面时，建议使用 `/docs/...` 开头的站内绝对路径。站内链接会保留当前语言，外部 HTTP(S) 链接默认在新标签页打开。

正文支持 [Fumadocs 默认 Markdown 语法](https://www.fumadocs.dev/zh-TW/docs/next/markdown)。`Callout`、`Cards`、`Card`、内容页签及代码页签由 `src/components/docs/fumadocs-components.tsx` 提供。项目专属组件由 `src/components/docs/custom-components.tsx` 统一导出；包含独立文案或检测逻辑的组件放在同名子目录中，例如 `src/components/docs/system-compatibility/`。两类组件都通过 `src/components/docs/mdx-components.tsx` 注册，无需在每篇文档中导入。正文样式集中在 `src/styles/docs-content.css`，页面导航和布局位于 `src/styles/docs.css`。

- Frontmatter 的 `title` 和可选 `description` 显示于正文上方；动态页面可在 frontmatter 的 `staticParams` 中列出参数，并通过 `props` 在正文、`<show when={...}>` 和导出的 frontmatter 中使用。
- 标题自动生成锚点，支持 `[#custom-id]`、`[!toc]` 和 `[toc]`。
- 代码块使用 Shiki 高亮，支持 `title="config.ts"`、`lineNumbers`、`lineNumbers=4`、`noCopy`，以及 `[!code highlight]`、`[!code word:文本]`、`[!code ++]`、`[!code --]`、`[!code focus]` 注释。
- 相邻代码块的 `tab="Windows"`、`tab="macOS"` 会自动组成页签。第一块代码添加 `tab-group="platform"`，即可让同组页签同步切换并记住选择；`npm` 语言代码块自动生成 npm、pnpm、yarn、bun 安装命令。
- `Callout` 支持 `info`、`warn`、`error`、`success`、`idea`；`Card` 支持 `title`、`href` 和 JSX `icon`，不填 `href` 则作为普通内容卡片。
- 目录首页使用 `<PageCards />` 自动读取当前目录下的页面，并按导航顺序生成卡片；卡片标题、摘要和链接分别来自各页面的 frontmatter 与路由。
- `<include>./shared/requirements.mdx</include>` 可嵌入相对路径文件，也支持官方 include 的代码区域和章节选择。
- 页签标题使用 Fumadocs 的 MDX 标题语法（已启用 `parseMdx: true`）。引用 `public` 下的 SVG 可写 `tab="<img src='/images/design/install-guide/windows.svg' alt='' /> Windows"`，无需导入组件；图标统一适配为 16×16。React 图标写 `tab="<Monitor /> Windows"` 时，必须先在 MDX 顶部添加 `import { Monitor } from 'lucide-react';`。普通文字页签继续写 `tab="Windows"`。

普通内容页签使用 `<Tabs items={[...]}>` 和对应顺序的 `<Tab>`，已统一注册，无需 import。`<Tab>` 标签与 Markdown 正文之间留一个空行，段落、加粗、列表、图片和链接均按正文渲染；仅代码示例才使用带 `tab` 的代码块。标题数组支持 JSX 图标，例如 `items={[<><img src="/images/design/install-guide/windows.svg" alt="" /> Windows</>, 'macOS']}`。可通过 `defaultIndex={1}` 设置默认页签，`groupId="platform" persist` 同步并记住同组选择。

```mdx
<Tabs items={['Windows', 'macOS']}>
<Tab>

**系统要求**

- Windows 10（1809 及以上）
- Windows 11

</Tab>
<Tab>

macOS 13（Ventura）及更高版本。

</Tab>
</Tabs>
```

代码页签示例：

````mdx
```bash tab="Windows" tab-group="platform"
winget install Example.App
```

```bash tab="macOS"
brew install example
```
````

### 图片资源

将图片放在 `public/images/docs`，然后在文档中使用绝对路径：

```mdx
![课程表编辑器界面预览](/images/docs/schedule-editor.png)
```

文件名使用小写英文和短横线，避免中文路径和空格。图片必须有能说明内容的替代文本。

### 本地预览与检查

```sh
npm run dev
```

打开 `http://localhost:5173/docs` 检查页面和侧栏。提交前运行：

```sh
npm run typecheck
npm run lint
npm run build
```

调整教程路由、内容源或导航组件时，还应检查桌面侧栏、移动端菜单和直接访问具体文档 URL 是否正常。

## 贡献

文档页脚会展示上一篇/下一篇导航、当前 MDX 文件在 GitHub 上的编辑入口，以及根据 Git 提交记录自动生成的最后更新日期。鸣谢名单位于 [`content/docs/acknowledgements.mdx`](./content/docs/acknowledgements.mdx)，并在导航中通过分隔符排在隐私政策之后。当前名单包括：

- [RinLit](https://github.com/RinLit-233-shiroko)

历届参与贡献：
- [lidongxun967](https://github.com/lidongxun967)

新增或修改文档后，如需加入鸣谢名单，请在鸣谢 MDX 的“文档编写”列表中按 `[名字](GitHub 主页)` 格式补充。提交改动前请运行 `npm run typecheck`、`npm run lint` 和 `npm run build`。

## 控件与页面

- `src/components/ui/controls.tsx`：Pill、Button、NavButton、Window。材质、按压光晕、拖动阻尼和弹性回弹参考 RinLit_Offical 的同名控件，使用 React 事件与原生 dialog 实现。
- `src/routes/home.tsx`：首页各区块、课程表编辑器切换、主题切换、导航和语言菜单。
- `src/components/site-panels.tsx`：获取窗口与社区窗口。
- `src/routes/docs.tsx`：教程页面、桌面侧栏和移动端文档菜单。
- `content/docs`：教程 Markdown/MDX 内容。
- `src/lib/docs-collection.ts`：Fumadocs 内容集合配置。
- `src/lib/source.ts`：文档页面树、路由与查询接口。
- `src/lib/i18n.ts`：教程支持的语言、默认语言、文件后缀解析和中文回退规则。
- `src/app.css`：Tailwind 组件层、自定义材质变量、响应式布局和减少动态效果支持。
- `src/lib/copy.ts`：中文、英文、日文文案与路径本地化工具。中文使用无前缀路径，英文使用 `/en/...`，日文使用 `/ja/...`。

字体沿用参考控件的 Sarasa 字体优先级，并提供系统字体回退。设计稿中的功能介绍占位文案仍作为草稿保留；英文与日文为实现时的初稿翻译。产品截图中的文字属于原始素材，不会随界面语言切换。

## 下载数据

下载窗口始终读取 `/2/releases.json`，源文件保持在仓库的 `public/2/releases.json`，字段结构为 `release` / `alpha` → `version` / `url`。版本号与 Windows ZIP 地址以该文件为准；预览通道始终提供安装器，正式通道在版本高于 `2.0.1.0` 时提供，安装器与 macOS 资源地址按版本号推导。下载链接仍可经过代理前缀，现有版本更新 workflow 的源文件路径保留。

Vite 的 `publicDir` 指向根目录 `public`，该目录内容会原样进入静态产物。

## 设计资源

`public/images/design` 保存从 Figma 导出的原始图片与 SVG。六张高亮背景按照素材库的导出说明使用图片；课程表编辑器、主题预览和插件图标分别对应设计稿中的素材。

素材来源：Figma 设计文件（在开发者群公开，见 [交流社区](https://cw.rinlit.cn/?panel=community)）
