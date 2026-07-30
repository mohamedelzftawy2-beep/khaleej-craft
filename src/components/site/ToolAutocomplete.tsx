import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ChevronLeft, Search } from "lucide-react";
import type { Tool } from "@/lib/tools-data";
import { cn } from "@/lib/utils";

function match(tool: Tool, term: string) {
  return (tool.title + " " + tool.description + " " + tool.slug).toLowerCase().includes(term);
}

export function ToolAutocomplete({
  value,
  onChange,
  items,
  placeholder = "ابحث عن أداة...",
  limit = 6,
  className,
  trailing,
}: {
  value: string;
  onChange: (v: string) => void;
  items: Tool[];
  placeholder?: string;
  limit?: number;
  className?: string;
  trailing?: React.ReactNode;
}) {
  const navigate = useNavigate();
  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const term = value.trim().toLowerCase();
  const suggestions = useMemo(
    () => (term ? items.filter((t) => match(t, term)).slice(0, limit) : []),
    [items, term, limit],
  );

  useEffect(() => setActive(0), [term]);

  // إغلاق القائمة عند النقر خارجها
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const show = open && suggestions.length > 0;

  const go = (slug: string) => {
    setOpen(false);
    navigate({ to: "/tool/$slug", params: { slug } });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!show) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(suggestions[active].slug);
    }
  };

  return (
    <div ref={wrapRef} className={cn("relative", className)}>
      <div className="glass flex items-center gap-3 rounded-2xl px-4 py-3.5">
        <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        <input
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          role="combobox"
          aria-expanded={show}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={show ? `${listId}-${active}` : undefined}
          autoComplete="off"
          className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-sm"
        />
        {trailing}
      </div>

      {show && (
        <ul
          id={listId}
          role="listbox"
          aria-label="اقتراحات الأدوات"
          className="glass absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl"
        >
          {suggestions.map((t, i) => (
            <li key={t.slug} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(t.slug)}
                className={cn(
                  "flex w-full items-center justify-between gap-3 px-4 py-3 text-start text-sm transition-colors",
                  i === active && "bg-secondary",
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <t.icon className={cn("size-4 shrink-0", t.tone)} aria-hidden />
                  <span className="truncate font-semibold">{t.title}</span>
                  <span className="hidden truncate text-xs text-muted-foreground sm:inline">
                    {t.description}
                  </span>
                </span>
                <ChevronLeft className="size-4 shrink-0 opacity-60" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
