import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { Art, Button } from "./ui/controls";
import { Dropdown } from "./ui/dropdown";
import { WindowsInstallGuide } from "./windows-install-guide";
import { localePath, type Copy, type Locale } from "../lib/copy";
import {
  GITHUB_MIRRORS,
  readDownloadRoute,
  resolveDownloadUrl,
  setDownloadRoute,
  subscribeDownloadRoute,
  type DownloadRoute,
} from "../lib/github-mirror";

const REPOSITORY = "https://github.com/RinLit-233-shiroko/Class-Widgets-2";
const DOCS = "/docs";
const RELEASE_MANIFEST = "/2/releases.json";
const WINDOWS_INSTALLER_MIN_VERSION = "2.0.1.0";
interface Release {
  version: string;
  url: Record<string, string | undefined>;
}
interface Releases {
  release: Release;
  alpha: Release;
}

type DownloadPlatform = "windows" | "macos";
type MacArchitecture = "arm64" | "x64";
type ReleaseChannel = "release" | "alpha";

function LoadingIndicator({ label }: { label: string }) {
  return (
    <span className="download-loading" role="status" aria-label={label}>
      <span className="download-spinner" aria-hidden="true" />
    </span>
  );
}

function ReleaseChannelDropdown({
  copy,
  value,
  onChange,
}: {
  copy: Copy;
  value: ReleaseChannel;
  onChange: (value: ReleaseChannel) => void;
}) {
  const selectedLabel = value === "release" ? copy.stable : copy.alpha;
  return (
    <Dropdown
      className="release-channel"
      triggerClassName="release-channel-trigger"
      menuClassName="release-channel-menu"
      flat
      align="center"
      role="listbox"
      label={copy.releaseChannel}
      triggerLabel={`${copy.releaseChannel}: ${selectedLabel}`}
      value={value}
      options={[
        { value: "release", label: copy.stable },
        { value: "alpha", label: copy.alpha },
      ]}
      onChange={onChange}
    >
      {selectedLabel}
      <ChevronDown size={17} aria-hidden="true" />
    </Dropdown>
  );
}

function DownloadRouteDropdown({
  copy,
  value,
  onChange,
}: {
  copy: Copy;
  value: DownloadRoute;
  onChange: (value: DownloadRoute) => void;
}) {
  const label =
    value === "auto"
      ? copy.routeAuto
      : value === "direct"
        ? copy.routeDirect
        : (GITHUB_MIRRORS.find((mirror) => mirror.id === value)?.label ?? copy.routeAuto);
  return (
    <Dropdown
      className="download-route"
      triggerClassName="download-route-trigger"
      menuClassName="download-route-menu"
      flat
      align="center"
      role="menu"
      label={copy.downloadRoute}
      triggerLabel={`${copy.downloadRoute}: ${label}`}
      value={value}
      options={[
        { value: "auto", label: copy.routeAuto },
        { value: "direct", label: copy.routeDirect },
        ...GITHUB_MIRRORS.map((mirror) => ({
          value: mirror.id,
          label: mirror.label,
        })),
      ]}
      onChange={onChange}
    >
      {copy.downloadRoute}
      <ChevronDown size={15} aria-hidden="true" />
    </Dropdown>
  );
}

