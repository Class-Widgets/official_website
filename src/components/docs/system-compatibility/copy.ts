import type { Locale } from "../../../lib/copy";

export const systemCompatibilityCopy = {
  zh: {
    checking: "正在检查当前设备…",
    supported: "你的设备可以运行 Class Widgets 2",
    unsupported: "你的设备目前不满足 Class Widgets 2 的要求",
    undetectable: "当前浏览器环境无法准确检测",
    meets: "此设备的操作系统版本符合要求",
    below: "此设备的操作系统版本不符合要求",
    cannotVerify: "当前浏览器未提供足够的系统信息",
    systemArchitectureUnknown: "当前浏览器无法确认 Windows 架构，无法判断 64 位安装包的兼容性。",
    architectureNotSupported: "Class Widgets 2 仅提供 64 位 Windows 安装包。",
    platformNotSupported: "Class Widgets 2 目前仅提供 Windows 和 macOS 安装包。",
    armWarning: "Windows ARM 设备未提供原生安装包，当前安装包可能通过转译运行。",
    unknownVersion: "版本未知",
    operatingSystem: "操作系统：",
    architecture64: "64 位",
    architecture32: "32 位",
    architectureArm: "ARM",
  },
  en: {
    checking: "Checking this device…",
    supported: "Your device can run Class Widgets 2",
    unsupported: "Your device does not currently meet the Class Widgets 2 requirements",
    undetectable: "This browser environment cannot detect the system accurately",
    meets: "This device's operating system version meets the requirements",
    below: "This device's operating system version does not meet the requirements",
    cannotVerify: "This browser did not provide enough system information",
    systemArchitectureUnknown:
      "This browser cannot confirm the Windows architecture or compatibility with the 64-bit package.",
    architectureNotSupported: "Class Widgets 2 is only available as a 64-bit Windows package.",
    platformNotSupported: "Class Widgets 2 is currently available for Windows and macOS only.",
    armWarning:
      "Windows on ARM has no native release; the current package may run through emulation.",
    unknownVersion: "Version unknown",
    operatingSystem: "Operating system: ",
    architecture64: "64-bit",
    architecture32: "32-bit",
    architectureArm: "ARM",
  },
  ja: {
    checking: "このデバイスを確認中…",
    supported: "お使いのデバイスは Class Widgets 2 を実行できます",
    unsupported: "お使いのデバイスは現在 Class Widgets 2 の要件を満たしていません",
    undetectable: "このブラウザー環境では正確に検出できません",
    meets: "このデバイスのオペレーティングシステムは要件を満たしています",
    below: "このデバイスのオペレーティングシステムは要件を満たしていません",
    cannotVerify: "このブラウザーから十分なシステム情報を取得できませんでした",
    systemArchitectureUnknown:
      "このブラウザーでは Windows のアーキテクチャと 64 ビット版パッケージの互換性を確認できません。",
    architectureNotSupported: "Class Widgets 2 の Windows 版は 64 ビット版のみ提供されています。",
    platformNotSupported: "Class Widgets 2 は現在 Windows と macOS 向けにのみ提供されています。",
    armWarning:
      "Windows on ARM 向けのネイティブ版はありません。現在のパッケージはエミュレーションで動作する可能性があります。",
    unknownVersion: "バージョン不明",
    operatingSystem: "オペレーティングシステム：",
    architecture64: "64 ビット",
    architecture32: "32 ビット",
    architectureArm: "ARM",
  },
} satisfies Record<Locale, Record<string, string>>;

export type SystemCompatibilityCopy = (typeof systemCompatibilityCopy)[Locale];
