import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ToolCard } from "./ToolCard";
import { categories, type CategorySlug, type Tool } from "@/lib/tools-data";
import { cn } from "@/lib/utils";

type TypeFilter = "all" | "upload" | "instant" | "popular";

const typeFilters: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "كل الأنواع" },
  { value: "popular", label: "الأكثر استخداماً" },
  { value: "upload", label: "تحتاج رفع ملف" },
  { value: "instant", label: "تعمل فوراً" },
];

const STORAGE_KEY = "easytools:tool-filters";

interface StoredFilters {
  q?: string;
  cat?: CategorySlug | "all";
  type?: TypeFilter;
}

function readStored(key: string): StoredFilters {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(key) || "{}") as StoredFilters;
  } catch {
    return {};
  }
}

export function ToolGrid({
  items,
  withSearch = true,
  withFilters = true,
  withCategoryFilter = true,
  storageKey = STORAGE_KEY,
}: {
  items: Tool[];
  withSearch?: boolean;
  withFilters?: boolean;
  withCategoryFilter?: boolean;
  storageKey?: string;
}) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CategorySlug | "all">("all");
  const [type, setType] = useState<TypeFilter>("all");
  const [ready, setReady] = useState(false);

  // استرجاع الاختيار المحفوظ بعد الترطيب (hydration)
  useEffect(() => {
    const saved = readStored(storageKey);
    if (saved.q) setQ(saved.q);
    if (saved.cat) setCat(saved.cat);
    if (saved.type) setType(saved.type);
    setReady(true);
  }, [storageKey]);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ q, cat, type }));
    } catch {
      /* التخزين غير متاح */
    }
  }, [ready, storageKey, q, cat, type]);

  const availableCategories = useMemo(
    () => categories.filter((c) => items.some((t) => t.category === c.slug)),
    [items],
  );

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return items.filter((t) => {
      if (withFilters && withCategoryFilter && cat !== "all" && t.category !== cat) return false;
      if (withFilters && type === "upload" && !t.needsUpload) return false;
      if (withFilters && type === "instant" && t.needsUpload) return false;
      if (withFilters && type === "popular" && !t.popular) return false;
      if (!term) return true;
      return (t.title + " " + t.description + " " + t.slug).toLowerCase().includes(term);
    });
  }, [items, q, cat, type, withFilters, withCategoryFilter]);

  const hasActive = q.trim() !== "" || (withCategoryFilter && cat !== "all") || type !== "all";

  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors duration-300",
      active
        ? "btn-hero text-primary-foreground"
        : "glass-soft text-muted-foreground hover:text-foreground",
    );

  return (
    <div>
      {withSearch && (
        <div className="glass mb-4 flex items-center gap-3 rounded-2xl px-4 py-3">
          <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
          <label className="sr-only" htmlFor="tool-search">
            ابحث عن أداة
          </label>
          <input
            id="tool-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ابحث عن أداة..."
            className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-sm"
          />
          <span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
            <SlidersHorizontal className="size-3.5" aria-hidden />
            {filtered.length} أداة
          </span>
        </div>
      )}

      {withFilters && (
        <div className="mb-8 space-y-3">
          {withCategoryFilter && (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="تصفية حسب الفئة">
            <button type="button" onClick={() => setCat("all")} className={chip(cat === "all")}>
              كل الفئات
            </button>
            {availableCategories.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => setCat(c.slug)}
                aria-pressed={cat === c.slug}
                className={chip(cat === c.slug)}
              >
                <c.icon className="size-3.5" aria-hidden />
                {c.short}
              </button>
            ))}
          </div>
          )}

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="تصفية حسب نوع الأداة">
            {typeFilters.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setType(f.value)}
                aria-pressed={type === f.value}
                className={chip(type === f.value)}
              >
                {f.label}
              </button>
            ))}
            {hasActive && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setCat("all");
                  setType("all");
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden />
                مسح الفلاتر
              </button>
            )}
          </div>

          <p className="text-xs text-muted-foreground" aria-live="polite">
            {filtered.length} أداة مطابقة
          </p>
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="glass rounded-2xl px-6 py-12 text-center text-sm text-muted-foreground">
          لا توجد أدوات مطابقة لبحثك.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((t) => (
            <ToolCard key={t.slug} tool={t} />
          ))}
        </div>
      )}
    </div>
  );
}
