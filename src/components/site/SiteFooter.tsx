import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Send, Sparkles, Twitter, Youtube } from "lucide-react";
import { categories } from "@/lib/tools-data";

const quickLinks = [
  { to: "/", label: "الرئيسية" },
  { to: "/tools", label: "جميع الأدوات" },
  { to: "/about", label: "من نحن" },
  { to: "/contact", label: "اتصل بنا" },
  { to: "/privacy", label: "سياسة الخصوصية" },
  { to: "/stats", label: "لوحة الإحصاءات" },
];

const socials = [
  { icon: Facebook, label: "فيسبوك" },
  { icon: Instagram, label: "إنستغرام" },
  { icon: Twitter, label: "تويتر" },
  { icon: Youtube, label: "يوتيوب" },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/70 bg-[var(--surface)]/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="btn-hero grid size-10 place-items-center rounded-xl">
              <Sparkles className="size-5" />
            </span>
            <span className="text-xl font-extrabold">
              Easy<span className="gradient-text">Tools</span>
            </span>
          </div>
          <p className="text-sm leading-7 text-muted-foreground">
            منصة عربية تقدّم مجموعة من الأدوات المجانية التي تساعدك على إنجاز أعمالك بسرعة وسهولة
            وأمان، مباشرة من متصفحك.
          </p>
          <div className="flex gap-2">
            {socials.map((s) => (
              <button
                key={s.label}
                type="button"
                aria-label={s.label}
                className="glass-soft grid size-10 place-items-center rounded-xl text-muted-foreground transition-all duration-300 hover:-translate-y-1 hover:text-foreground"
              >
                <s.icon className="size-4" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold">التصنيفات</h3>
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link to={c.path} className="transition-colors hover:text-foreground">
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold">روابط سريعة</h3>
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            {quickLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="transition-colors hover:text-foreground">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold">اشترك في نشرتنا</h3>
          <p className="mb-4 text-sm text-muted-foreground">
            احصل على آخر الأدوات والتحديثات أولاً بأول.
          </p>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              (e.currentTarget as HTMLFormElement).reset();
            }}
          >
            <label className="sr-only" htmlFor="newsletter">
              بريدك الإلكتروني
            </label>
            <input
              id="newsletter"
              type="email"
              required
              placeholder="بريدك الإلكتروني"
              className="w-full rounded-2xl border border-border bg-[var(--surface)]/60 px-4 py-3 text-sm outline-none transition-all duration-300 placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/40"
            />
            <button
              type="submit"
              className="btn-hero flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold"
            >
              <Send className="size-4" />
              اشترك الآن
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-border/70">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <p>© 2026 EasyTools — جميع الحقوق محفوظة.</p>
          <p>صُنع بشغف في العالم العربي</p>
        </div>
      </div>
    </footer>
  );
}
