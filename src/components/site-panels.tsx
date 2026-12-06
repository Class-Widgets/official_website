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
interface Release {
  version: string;
  url: Record<string, string | undefined>;
}
interface Releases {
  release: Release;
  alpha: Release;
}
interface GitHubRelease {
  tag_name: string;
  prerelease: boolean;
  draft: boolean;
  assets: { name: string; browser_download_url: string }[];
}

type DownloadPlatform = "windows" | "macos" | "linux";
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
        : GITHUB_MIRRORS.find((mirror) => mirror.id === value)?.label ??
          copy.routeAuto;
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
  if (agent.includes("linux") && !agent.includes("android")) return "linux";
  return "windows";
}

function readReleases(data: unknown): Releases {
  if (!Array.isArray(data)) throw new Error("Invalid GitHub releases data");
  const entries = data as GitHubRelease[];
  const stableRelease = entries.find((entry) => !entry.draft && !entry.prerelease);
  const previewRelease = entries.find((entry) => !entry.draft && entry.prerelease);
  if (!stableRelease || !previewRelease) throw new Error("Release channels are unavailable");

  const toRelease = (entry: GitHubRelease): Release => {
    const assets = Object.fromEntries(
      entry.assets.map((asset) => [asset.name.toLowerCase(), asset.browser_download_url]),
    );
    const windowsInstaller = Object.entries(assets).find(([name]) =>
      /^classwidgets.*-win-installer\.exe$/i.test(name),
    )?.[1];
    const windowsPortable = assets["classwidgets-2-windows.zip"];
    const url = {
      windows: windowsInstaller ?? windowsPortable,
      windowsInstaller,
      windowsPortable,
      macosArm64: assets["classwidgets-2-macos-arm64.dmg"],
      macosX64: assets["classwidgets-2-macos-x64.dmg"],
      linux: Object.entries(assets).find(([name]) => /linux.*\.(zip|appimage)$/i.test(name))?.[1],
    };
    if (!entry.tag_name || !url.windows) throw new Error("Windows release package is unavailable");
    if (Object.values(url).some((assetUrl) => assetUrl && !/^https:\/\//.test(assetUrl))) {
      throw new Error("Invalid release asset URL");
    }
    return { version: entry.tag_name, url };
  };

  return { release: toRelease(stableRelease), alpha: toRelease(previewRelease) };
}

export function DownloadContent({
  copy,
  locale,
}: {
  copy: Copy;
  locale: Locale;
}) {
  const [request, setRequest] = useState(0);
  const [result, setResult] = useState<{
    data: Releases | null;
    error: boolean;
  }>({ data: null, error: false });
  const [channel, setChannel] = useState<"release" | "alpha">("release");
  const [platform, setPlatform] = useState<DownloadPlatform | null>(null);
  const [macArchitecture, setMacArchitecture] =
    useState<MacArchitecture>("arm64");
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
    fetch(
      "https://api.github.com/repos/RinLit-233-shiroko/Class-Widgets-2/releases?per_page=30",
      {
        signal: controller.signal,
        cache: "no-cache",
        headers: { Accept: "application/vnd.github+json" },
      },
    )
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data: unknown) => {
        setResult({ data: readReleases(data), error: false });
      })
      .catch((error: Error) => {
        if (error.name !== "AbortError") setResult({ data: null, error: true });
      });
    return () => controller.abort();
  }, [request]);
  const release = result.data?.[channel];
  const downloadUrl = (url: string | undefined) =>
    resolveDownloadUrl(url, route);
  const otherMacArchitecture = macArchitecture === "arm64" ? "x64" : "arm64";
  const windowsInstallerUrl = downloadUrl(release?.url.windowsInstaller);
  const platformUrls: Record<DownloadPlatform, string | undefined> = {
    windows: downloadUrl(release?.url.windows),
    macos: downloadUrl(
      release?.url[macArchitecture === "arm64" ? "macosArm64" : "macosX64"] ??
        release?.url.macos,
    ),
    linux: downloadUrl(release?.url.linux),
  };
  const windowsPortableUrl = downloadUrl(release?.url.windowsPortable);
  const otherMacUrl = downloadUrl(
    release?.url[
      otherMacArchitecture === "arm64" ? "macosArm64" : "macosX64"
    ],
  );
  const platformUrl = platform ? platformUrls[platform] : undefined;
  const downloadLabel =
    platform === "macos"
      ? macArchitecture === "arm64"
        ? copy.downloadMacAppleSilicon
        : copy.downloadMacIntel
      : platform === "windows"
        ? copy.downloadWindows
        : platform === "linux"
          ? copy.downloadLinux
          : copy.loading;
  const otherMacLabel =
    otherMacArchitecture === "arm64"
      ? copy.downloadMacAppleSilicon
      : copy.downloadMacIntel;
  return (
    <div className="download-content">
      {platform === "windows" && windowsInstallerUrl ? (
        <WindowsInstallGuide copy={copy} />
      ) : platform === "windows" ? (
        <p className="install-hint windows-portable-hint">{copy.installWindows}</p>
      ) : null}
      {platform === "macos" && (
        <p className="install-hint macos-install-hint">{copy.installMac}</p>
      )}
      {channel === "alpha" && (
        <p className="preview-notice">{copy.previewNotice}</p>
      )}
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
                icon={<Art name={`install-guide/${platform}.svg`} className="platform-icon" width={20} height={20} />}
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
          {platformUrl && platform === "windows" && windowsPortableUrl &&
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
          <DownloadRouteDropdown
            copy={copy}
            value={route}
            onChange={setDownloadRoute}
          />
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
