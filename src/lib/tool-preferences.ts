const FAVORITES_KEY = "easytools:favorites:v1";
const RECENTS_KEY = "easytools:recent-tools:v1";
const MAX_RECENTS = 8;

const isBrowser = () => typeof window !== "undefined" && typeof localStorage !== "undefined";

function readList(key: string): string[] {
  if (!isBrowser()) return [];
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function writeList(key: string, value: string[]) {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("easytools:preferences-changed"));
  } catch {
    /* localStorage may be full or disabled */
  }
}

export const getFavoriteTools = () => readList(FAVORITES_KEY);

export const isFavoriteTool = (slug: string) => getFavoriteTools().includes(slug);

export function toggleFavoriteTool(slug: string) {
  const favorites = getFavoriteTools();
  const next = favorites.includes(slug)
    ? favorites.filter((item) => item !== slug)
    : [slug, ...favorites];
  writeList(FAVORITES_KEY, next);
  return next.includes(slug);
}

export const getRecentTools = () => readList(RECENTS_KEY);

export function recordRecentTool(slug: string) {
  if (!slug) return;
  writeList(RECENTS_KEY, [slug, ...getRecentTools().filter((item) => item !== slug)].slice(0, MAX_RECENTS));
}
