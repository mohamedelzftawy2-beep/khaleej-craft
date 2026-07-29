import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import type { Tool } from "@/lib/tools-data";
import { cn } from "@/lib/utils";

export function ToolCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon;
  return (
    <Link
      to="/tool/$slug"
      params={{ slug: tool.slug }}
      className="surface-card group flex flex-col rounded-2xl p-5"
    >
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
      <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-muted-foreground">
        {tool.description}
      </p>
      <span className="mt-4 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-[var(--surface-2)]/50 px-3 py-2 text-xs font-semibold transition-colors duration-300 group-hover:border-primary/60 group-hover:text-foreground">
        استخدم الأداة
        <ChevronLeft
          className="size-3.5 transition-transform duration-300 group-hover:-translate-x-1"
          aria-hidden
        />
      </span>
    </Link>
  );
}
