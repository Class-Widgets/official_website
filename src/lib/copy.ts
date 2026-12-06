import { useEffect, useSyncExternalStore } from "react";
import { useLocation, useNavigate } from "react-router";

const zh = {
  docsShort: "教程",
  communityShort: "社区",
  ecosystemShort: "生态",
  home: "主页",
  docs: "教程",
  community: "社区",
  ecosystem: "生态",
  get: "获取",
  getNow: "现在获取",
  communityAction: "社区生态",
  language: "语言",
  close: "关闭",
  back: "返回",
  notFoundTitle: "这里空空如也 o(TヘTo)",
  notFoundDescription: "嘶，这页好像不存在啊。或许是链接的问题……不妨先去别处逛逛？",
  backHome: "返回主页",
  browseDocs: "浏览教程",
  loading: "正在获取版本信息…",
  retry: "重试",
  downloadError: "暂时无法获取版本信息，请稍后重试或前往 GitHub。",
  download: "下载",
  downloadWindows: "下载 Windows 版",
  downloadMacAppleSilicon: "下载 macOS 版（Apple 芯片）",
  downloadMacIntel: "下载 macOS 版（Intel 芯片）",
  downloadLinux: "下载 Linux 版",
  stable: "正式版",
  alpha: "预览版",
  releaseChannel: "选择版本",
  appleSilicon: "Apple 芯片",
  intel: "Intel 芯片",
  installWindows: "下载完成后解压文件，并运行其中的 ClassWidgets.exe。",
  installWindowsInstaller: "打开下载的安装程序，按以下步骤完成安装。",
  windowsInstallerGuide: "Windows 安装程序指引",
  otherDownloads: "其他下载方式",
  downloadRoute: "下载线路",
  routeAuto: "自动（官方加速）",
  routeDirect: "直连 GitHub",
  windowsPortable: "Windows 便携版本（ZIP）下载",
  chooseDownloadPlatform: "选择下载平台",
  allReleases: "在 GitHub Release 查看",
  installStepOpen: "从此窗口右上角的下载内容列表中打开安装程序",
  installStepAllow: "如果系统提示，请在系统对话框中点击“是”",
  installStepFinish: "在安装器的指引下安装\n即可大功告成",
  installMac: "下载完成后打开 DMG 文件，将 Class Widgets 拖入“应用程序”。",
  noPackage: "该平台暂未提供下载包",
  releaseNotes: "发行说明",
  source: "GitHub 仓库",
  plaza: "插件广场",
  copyright: "© Class Widgets, 保留所有权利.",
  tagline: "课程表的终极形态",
  introBefore: "这就是",
  introAccent: "未来形态",
  introAfter: "的课程表",
  intro:
    "Class Widgets 是一款能够显示实时教学进度的桌面小组件应用。其提供了美观的桌面小组件和高度的自定义选项，助力于思考和探索未来中科技与教学的结合。",
  highlightsTitle: "看看属于新版本的新精彩",
  highlightDesign: "设计再进阶。全新的光效设计，也让各个小组件的观感更进一步。",
  highlightEditor:
    "稳定、易用，两手抓。得益于更好的程序设计，Class Widgets 2 变得更加易于使用。",
  highlightEcosystem:
    "插件、主题，极致自定义。在“插件广场”中，各式插件任您挑选。更有内置 5 款精致主题。",
  editorTitle: "以最快速度开始",
  editorDescription:
    "Class Widgets 内置了全新的“课程表编辑器”。全新的设计大幅提升了你的排课效率，我们还兼容了多样的格式导入，你甚至可以直接导入你的日历文件。",
  timeline: "时间线",
  schedule: "课程表",
  subjects: "科目",
  editorAlt: "课程表编辑器界面预览",
  customizeAccent: "极致自定义",
  customizeAfter: "的小组件",
  customizeDescription:
    "在 Class Widgets 的一站式插件广场中，各式插件任您挑选。以及彰显个性的主题功能，并且为您内置了 5 个精美主题。",
  pluginPreview: "琳琅满目的插件，尽在插件广场",
  themeTitle: "多样的主题。",
  lightEffect: "光效",
  classic: "经典",
  skeuomorphic: "拟物",
  fluent: "流畅",
  themeAlt: "小组件主题预览",
  convenienceTitle: "各种情况，\n总能从容应对。",
  miniDescription: "浮窗、迷你模式等特色功能。",
  calendarDescription: "用调休轻松应对假期与临时调整。",
  swapDescription: "随时换课，安排更灵活。",
  moreTitle: "更多精彩看这里",
  notificationDescription: "灵动通知与全新的通知系统。",
  reportDescription: "崩溃时，\n也能智能检测。",
  developmentDescription: "开发插件，并在插件广场一站式分发。",
  documentationDescription: "使用文档，\n随时查阅。",
  current: "当前活动",
  next: "接下来",
  remaining: "距结束还有",
  endsIn: "距结束还有",
  free: "自由时间",
  computing: "信息技术",
  nextShort: "英 化 语 体 地",
  nextLong: "物理 数学 地理 化学",
  dateJune: "六月 1 日",
  dateAugust: "八月 24 日",
  sunny: "晴 海口",
  rain: "即将下雨",
  minutes: "分钟后",
  notification: "灵动通知",
  welcome: "欢迎使用",
  notifyBefore: "让通知",
  notifyAfter: "以全新形态上新",
  reportTitle: "您的 Class Widgets 遇到了问题  (>_<)",
  reportIntro:
    "您可以尝试重新启动。若怀疑是插件或主题等额外修改导致的，建议以“安全模式”重新启动以排查。",
  smartDetection: "智能检测",
  reportBody:
    "Class Widgets 注意到了该问题由插件“问题插件”引发。您可以尝试禁用插件，并直接重新启动。",
  problemPlugin: "问题插件",
  risk: "高风险，建议禁用",
  disable: "禁用",
  details: "查看详细情况",
  exportLog: "导出日志",
  restart: "重新启动",
  downloadTitle: "获取 Class Widgets 2",
  downloadDescription: "选择适合你的版本，开始全新的桌面课表体验。",
  previewNotice: "预览版包含开发中的功能，可能存在不稳定的情况。",
  installGuide: "安装与使用指南",
  communityTitle: "交流社区",
  communityHeading: "找到我们",
  communityDescription:
    "分享你的桌面、交流使用心得，和我们一起探索课程表的未来形态。",
  qq: "QQ 交流群",
  discord: "Discord 社区",
  discussions: "GitHub 讨论区",
  communityRules: "社群规范与交流指引",
  open: "前往",
  externalLinkTitle: "你正在前往外部网站",
  externalLinkDescription:
    "你将离开 Class Widgets 并打开一个外部网站，链接会在新标签页中显示。该网站可能使用不同的隐私政策和服务条款。",
  plazaNotice: "插件广场是 Class Widgets 的配套服务，可在此浏览和获取插件与主题。",
  continueAction: "继续前往",
  cancel: "取消",
  preview: "小组件预览",
  skip: "跳到主要内容",
  unavailable: "暂无可用版本",
};

