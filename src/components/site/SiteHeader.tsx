import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, Search, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const links = [
  { to: "/", label: "الرئيسية" },
  { to: "/tools", label: "الأدوات" },
  { to: "/pdf-tools", label: "أدوات PDF" },
  { to: "/image-tools", label: "أدوات الصور" },
  { to: "/about", label: "من نحن" },
  { to: "/contact", label: "اتصل بنا" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled ? "glass shadow-[var(--shadow-soft)]" : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="group flex shrink-0 items-center gap-2.5">
          <span className="btn-hero grid size-10 place-items-center rounded-xl">
            <Sparkles className="size-5" />
          </span>
          <span className="text-xl font-extrabold tracking-tight">
            Easy<span className="gradient-text">Tools</span>
          </span>
        </Link>

        <nav className="mr-4 hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={cn(
                "rounded-xl px-3.5 py-2 text-sm font-semibold text-muted-foreground transition-colors duration-300 hover:bg-secondary hover:text-foreground",
                pathname === l.to && "bg-secondary text-foreground",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-2">
          <Link
            to="/tools"
            className="glass-soft hidden items-center gap-2 rounded-2xl px-4 py-2.5 text-sm text-muted-foreground transition-colors duration-300 hover:text-foreground md:flex"
          >
            <Search className="size-4" />
            <span>ابحث عن أداة...</span>
          </Link>
          <Link to="/tools" className="btn-hero rounded-2xl px-5 py-2.5 text-sm font-bold">
            ابدأ الآن
          </Link>
          <button
            type="button"
            aria-label="فتح القائمة"
            onClick={() => setOpen((v) => !v)}
            className="glass-soft grid size-10 place-items-center rounded-xl lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="glass mx-4 mb-4 grid gap-1 rounded-2xl p-3 lg:hidden">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="rounded-xl px-4 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
