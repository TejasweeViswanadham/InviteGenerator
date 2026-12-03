const GITHUB_PAGES_BASE = "/InviteGenerator";

export function appBasePath(pathname = window.location.pathname) {
  return pathname === GITHUB_PAGES_BASE || pathname.startsWith(`${GITHUB_PAGES_BASE}/`)
    ? GITHUB_PAGES_BASE
    : "";
}

export function routerBasename() {
  return appBasePath() || undefined;
}

// CRA's static asset server keeps public files under the configured GitHub Pages
// prefix even when the preview page itself is opened at the host root.
export function appAssetPath(path) {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${GITHUB_PAGES_BASE}${cleanPath}`;
}