type Copy = { [Key in keyof typeof zh]: string };

const en: Copy = {
  docsShort: "Guides",
  communityShort: "Chat",
  ecosystemShort: "Plaza",
  home: "Home",
  docs: "Tutorials",
  community: "Community",
  ecosystem: "Ecosystem",
  get: "Get",
  getNow: "Get it now",
  communityAction: "Community",
  language: "Language",
  close: "Close",
  back: "Back",
  notFoundTitle: "There’s nothing here o(TヘTo)",
  notFoundDescription:
    "Hmm, this page doesn’t seem to exist. Maybe the link is off... Why not look around elsewhere?",
  backHome: "Back to home",
  browseDocs: "Browse tutorials",
  loading: "Fetching release information…",
  retry: "Retry",
  downloadError:
    "Release information is unavailable. Try again or visit GitHub.",
  download: "Download",
  downloadWindows: "Download for Windows",
  downloadMacAppleSilicon: "Download for macOS (Apple silicon)",
  downloadMacIntel: "Download for macOS (Intel)",
  downloadLinux: "Download for Linux",
  stable: "Stable",
  alpha: "Preview",
  releaseChannel: "Choose a release channel",
  appleSilicon: "Apple silicon",
  intel: "Intel",
  installWindows: "After the download, extract the archive and run ClassWidgets.exe.",
  installWindowsInstaller: "Open the downloaded installer and follow the steps below.",
  windowsInstallerGuide: "Windows installer guide",
  otherDownloads: "Other download options",
  downloadRoute: "Download route",
  routeAuto: "Auto (official mirror)",
  routeDirect: "Direct GitHub",
  windowsPortable: "Download Windows portable version (ZIP)",
  chooseDownloadPlatform: "Choose a download platform",
  allReleases: "View on GitHub Releases",
  installStepOpen: "Open the installer from Downloads in the top right",
  installStepAllow: "If prompted, select “Yes” in the system dialog",
  installStepFinish: "Follow the installer’s instructions.\nYou’re all set!",
  installMac: "After the download, open the DMG and drag Class Widgets to Applications.",
  noPackage: "No package available for this platform yet",
  releaseNotes: "Release notes",
  source: "GitHub",
  plaza: "Plugin Plaza",
  copyright: "© Class Widgets. All rights reserved.",
  tagline: "The Ultimate Timetable",
  introBefore: "Meet the ",
  introAccent: "future",
  introAfter: " of schedules",
  intro:
    "Class Widgets brings your teaching schedule to your desktop in real time. Beautiful widgets and flexible customization help explore new connections between technology and learning.",
  highlightsTitle: "A new version. New possibilities.",
  highlightDesign:
    "Design, refined. New lighting effects bring a fresh look to every widget.",
  highlightEditor:
    "Stable and easy to use. A thoughtfully redesigned foundation makes Class Widgets 2 more approachable.",
  highlightEcosystem:
    "Plugins and themes, made for you. Discover plugins in Plugin Plaza and five carefully crafted built-in themes.",
  editorTitle: "Get started in no time",
  editorDescription:
    "Meet the new Schedule Editor. A redesigned interface makes scheduling faster, with support for importing different formats—even your calendar files.",
  timeline: "Timeline",
  schedule: "Schedule",
  subjects: "Subjects",
  editorAlt: "Schedule Editor preview",
  customizeAccent: "Make it yours",
  customizeAfter: ", widget by widget",
  customizeDescription:
    "Discover plugins in the one-stop Plugin Plaza. Express yourself with themes, including five beautiful designs built right in.",
  pluginPreview: "A world of plugins in Plugin Plaza",
  themeTitle: "A theme for every desktop.",
  lightEffect: "Light Effect",
  classic: "Classic",
  skeuomorphic: "Skeuomorphic",
  fluent: "Fluent",
  themeAlt: "Widget theme preview",
  convenienceTitle: "Whatever the day brings,\nyou’re ready.",
  miniDescription: "Floating widgets and Mini Mode.",
  calendarDescription: "Reschedule days for holidays.",
  swapDescription: "Swap classes with ease.",
  moreTitle: "And there’s more",
  notificationDescription: "Meet the new notification system.",
  reportDescription: "Smart detection,\nwhen things go wrong.",
  developmentDescription: "Build plugins and share them in Plugin Plaza.",
  documentationDescription: "Documentation,\nwhenever you need it.",
  current: "Current Activity",
  next: "Upcoming",
  remaining: "Remaining",
  endsIn: "Ends in",
  free: "Free Time",
  computing: "History",
  nextShort: "Eng Chem PE IT",
  nextLong: "Physics Geography Mathematics",
  dateJune: "June 1",
  dateAugust: "August 24",
  sunny: "Clear · LA",
  rain: "Rain in",
  minutes: "mins",
  notification: "Dynamic Notification",
  welcome: "Evolved Timetable",
  notifyBefore: "Notifications",
  notifyAfter: "in a new light",
  reportTitle: "Class Widgets ran into a problem  (>_<)",
  reportIntro:
    "Try restarting. If a plugin or theme may be responsible, restart in safe mode to investigate.",
  smartDetection: "Smart detection",
  reportBody:
    "Class Widgets detected a problem with a plugin. Try disabling it and restarting.",
  problemPlugin: "Problem plugin",
  risk: "High risk · consider disabling",
  disable: "Disable",
  details: "View details",
  exportLog: "Export logs",
  restart: "Restart",
  downloadTitle: "Get Class Widgets 2",
  downloadDescription: "Choose a release and reimagine your desktop schedule.",
  previewNotice:
    "Preview releases include features in development and may be unstable.",
  installGuide: "Installation and user guide",
  communityTitle: "Join the community",
  communityHeading: "Find us",
  communityDescription:
    "Share your desktop, exchange ideas, and explore the future of schedules with us.",
  qq: "QQ group",
  discord: "Discord",
  discussions: "GitHub Discussions",
  communityRules: "Community rules and guidelines",
  open: "Open",
  externalLinkTitle: "You’re about to visit an external website",
  externalLinkDescription:
    "You’ll leave Class Widgets and open an external website in a new tab. The site may use different privacy policies or terms of service.",
  plazaNotice:
    "Plugin Plaza is the Class Widgets companion service for discovering plugins and themes. It is currently only available in Simplified Chinese.",
  continueAction: "Continue",
  cancel: "Cancel",
  preview: "Widget preview",
  skip: "Skip to content",
  unavailable: "No release available",
};

