import { createFileRoute, Link } from "@tanstack/react-router";
import { Gauge, HeartHandshake, Rocket, ShieldCheck, Target } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "من نحن — EasyTools" },
      {
        name: "description",
        content:
          "تعرّف على قصة EasyTools ورسالتنا في بناء منصة أدوات عربية مجانية سريعة وآمنة لكل مستخدم عربي.",
      },
      { property: "og:title", content: "من نحن — EasyTools" },
      { property: "og:description", content: "قصتنا ورسالتنا في EasyTools." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const values = [
  { icon: Target, title: "رسالتنا", text: "توفير أدوات عربية عالية الجودة مجاناً للجميع." },
  { icon: ShieldCheck, title: "الخصوصية أولاً", text: "لا نجمع بياناتك ولا نحتفظ بملفاتك." },
  { icon: Gauge, title: "أداء بلا انتظار", text: "معالجة فورية داخل المتصفح بأسرع وقت." },
  { icon: HeartHandshake, title: "مجتمع عربي", text: "نبني المنصة بناءً على ملاحظات مستخدمينا." },
];

function AboutPage() {
  return (
    <SiteLayout>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "الرئيسية", to: "/" }, { label: "من نحن" }]} />

        <section className="glass fade-up rounded-3xl p-8 sm:p-12">
          <span className="btn-hero grid size-14 place-items-center rounded-2xl">
            <Rocket className="size-7" />
          </span>
          <h1 className="mt-5 text-3xl font-extrabold sm:text-4xl">من نحن</h1>
          <p className="mt-4 text-sm leading-9 text-muted-foreground sm:text-base">
            EasyTools منصة عربية تقدّم مجموعة واسعة من الأدوات المجانية التي تساعدك على إنجاز
            أعمالك اليومية بسرعة وسهولة وأمان. بدأت الفكرة من حاجة بسيطة: أدوات عربية نظيفة، بلا
            إعلانات مزعجة، وبلا تسجيل إجباري. اليوم نخدم مئات الآلاف من المستخدمين حول العالم
            العربي.
          </p>
        </section>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {values.map((v) => (
            <article key={v.title} className="surface-card rounded-2xl p-6">
              <span className="grid size-11 place-items-center rounded-2xl bg-[var(--surface-2)]/80 text-primary-glow">
                <v.icon className="size-5" />
              </span>
              <h2 className="mt-4 text-base font-bold">{v.title}</h2>
              <p className="mt-2 text-sm leading-8 text-muted-foreground">{v.text}</p>
            </article>
          ))}
        </div>

        <div className="glass mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl p-8">
          <p className="text-sm font-bold">جاهز لتجربة الأدوات؟</p>
          <Link to="/tools" className="btn-hero rounded-2xl px-6 py-3 text-sm font-bold">
            تصفح الأدوات
          </Link>
        </div>
      </div>
    </SiteLayout>
  );
}
