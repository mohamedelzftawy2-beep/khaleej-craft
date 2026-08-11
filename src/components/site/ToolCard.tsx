import { Link } from "@tanstack/react-router";
import { ChevronLeft, Star } from "lucide-react";
import { useEffect, useState } from "react";
import type { Tool } from "@/lib/tools-data";
import { isFavoriteTool, toggleFavoriteTool } from "@/lib/tool-preferences";
import { cn } from "@/lib/utils";

export function ToolCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon;
  const [favorite, setFavorite] = useState(false);

  useEffect(() => {
    setFavorite(isFavoriteTool(tool.slug));
    const sync = () => setFavorite(isFavoriteTool(tool.slug));
    window.addEventListener("easytools:preferences-changed", sync);
    return () => window.removeEventListener("easytools:preferences-changed", sync);
  }, [tool.slug]);

  return (
    <article className="surface-card group relative flex flex-col rounded-2xl p-5">
      <button
        type="button"
        aria-label={favorite ? `إزالة ${tool.title} من المفضلة` : `إضافة ${tool.title} إلى المفضلة`}
        aria-pressed={favorite}
        onClick={() => setFavorite(toggleFavoriteTool(tool.slug))}
        className={cn(
          "absolute top-4 left-4 grid size-10 place-items-center rounded-xl border border-border bg-[var(--surface-2)]/70 transition-colors hover:text-warning",
          favorite && "border-warning/60 text-warning",
        )}
      >
        <Star className={cn("size-4", favorite && "fill-current")} aria-hidden />
      </button>
      <Link to="/tool/$slug" params={{ slug: tool.slug }} className="flex flex-1 flex-col">
        <span
          className={cn(
            "grid size-12 shrink-0 place-items-center rounded-2xl bg-[var(--surface-2)]/80 transition-transform duration-300 group-hover:scale-110",
            tool.tone,
          )}
          aria-hidden
        >
          <Icon className="size-6" />
        </span>
        <h3 className="mt-4 text-base font-bold">{tool.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-muted-foreground">{tool.description}</p>
        <span className="mt-4 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-[var(--surface-2)]/50 px-3 py-2 text-xs font-semibold transition-colors duration-300 group-hover:border-primary/60 group-hover:text-foreground">
          استخدم الأداة
          <ChevronLeft className="size-3.5 transition-transform duration-300 group-hover:-translate-x-1" aria-hidden />
        </span>
      </Link>
    </article>
  );
}
