export type CompatibilityStatus = "supported" | "unsupported" | "warning" | "unknown";
export type CompatibilityIssue =
  "version" | "architecture" | "architecture-unknown" | "platform" | "unknown";
export type WindowsArchitecture = "x64" | "x86" | "ARM64" | "ARM32" | "unknown";

export type CompatibilityResult = {
  status: CompatibilityStatus;
  issue?: CompatibilityIssue;
  platform: string;
  version?: string;
  architecture?: WindowsArchitecture;
};

const windowsPlatformVersions: Record<number, string> = {
  1: "1507",
  2: "1511",
  3: "1607",
  4: "1703",
  5: "1709",
  6: "1803",
  7: "1809",
  8: "1903 / 1909",
  10: "2004 / 20H2 / 21H1 / 21H2",
};

type NavigatorWithUAData = Navigator & {
  userAgentData?: {
    platform: string;
    getHighEntropyValues: (
      hints: string[],
    ) => Promise<{ platformVersion?: string; architecture?: string; bitness?: string }>;
  };
};

function getPlatform(navigatorData: NavigatorWithUAData) {
  const hintPlatform = navigatorData.userAgentData?.platform;
  if (hintPlatform) {
    const normalizedHint = hintPlatform.toLowerCase();
    if (normalizedHint.includes("windows")) return "Windows";
    if (normalizedHint.includes("mac")) return "macOS";
    if (normalizedHint.includes("android")) return "Android";
    if (normalizedHint.includes("ios")) return "iOS";
    if (normalizedHint.includes("chrome")) return "ChromeOS";
    if (normalizedHint.includes("linux")) return "Linux";
  }
  const source =
    `${hintPlatform ?? ""} ${navigatorData.platform} ${navigatorData.userAgent}`.toLowerCase();
  if (/windows/.test(source)) return "Windows";
  if (/macintosh|mac os|macintel/.test(source)) return "macOS";
  if (/android/.test(source)) return "Android";
  if (/iphone|ipad|ipod/.test(source)) return "iOS";
  if (/cros/.test(source)) return "ChromeOS";
  if (/linux|x11/.test(source)) return "Linux";
  return "";
}

function mapArchitecture(architecture?: string, bitness?: string): WindowsArchitecture | undefined {
  if (architecture === "x86") {
    if (bitness === "64") return "x64";
    if (bitness === "32") return "x86";
    return "unknown";
  }
  if (architecture === "arm") {
    if (bitness === "64") return "ARM64";
    if (bitness === "32") return "ARM32";
    return "unknown";
  }
  return undefined;
}

export async function detectSystemCompatibility(
  navigatorData: Navigator = window.navigator,
): Promise<CompatibilityResult> {
  const nav = navigatorData as NavigatorWithUAData;
  const platform = getPlatform(nav);
  if (!platform) return { status: "unknown", issue: "unknown", platform: "" };
  if (platform !== "Windows" && platform !== "macOS") {
    return { status: "unsupported", issue: "platform", platform };
  }

  let platformVersion: string | undefined;
  let architecture: WindowsArchitecture | undefined;
  try {
    const values = await nav.userAgentData?.getHighEntropyValues([
      "platformVersion",
      "architecture",
      "bitness",
    ]);
    platformVersion = values?.platformVersion;
    architecture = mapArchitecture(values?.architecture, values?.bitness);
  } catch {
    platformVersion = undefined;
  }

  const major = Number.parseInt(platformVersion?.split(".")[0] ?? "", 10);
  if (platform === "Windows") {
    if (!Number.isFinite(major)) {
      const olderVersion = /Windows NT (5\.|6\.)/.test(nav.userAgent);
      return olderVersion
        ? { status: "unsupported", issue: "version", platform: "Windows" }
        : { status: "unknown", issue: "unknown", platform: "Windows", architecture };
    }

    const version =
      major >= 13
        ? "11 (21H2+)"
        : major > 0
          ? `10 (${windowsPlatformVersions[major]})`
          : platformVersion;
    const versionSupported = major >= 7;
    if (!versionSupported) {
      return {
        status: "unsupported",
        issue: "version",
        platform: "Windows",
        version,
        architecture,
      };
    }
    if (!architecture) {
      return { status: "unknown", issue: "architecture-unknown", platform: "Windows", version };
    }
    if (architecture !== "x64" && architecture !== "ARM64") {
      return {
        status: "unsupported",
        issue: "architecture",
        platform: "Windows",
        version,
        architecture,
      };
    }
    return {
      status: architecture === "ARM64" ? "warning" : "supported",
      platform: "Windows",
      version,
      architecture,
    };
  }

  const macOSVersion = platformVersion?.replaceAll("_", ".");
  if (!Number.isFinite(major)) return { status: "unknown", issue: "unknown", platform: "macOS" };
  return {
    status: major >= 13 ? "supported" : "unsupported",
    issue: major >= 13 ? undefined : "version",
    platform: "macOS",
    version: macOSVersion,
  };
}
