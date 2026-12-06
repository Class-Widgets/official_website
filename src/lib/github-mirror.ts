/**
 * Download mirrors for Class Widgets release assets.
 *
 * Mirrors accept the full GitHub URL as their path, e.g.
 *   https://download.rinlit.cn/https://github.com/owner/repo/releases/download/...
 *
 * The official mirror runs on our own EdgeOne domain and is the default. The
 * remaining entries are public mirrors that are still working, kept as manual
 * fallbacks. Only release downloads are rewritten; release metadata still
 * comes from the GitHub API.
 */
export const GITHUB_MIRRORS = [
  {
    id: "rinlit",
    label: "download.rinlit.cn",
    prefix: "https://download.rinlit.cn",
  },
  { id: "gh-proxy", label: "gh-proxy.com", prefix: "https://gh-proxy.com" },
  {
    id: "ghproxy-net",
    label: "ghproxy.net",
    prefix: "https://ghproxy.net",
  },
] as const;

export type GitHubMirrorId = (typeof GITHUB_MIRRORS)[number]["id"];
export type DownloadRoute = "auto" | "direct" | GitHubMirrorId;

const DEFAULT_MIRROR_ID: GitHubMirrorId = "rinlit";
const ROUTE_STORAGE_KEY = "cw-download-route";
const RELEASE_DOWNLOAD_PATH = /^\/[^/]+\/[^/]+\/releases\/download\//i;

function isDownloadRoute(value: string | null): value is DownloadRoute {
  return (
    value === "auto" ||
    value === "direct" ||
    GITHUB_MIRRORS.some((mirror) => mirror.id === value)
  );
}

let currentRoute: DownloadRoute | null = null;
const routeListeners = new Set<() => void>();

export function readDownloadRoute(): DownloadRoute {
  if (currentRoute) return currentRoute;
  let saved: string | null = null;
  try {
    saved =
      typeof window === "undefined"
        ? null
        : window.localStorage.getItem(ROUTE_STORAGE_KEY);
  } catch {
    // Storage may be unavailable in private or restricted contexts.
  }
  currentRoute = isDownloadRoute(saved) ? saved : "auto";
  return currentRoute;
}

export function subscribeDownloadRoute(listener: () => void): () => void {
  routeListeners.add(listener);
  return () => routeListeners.delete(listener);
}

export function setDownloadRoute(route: DownloadRoute): void {
  currentRoute = route;
  try {
    window.localStorage.setItem(ROUTE_STORAGE_KEY, route);
  } catch {
    // Persisting the preference is best-effort only.
  }
  routeListeners.forEach((listener) => listener());
}

export function throughMirror(mirror: string, targetUrl: string): string {
  return `${mirror.replace(/\/+$/, "")}/${targetUrl.replace(/^https?:\/\//, "")}`;
}

export function getMirrorPrefix(id: GitHubMirrorId): string {
  return GITHUB_MIRRORS.find((mirror) => mirror.id === id)?.prefix ?? "";
}

export function getMirrorLabel(prefix: string | null): string | null {
  if (!prefix) return null;
  return (
    GITHUB_MIRRORS.find((mirror) => mirror.prefix === prefix)?.label ?? null
  );
}

function isGitHubReleaseAsset(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname === "github.com" &&
      RELEASE_DOWNLOAD_PATH.test(parsed.pathname)
    );
  } catch {
    return false;
  }
}

export function resolveMirrorPrefix(route: DownloadRoute): string | null {
  if (route === "direct") return null;
  if (route === "auto") return getMirrorPrefix(DEFAULT_MIRROR_ID);
  return getMirrorPrefix(route);
}

export function resolveDownloadUrl(
  url: string | undefined,
  route: DownloadRoute,
): string | undefined {
  if (!url || !isGitHubReleaseAsset(url)) return url;
  const prefix = resolveMirrorPrefix(route);
  return prefix ? throughMirror(prefix, url) : url;
}
