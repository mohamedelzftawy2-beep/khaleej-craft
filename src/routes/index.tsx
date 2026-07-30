import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ChevronLeft,
  Flame,
  Gift,
  Grid2x2,
  HeartHandshake,
  LayoutGrid,
  MonitorSmartphone,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UserRoundX,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SectionHeading } from "@/components/site/SectionHeading";
import { ToolCard } from "@/components/site/ToolCard";
import { categories, popularTools, tools } from "@/lib/tools-data";
import heroImage from "@/assets/hero-tools.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EasyTools — أفضل منصة عربية للأدوات المجانية" },
      {
        name: "description",
        content:
          "منصة عربية مجانية تجمع أدوات PDF والصور والنصوص والمطورين والأمان في مكان واحد، بسرعة وأمان وبدون تسجيل.",
      },
      { property: "og:title", content: "EasyTools — أفضل منصة عربية للأدوات المجانية" },
      {
        property: "og:description",
        content: "كل الأدوات التي تحتاجها في مكان واحد: PDF، صور، نصوص، مطورين، أمان.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

const features = [
  { icon: Gift, title: "مجاني بالكامل", text: "جميع الأدوات مجانية 100% وبدون قيود.", tone: "text-success" },
  { icon: Zap, title: "سريع جداً", text: "أداء عالٍ ومعالجة فورية داخل المتصفح.", tone: "text-warning" },
  { icon: ShieldCheck, title: "يحافظ على الخصوصية", text: "ملفاتك لا تُرفع إلى خوادمنا.", tone: "text-info" },
  { icon: UserRoundX, title: "لا يحتاج تسجيل", text: "استخدم الأدوات مباشرة بلا حساب.", tone: "text-accent" },
  { icon: MonitorSmartphone, title: "يعمل على كل الأجهزة", text: "متوافق مع الجوال والحاسوب.", tone: "text-primary-glow" },
  { icon: HeartHandshake, title: "واجهة عربية سهلة", text: "تصميم بسيط ومريح باللغة العربية.", tone: "text-pink" },
];

const stats = [
  { value: "100+", label: "أداة مجانية", tone: "text-warning" },
  { value: "500K+", label: "مستخدم", tone: "text-accent" },
  { value: "5M+", label: "عملية معالجة", tone: "text-primary-glow" },
  { value: "99.9%", label: "جاهزية المنصة", tone: "text-success" },
];

const testimonials = [
  { name: "أحمد خالد", text: "تصميم جميل وأدوات مفيدة، أنصح الجميع بتجربته فوراً." },
  { name: "محمد علي", text: "أصبح موقعي المفضل لإنجاز الأعمال اليومية بسرعة وبدون تعقيد." },
  { name: "سارة عبد الله", text: "موقع رائع ويوفر الكثير من الوقت، أدواته قوية وسهلة الاستخدام." },
];

const faqs = [
  { q: "هل الأدوات مجانية فعلاً؟", a: "نعم، جميع أدوات EasyTools مجانية بالكامل ولا تحتاج إلى اشتراك أو بطاقة دفع." },
  { q: "هل تُرفع ملفاتي إلى الخادم؟", a: "معظم الأدوات تعمل محلياً داخل متصفحك، ولا نحتفظ بأي ملف بعد انتهاء العملية." },
  { q: "هل أحتاج إلى إنشاء حساب؟", a: "لا، يمكنك استخدام كل الأدوات مباشرة بدون تسجيل أو تقديم بيانات شخصية." },
  { q: "هل يعمل الموقع على الجوال؟", a: "بالتأكيد، الواجهة متجاوبة بالكامل وتعمل بسلاسة على الجوال والتابلت والحاسوب." },
];

function HomePage() {
  const [query, setQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const term = query.trim().toLowerCase();
  const suggestions = term
    ? tools
        .filter((t) => (t.title + " " + t.description + " " + t.slug).toLowerCase().includes(term))
        .slice(0, 5)
    : [];

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pt-16">
        <div className="fade-up order-2 lg:order-1">
          <span className="glass-soft inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-muted-foreground">
            <Sparkles className="size-3.5 text-primary-glow" />
            أكثر من 100 أداة عربية مجانية
          </span>
          <h1 className="mt-5 text-4xl leading-[1.25] font-extrabold sm:text-5xl lg:text-6xl">
            أفضل منصة عربية
            <br />
            <span className="gradient-text">للأدوات المجانية</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-9 text-muted-foreground">
            كل الأدوات التي تحتاجها في مكان واحد؛ بسرعة، أمان، وبدون تسجيل.
          </p>

          <div className="relative mt-8 max-w-xl">
            <div className="glass flex items-center gap-3 rounded-2xl px-4 py-3.5">
              <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              <label className="sr-only" htmlFor="hero-search">
                ابحث عن أداة
              </label>
              <input
                id="hero-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث عن أداة... مثال: دمج PDF"
                className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-sm"
              />
            </div>
            {suggestions.length > 0 && (
              <ul className="glass absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl">
                {suggestions.map((t) => (
                  <li key={t.slug}>
                    <Link
                      to="/tool/$slug"
                      params={{ slug: t.slug }}
                      className="flex items-center justify-between px-4 py-3 text-sm transition-colors hover:bg-secondary"
                    >
                      {t.title}
                      <ChevronLeft className="size-4 opacity-60" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/tools" className="btn-hero rounded-2xl px-7 py-3.5 text-sm font-bold">
              ابدأ الآن
            </Link>
            <Link
              to="/tools"
              className="glass-soft inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-bold transition-transform duration-300 hover:-translate-y-0.5"
            >
              تصفح الأدوات
              <ArrowLeft className="size-4" />
            </Link>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <img
            src={heroImage}
            width={1024}
            height={912}
            alt="واجهة منصة EasyTools للأدوات العربية المجانية"
            className="animate-float mx-auto w-full max-w-xl drop-shadow-[0_40px_80px_rgba(0,0,0,0.55)]"
          />
        </div>
      </section>

      {/* Popular tools */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading
          icon={<Flame className="size-6 text-destructive" />}
          title="الأدوات الأكثر استخداماً"
          subtitle="الأدوات التي يعتمد عليها آلاف المستخدمين يومياً."
          action={
            <Link
              to="/tools"
              className="glass-soft inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold transition-transform duration-300 hover:-translate-y-0.5"
            >
              عرض جميع الأدوات
              <ChevronLeft className="size-4" />
            </Link>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {popularTools.slice(0, 10).map((t) => (
            <ToolCard key={t.slug} tool={t} />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading
          icon={<Grid2x2 className="size-6 text-primary-glow" />}
          title="التصنيفات"
          subtitle="اختر التصنيف المناسب وابدأ العمل مباشرة."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {categories.map((c) => (
            <Link key={c.slug} to={c.path} className="surface-card group rounded-2xl p-5 text-center">
              <span
                className={`mx-auto grid size-12 place-items-center rounded-2xl bg-[var(--surface-2)]/80 transition-transform duration-300 group-hover:scale-110 ${c.tone}`}
              >
                <c.icon className="size-6" />
              </span>
              <h3 className="mt-4 text-sm font-bold">{c.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{c.short}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading
          icon={<LayoutGrid className="size-6 text-accent" />}
          title="لماذا EasyTools؟"
          subtitle="تجربة استخدام مصممة بعناية للمستخدم العربي."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {features.map((f) => (
            <article key={f.title} className="surface-card rounded-2xl p-5 text-center">
              <span className={`mx-auto grid size-11 place-items-center rounded-2xl bg-[var(--surface-2)]/80 ${f.tone}`}>
                <f.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-sm font-bold">{f.title}</h3>
              <p className="mt-1.5 text-xs leading-6 text-muted-foreground">{f.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="glass grid gap-6 rounded-3xl p-8 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className={`text-4xl font-extrabold ${s.tone}`}>{s.value}</p>
              <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading icon={<Quote className="size-6 text-primary-glow" />} title="آراء المستخدمين" />
        <div className="grid gap-4 lg:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.name} className="surface-card rounded-2xl p-6">
              <div className="flex items-center gap-3">
                <span className="btn-hero grid size-11 place-items-center rounded-full text-sm font-bold">
                  {t.name.charAt(0)}
                </span>
                <div>
                  <figcaption className="text-sm font-bold">{t.name}</figcaption>
                  <div className="mt-1 flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="size-3.5 fill-current text-warning" />
                    ))}
                  </div>
                </div>
              </div>
              <blockquote className="mt-4 text-sm leading-8 text-muted-foreground">“{t.text}”</blockquote>
            </figure>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading title="الأسئلة الشائعة" subtitle="إجابات سريعة عن أكثر ما يسأل عنه المستخدمون." />
        <div className="space-y-3">
          {faqs.map((f, i) => (
            <div key={f.q} className="glass overflow-hidden rounded-2xl">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                aria-expanded={openFaq === i}
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-start text-sm font-bold"
              >
                {f.q}
                <ChevronLeft
                  className={`size-4 shrink-0 transition-transform duration-300 ${openFaq === i ? "-rotate-90" : ""}`}
                />
              </button>
              {openFaq === i && (
                <p className="px-6 pb-5 text-sm leading-8 text-muted-foreground">{f.a}</p>
              )}
            </div>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
