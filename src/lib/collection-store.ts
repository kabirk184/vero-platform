const SAVED_KEY = "vero_saved_products";
const VIEWED_KEY = "vero_recently_viewed";

function readIds(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function writeIds(key: string, ids: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // ignore quota / private mode
  }
}

export function getSavedProductIds(): string[] {
  return readIds(SAVED_KEY);
}

export function isProductSaved(id: string): boolean {
  return getSavedProductIds().includes(id);
}

export function toggleSavedProduct(id: string): boolean {
  const current = getSavedProductIds();
  const exists = current.includes(id);
  const next = exists ? current.filter((item) => item !== id) : [id, ...current];
  writeIds(SAVED_KEY, next);
  return !exists;
}

export function recordProductView(id: string) {
  const current = readIds(VIEWED_KEY).filter((item) => item !== id);
  writeIds(VIEWED_KEY, [id, ...current].slice(0, 12));
}

export function getRecentlyViewedIds(): string[] {
  return readIds(VIEWED_KEY);
}