const ja: Copy = {
  docsShort: "ガイド",
  communityShort: "交流",
  ecosystemShort: "プラザ",
  home: "ホーム",
  docs: "チュートリアル",
  community: "コミュニティ",
  ecosystem: "エコシステム",
  get: "入手",
  getNow: "今すぐ入手",
  communityAction: "コミュニティ",
  language: "言語",
  close: "閉じる",
  back: "戻る",
  notFoundTitle: "ここは空っぽです o(TヘTo)",
  notFoundDescription:
    "うーん、このページは存在しないみたいです。リンクが違うのかも……ほかの場所を見てみませんか？",
  backHome: "ホームへ戻る",
  browseDocs: "ガイドを見る",
  loading: "バージョン情報を取得中…",
  retry: "再試行",
  downloadError:
    "バージョン情報を取得できません。再試行するか GitHub をご覧ください。",
  download: "ダウンロード",
  downloadWindows: "Windows 版をダウンロード",
  downloadMacAppleSilicon: "macOS 版をダウンロード（Apple シリコン）",
  downloadMacIntel: "macOS 版をダウンロード（Intel）",
  downloadLinux: "Linux 版をダウンロード",
  stable: "安定版",
  alpha: "プレビュー版",
  releaseChannel: "リリースチャンネルを選択",
  appleSilicon: "Apple シリコン",
  intel: "Intel",
  installWindows: "ダウンロード後に展開し、ClassWidgets.exe を実行してください。",
  installWindowsInstaller: "ダウンロードしたインストーラーを開き、次の手順でインストールしてください。",
  windowsInstallerGuide: "Windows インストール手順",
  otherDownloads: "その他のダウンロード方法",
  downloadRoute: "ダウンロード経路",
  routeAuto: "自動（公式ミラー）",
  routeDirect: "GitHub に直接接続",
  windowsPortable: "Windows ポータブル版（ZIP）をダウンロード",
  chooseDownloadPlatform: "ダウンロードするプラットフォームを選択",
  allReleases: "GitHub Releases で見る",
  installStepOpen: "このウィンドウの右上のダウンロード一覧からインストーラーを開きます",
  installStepAllow: "確認画面が表示されたら、システムのダイアログで「はい」を選択します",
  installStepFinish: "インストーラーの案内に従えば、\n完了です",
  installMac: "ダウンロード後に DMG を開き、Class Widgets をアプリケーションへドラッグしてください。",
  noPackage: "このプラットフォームの配布はまだありません",
  releaseNotes: "リリースノート",
  source: "GitHub",
  plaza: "プラグインプラザ",
  copyright: "© Class Widgets. 全著作権所有。",
  tagline: "時間割、その究極形。",
  introBefore: "これが",
  introAccent: "未来の",
  introAfter: "時間割",
  intro:
    "Class Widgets は、授業の進行をリアルタイムで表示するデスクトップウィジェットアプリです。美しいウィジェットと柔軟なカスタマイズで、テクノロジーと学びの新しいつながりを探ります。",
  highlightsTitle: "新しいバージョン、新しい可能性",
  highlightDesign:
    "デザインがさらに進化。新しい光の表現が、ウィジェットをより美しく。",
  highlightEditor:
    "安定性と使いやすさを両立。設計を見直し、Class Widgets 2 はさらに使いやすくなりました。",
  highlightEcosystem:
    "プラグインとテーマで自由自在。プラグインプラザと、5 つの内蔵テーマをお楽しみください。",
  editorTitle: "すぐに、はじめよう",
  editorDescription:
    "新しい時間割エディターを搭載。使いやすいデザインで時間割作成がスムーズに。さまざまな形式や、カレンダーファイルのインポートにも対応します。",
  timeline: "タイムライン",
  schedule: "時間割",
  subjects: "科目",
  editorAlt: "時間割エディターのプレビュー",
  customizeAccent: "自由にカスタマイズ",
  customizeAfter: "できるウィジェット",
  customizeDescription:
    "プラグインプラザで、お好みのプラグインを。個性を表現できるテーマも充実し、美しい 5 つのテーマを内蔵しています。",
  pluginPreview: "多彩なプラグインを、プラグインプラザで",
  themeTitle: "デスクトップに合うテーマを。",
  lightEffect: "光の演出",
  classic: "クラシック",
  skeuomorphic: "スキューモーフィック",
  fluent: "Fluent",
  themeAlt: "ウィジェットテーマのプレビュー",
  convenienceTitle: "どんな一日にも、\n余裕をもって。",
  miniDescription: "フローティングウィジェットとミニモード。",
  calendarDescription: "振替日にも柔軟に対応。",
  swapDescription: "授業の振替も簡単。",
  moreTitle: "ほかにも、たくさん",
  notificationDescription: "ダイナミック通知と、新しい通知システム。",
  reportDescription: "問題発生時も、\nスマートに検出。",
  developmentDescription: "プラグインを作って、プラグインプラザで公開。",
  documentationDescription: "必要なときに、\nドキュメントで。",
  current: "現在のアクティビティ",
  next: "今後の",
  remaining: "終了まであと",
  endsIn: "終了まであと",
  free: "自由時間",
  computing: "情報技術",
  nextShort: "英 化 国 体 地",
  nextLong: "物理 数学 地理 化学",
  dateJune: "6月1日",
  dateAugust: "8月24日",
  sunny: "晴 川崎",
  rain: "まもなく雨",
  minutes: "分後",
  notification: "ダイナミック通知",
  welcome: "進化した時間割",
  notifyBefore: "通知が",
  notifyAfter: "新しいかたちに",
  reportTitle: "Class Widgets に問題が発生しました  (>_<)",
  reportIntro:
    "再起動をお試しください。プラグインやテーマが原因と思われる場合は、セーフ モードでご確認ください。",
  smartDetection: "スマート検出",
  reportBody:
    "プラグインによる問題を検出しました。無効にして再起動をお試しください。",
  problemPlugin: "問題のあるプラグイン",
  risk: "高リスク・無効化を推奨",
  disable: "無効化",
  details: "詳細を表示",
  exportLog: "ログを書き出す",
  restart: "再起動",
  downloadTitle: "Class Widgets 2 を入手",
  downloadDescription: "バージョンを選んで、新しいデスクトップ時間割を。",
  previewNotice:
    "プレビュー版には開発中の機能が含まれ、動作が不安定な場合があります。",
  installGuide: "インストール・ユーザーガイド",
  communityTitle: "コミュニティ",
  communityHeading: "つながりましょう",
  communityDescription:
    "デスクトップや使い方を共有し、時間割の未来を一緒に探りましょう。",
  qq: "QQ グループ",
  discord: "Discord",
  discussions: "GitHub Discussions",
  communityRules: "コミュニティガイドライン",
  open: "開く",
  externalLinkTitle: "外部サイトへ移動します",
  externalLinkDescription:
    "Class Widgets を離れ、外部サイトを新しいタブで開きます。サイトによってはプライバシーポリシーや利用規約が異なる場合があります。",
  plazaNotice:
    "プラグインプラザは Class Widgets の公式サービスで、プラグインやテーマを探せます。現在は簡体字中国語のみで提供されています。",
  continueAction: "続行",
  cancel: "キャンセル",
  preview: "ウィジェットのプレビュー",
  skip: "本文へスキップ",
  unavailable: "利用可能なバージョンがありません",
};

