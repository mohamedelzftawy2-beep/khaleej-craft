// إحصاءات محلية بسيطة: عدد استخدام كل أداة وأهم الأخطاء العامة.
// كل البيانات تُخزَّن في متصفح المستخدم فقط (localStorage) ولا تُرسل لأي خادم.

const USAGE_KEY = "easytools:usage:v1";
const ERRORS_KEY = "easytools:errors:v1";
const MAX_ERRORS = 30;

export type UsageEntry = { slug: string; count: number; lastUsed: number };
export type ErrorEntry = { message: string; count: number; lastSeen: number; source?: string };

const isBrowser = () => typeof window !== "undefined" && typeof localStorage !== "undefined";

function read<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("easytools:stats-changed"));
  } catch {
    /* تجاهل امتلاء التخزين */
  }
}

export function getUsage(): UsageEntry[] {
  return read<UsageEntry[]>(USAGE_KEY, []).sort((a, b) => b.count - a.count);
}

export function getErrors(): ErrorEntry[] {
  return read<ErrorEntry[]>(ERRORS_KEY, []).sort((a, b) => b.count - a.count);
}

export function recordToolUsage(slug: string) {
  if (!isBrowser() || !slug) return;
  const list = read<UsageEntry[]>(USAGE_KEY, []);
  const found = list.find((e) => e.slug === slug);
  if (found) {
    found.count += 1;
    found.lastUsed = Date.now();
  } else {
    list.push({ slug, count: 1, lastUsed: Date.now() });
  }
  write(USAGE_KEY, list);
}

export function recordAppError(message: string, source?: string) {
  if (!isBrowser()) return;
  const clean = (message || "خطأ غير معروف").toString().slice(0, 200);
  const list = read<ErrorEntry[]>(ERRORS_KEY, []);
  const found = list.find((e) => e.message === clean);
  if (found) {
    found.count += 1;
    found.lastSeen = Date.now();
    if (source) found.source = source;
  } else {
    list.push({ message: clean, count: 1, lastSeen: Date.now(), source });
  }
  write(ERRORS_KEY, list.sort((a, b) => b.count - a.count).slice(0, MAX_ERRORS));
}

export function clearStats() {
  if (!isBrowser()) return;
  localStorage.removeItem(USAGE_KEY);
  localStorage.removeItem(ERRORS_KEY);
  window.dispatchEvent(new CustomEvent("easytools:stats-changed"));
}

let listening = false;
export function startErrorTracking() {
  if (!isBrowser() || listening) return;
  listening = true;
  window.addEventListener("error", (event) => {
    recordAppError(event.message, event.filename ? event.filename.split("/").pop() : undefined);
  });
  window.addEventListener("unhandledrejection", (event) => {
    const reason = event.reason;
    recordAppError(
      reason instanceof Error ? reason.message : String(reason),
      "وعد غير معالَج",
    );
  });
}