function detectPlatform(): DownloadPlatform {
  const agent = navigator.userAgent.toLowerCase();
  if (agent.includes("macintosh") || agent.includes("mac os")) return "macos";
  return "windows";
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function readReleaseChannel(value: unknown): Release {
  if (!value || typeof value !== "object") throw new Error("Invalid release channel data");
  const entry = value as { version?: unknown; url?: unknown };
  const urls =
    entry.url && typeof entry.url === "object" ? (entry.url as Record<string, unknown>) : {};
  const windows = urls.windows;
  if (typeof entry.version !== "string" || !entry.version) {
    throw new Error("Invalid release version");
  }
  if (typeof windows !== "string" || !isHttpsUrl(windows)) {
    throw new Error("Invalid Windows release URL");
  }
  return { version: entry.version, url: { windows } };
}

function readManifest(data: unknown): Releases {
  if (!data || typeof data !== "object") throw new Error("Invalid release manifest");
  const manifest = data as Record<string, unknown>;
  return {
    release: readReleaseChannel(manifest.release),
    alpha: readReleaseChannel(manifest.alpha),
  };
}

function versionParts(version: string): number[] {
  return version.match(/\d+/g)?.map(Number) ?? [];
}

function compareVersions(left: string, right: string): number {
  const leftParts = versionParts(left);
  const rightParts = versionParts(right);
  const length = Math.max(leftParts.length, rightParts.length);
  for (let index = 0; index < length; index += 1) {
    const difference = (leftParts[index] ?? 0) - (rightParts[index] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
}

function supportsWindowsInstaller(version: string, channel: ReleaseChannel): boolean {
  if (channel === "alpha") return true;
  return compareVersions(version, WINDOWS_INSTALLER_MIN_VERSION) > 0;
}

function releaseAssetUrl(version: string, assetName: string): string {
  return `${REPOSITORY}/releases/download/${encodeURIComponent(version)}/${assetName}`;
}

function buildWindowsInstallerUrl(version: string): string {
  return releaseAssetUrl(version, `ClassWidgets-${version}-Win-Installer.exe`);
}

function macAssetUrl(version: string, architecture: MacArchitecture): string {
  const name =
    architecture === "arm64" ? "ClassWidgets-2-macOS-ARM64.dmg" : "ClassWidgets-2-macOS-X64.dmg";
  return releaseAssetUrl(version, name);
}

export function DownloadContent({ copy, locale }: { copy: Copy; locale: Locale }) {
  const [request, setRequest] = useState(0);
  const [result, setResult] = useState<{
    data: Releases | null;
    error: boolean;
  }>({ data: null, error: false });
  const [channel, setChannel] = useState<"release" | "alpha">("release");
  const [platform, setPlatform] = useState<DownloadPlatform | null>(null);
  const [macArchitecture, setMacArchitecture] = useState<MacArchitecture>("arm64");
  const route = useSyncExternalStore(
    subscribeDownloadRoute,
    readDownloadRoute,
    () => "auto" as const,
  );
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const detectedPlatform = detectPlatform();
      setPlatform(detectedPlatform);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    fetch(RELEASE_MANIFEST, {
      signal: controller.signal,
      cache: "no-cache",
    })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data: unknown) => {
        setResult({ data: readManifest(data), error: false });
      })
      .catch((error: Error) => {
        if (error.name !== "AbortError") setResult({ data: null, error: true });
      });
    return () => controller.abort();
  }, [request]);
  const manifestRelease = result.data?.[channel];
  const releaseVersion = manifestRelease?.version;
  const release: Release | undefined =
    releaseVersion && manifestRelease
      ? {
          version: releaseVersion,
          url: {
            windows: supportsWindowsInstaller(releaseVersion, channel)
              ? buildWindowsInstallerUrl(releaseVersion)
              : manifestRelease.url.windows,
            windowsInstaller: supportsWindowsInstaller(releaseVersion, channel)
              ? buildWindowsInstallerUrl(releaseVersion)
              : undefined,
            windowsPortable: manifestRelease.url.windows,
            macosArm64: macAssetUrl(releaseVersion, "arm64"),
            macosX64: macAssetUrl(releaseVersion, "x64"),
          },
        }
      : undefined;
  const downloadUrl = (url: string | undefined) => resolveDownloadUrl(url, route);
  const otherMacArchitecture = macArchitecture === "arm64" ? "x64" : "arm64";
  const windowsInstallerUrl = downloadUrl(release?.url.windowsInstaller);
  const platformUrls: Record<DownloadPlatform, string | undefined> = {
    windows: downloadUrl(release?.url.windows),
    macos: downloadUrl(
      release?.url[macArchitecture === "arm64" ? "macosArm64" : "macosX64"] ?? release?.url.macos,
    ),
  };
  const windowsPortableUrl = downloadUrl(release?.url.windowsPortable);
  const otherMacUrl = downloadUrl(
    release?.url[otherMacArchitecture === "arm64" ? "macosArm64" : "macosX64"],
  );
  const platformUrl = platform ? platformUrls[platform] : undefined;
  const downloadLabel =
    platform === "macos"
      ? macArchitecture === "arm64"
        ? copy.downloadMacAppleSilicon
        : copy.downloadMacIntel
      : copy.downloadWindows;
  const otherMacLabel =
    otherMacArchitecture === "arm64" ? copy.downloadMacAppleSilicon : copy.downloadMacIntel;
  return (
    <div className="download-content">
      {platform === "windows" && windowsInstallerUrl ? (
        <WindowsInstallGuide copy={copy} />
      ) : platform === "windows" ? (
        <p className="install-hint windows-portable-hint">{copy.installWindows}</p>
      ) : null}
      {platform === "macos" && <p className="install-hint macos-install-hint">{copy.installMac}</p>}
      {channel === "alpha" && <p className="preview-notice">{copy.previewNotice}</p>}
      {(!release || result.error) && (
        <div className="download-action">
          <ReleaseChannelDropdown copy={copy} value={channel} onChange={setChannel} />
        </div>
      )}
      {result.error ? (
        <div role="alert" className="release-message">
          <p>{copy.downloadError}</p>
          <Button
            flat
            onClick={() => {
              setResult({ data: null, error: false });
              setRequest(request + 1);
            }}
          >
            {copy.retry}
          </Button>
        </div>
      ) : !release ? (
        <div className="release-message">
          <LoadingIndicator label={copy.loading} />
        </div>
      ) : (
        <div className="release-info">
          <div className="download-action">
            <ReleaseChannelDropdown copy={copy} value={channel} onChange={setChannel} />
            {platformUrl ? (
              <Button
                href={platformUrl}
                primary
                icon={
                  <Art
                    name={`install-guide/${platform}.svg`}
                    className="platform-icon"
                    width={20}
                    height={20}
                  />
                }
              >
                {downloadLabel}
              </Button>
            ) : platform === null ? (
              <LoadingIndicator label={copy.loading} />
            ) : (
              <span className="download-unavailable">{copy.noPackage}</span>
            )}
          </div>
          <span className="release-version">{release.version || copy.unavailable}</span>
          {platformUrl && platform === "macos" && (
            <div className="install-details">
              {platform === "macos" && otherMacUrl && (
                <a className="alternate-download" href={otherMacUrl}>
                  {otherMacLabel}
                </a>
              )}
            </div>
          )}
          {platformUrl &&
            platform === "windows" &&
            windowsPortableUrl &&
            windowsPortableUrl !== platformUrl && (
              <div className="install-details">
                <a className="alternate-download" href={windowsPortableUrl}>
                  {copy.windowsPortable}
                </a>
              </div>
            )}
        </div>
      )}
      <div className="other-downloads">
        <div className="other-download-actions">
          <Dropdown
            className="other-download-selector"
            triggerClassName="other-download-trigger"
            menuClassName="other-download-menu"
            flat
            align="center"
            role="menu"
            label={copy.chooseDownloadPlatform}
            triggerLabel={copy.otherDownloads}
            value={platform === "macos" ? "macos" : "windows"}
            options={[
              { value: "windows", label: "Windows" },
              { value: "macos", label: "macOS" },
            ]}
            onChange={(value) => {
              if (value === "windows" || value === "macos") {
                setPlatform(value);
                if (value === "macos") setMacArchitecture("arm64");
              }
            }}
            menuFooter={
              <a
                href={`${REPOSITORY}/releases`}
                target="_blank"
                rel="noreferrer"
                role="menuitem"
                data-external-title={copy.source}
              >
                <span>{copy.allReleases}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            }
          >
            {copy.otherDownloads}
            <ChevronDown size={15} aria-hidden="true" />
          </Dropdown>
          <DownloadRouteDropdown copy={copy} value={route} onChange={setDownloadRoute} />
        </div>
      </div>
      <div className="download-footer">
        <a
          href={`${REPOSITORY}/releases`}
          target="_blank"
          rel="noreferrer"
          data-external-title={copy.source}
        >
          {copy.releaseNotes}
        </a>
        <a href={localePath(locale, DOCS)}>{copy.installGuide}</a>
      </div>
    </div>
  );
}

export function CommunityContent({ copy }: { copy: Copy }) {
  const items = [
    { label: copy.qq, href: "https://qm.qq.com/q/LrSAgiQvu" },
    { label: copy.discord, href: "https://discord.gg/xhZqhGuBxu" },
    {
      label: copy.discussions,
      href: "https://github.com/orgs/Class-Widgets/discussions",
    },
  ];
  return (
    <div className="community-content">
      <div className="window-intro">
        <h3>{copy.communityHeading}</h3>
        <p>{copy.communityDescription}</p>
      </div>
      <div className="community-links">
        {items.map((item) => (
          <div key={item.href}>
            <span>{item.label}</span>
            <Button
              flat
              href={item.href}
              target="_blank"
              rel="noreferrer"
              data-external-title={item.label}
              icon={<ArrowUpRight size={18} />}
            >
              {copy.open}
            </Button>
          </div>
        ))}
      </div>
      <Button
        flat
        href="https://www.yuque.com/rinlit/standards/"
        target="_blank"
        rel="noreferrer"
        data-external-title={copy.communityRules}
      >
        {copy.communityRules}
      </Button>
    </div>
  );
}