export type Locale = "zh" | "en" | "ja";
const subscribeToHydration = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;
export const locales = { zh: "简体中文", en: "English", ja: "日本語" };
const dictionaries: Record<Locale, Copy> = { zh, en, ja };

export function getLocaleFromPathname(pathname: string): Locale {
  const segment = pathname.split("/").filter(Boolean)[0];
  return segment === "en" || segment === "ja" ? segment : "zh";
}

export function stripLocalePrefix(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean);
  if (segments[0] === "en" || segments[0] === "ja") segments.shift();
  return segments.length ? `/${segments.join("/")}` : "/";
}

export function localePath(locale: Locale, path: string): string {
  const suffixIndex = path.search(/[?#]/);
  const pathname =
    suffixIndex === -1 ? path : path.slice(0, suffixIndex);
  const suffix = suffixIndex === -1 ? "" : path.slice(suffixIndex);
  const unprefixed = stripLocalePrefix(
    pathname.startsWith("/") ? pathname : `/${pathname}`,
  );
  if (locale === "zh") return `${unprefixed}${suffix}`;
  const localized =
    unprefixed === "/" ? `/${locale}` : `/${locale}${unprefixed}`;
  return `${localized}${suffix}`;
}

export function useCopy() {
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    clientSnapshot,
    serverSnapshot,
  );
  const location = useLocation();
  const navigate = useNavigate();
  const locale = getLocaleFromPathname(location.pathname);
  useEffect(() => {
    document.documentElement.lang = locale === "zh" ? "zh-CN" : locale;
  }, [locale]);
  const changeLocale = (next: Locale) => {
    navigate(
      {
        pathname: localePath(next, location.pathname),
        search: location.search,
        hash: location.hash,
      },
      { preventScrollReset: true },
    );
  };
  return { copy: dictionaries[locale], locale, changeLocale, hydrated };
}

export type { Copy };
