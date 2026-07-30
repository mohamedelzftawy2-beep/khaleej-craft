import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { ToolCard } from "./ToolCard";
import type { Tool } from "@/lib/tools-data";

export function ToolGrid({ items, withSearch = true }: { items: Tool[]; withSearch?: boolean }) {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return items;
    return items.filter((t) =>
      (t.title + " " + t.description + " " + t.slug).toLowerCase().includes(term),
    );
  }, [items, q]);

  return (
    <div>
      {withSearch && (
        <div className="glass mb-8 flex items-center gap-3 rounded-2xl px-4 py-3">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <label className="sr-only" htmlFor="tool-search">
            ابحث عن أداة
          </label>
          <input
            id="tool-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ابحث عن أداة..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
            <SlidersHorizontal className="size-3.5" />
            {filtered.length} أداة
          </span>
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
