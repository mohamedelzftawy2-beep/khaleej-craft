import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { ToolAutocomplete } from "./ToolAutocomplete";
import { ToolCard } from "./ToolCard";
import { categories, type CategorySlug, type Tool } from "@/lib/tools-data";
import { getFavoriteTools, getRecentTools } from "@/lib/tool-preferences";
import { cn } from "@/lib/utils";

type TypeFilter = "all" | "upload" | "instant" | "popular" | "favorites" | "recent";

const typeFilters: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "كل الأنواع" },
  { value: "popular", label: "الأكثر استخداماً" },
  { value: "favorites", label: "المفضلة" },
  { value: "recent", label: "المستخدمة مؤخراً" },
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
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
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
    const sync = () => {
      setFavorites(getFavoriteTools());
      setRecent(getRecentTools());
    };
    sync();
    window.addEventListener("easytools:preferences-changed", sync);
    window.addEventListener("easytools:stats-changed", sync);
    return () => {
      window.removeEventListener("easytools:preferences-changed", sync);
      window.removeEventListener("easytools:stats-changed", sync);
    };
  }, []);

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
      if (withFilters && type === "favorites" && !favorites.includes(t.slug)) return false;
      if (withFilters && type === "recent" && !recent.includes(t.slug)) return false;
      if (!term) return true;
      const category = categories.find((c) => c.slug === t.category);
      return (t.title + " " + t.description + " " + t.slug + " " + category?.title + " " + category?.short)
        .toLowerCase()
        .includes(term);
    });
  }, [items, q, cat, type, withFilters, withCategoryFilter, favorites, recent]);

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
        <ToolAutocomplete
          value={q}
          onChange={setQ}
          items={items}
          className="mb-4"
          trailing={
            <span className="hidden shrink-0 items-center gap-1.5 text-xs text-muted-foreground sm:flex">
              <SlidersHorizontal className="size-3.5" aria-hidden />
              {filtered.length} أداة
            </span>
          }
        />
      )}

      {withFilters && (
        <div className="mb-8 space-y-3">
          {withCategoryFilter && (
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="تصفية حسب الفئة"
            >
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

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="تصفية حسب نوع الأداة"
          >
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
        <div className="glass rounded-2xl px-6 py-12 text-center">
          <p className="text-base font-bold">{type === "favorites" ? "لم تضف أدوات إلى المفضلة بعد." : "لا توجد أدوات مطابقة لبحثك."}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {type === "favorites"
              ? "اضغط على النجمة داخل أي بطاقة لتظهر هنا بعد التحديث."
              : "جرّب كلمة بحث مختلفة أو امسح الفلاتر الحالية."}
          </p>
        </div>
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
