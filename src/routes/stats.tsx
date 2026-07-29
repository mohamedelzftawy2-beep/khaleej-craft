import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AlertTriangle, BarChart3, RotateCcw } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { SectionHeading } from "@/components/site/SectionHeading";
import { getTool } from "@/lib/tools-data";
import { clearStats, getErrors, getUsage, type ErrorEntry, type UsageEntry } from "@/lib/usage-stats";

export const Route = createFileRoute("/stats")({
  head: () => ({
    meta: [
      { title: "لوحة الإحصاءات — EasyTools" },
      {
        name: "description",
        content: "لوحة بسيطة تعرض عدد استخدام كل أداة وأهم الأخطاء العامة، محفوظة محلياً في متصفحك.",
      },
      { property: "og:title", content: "لوحة الإحصاءات — EasyTools" },
      { property: "og:description", content: "عدد استخدام كل أداة وأهم الأخطاء العامة داخل متصفحك." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StatsPage,
});

function fmt(ts: number) {
  return new Date(ts).toLocaleString("ar", { dateStyle: "short", timeStyle: "short" });
}

function StatsPage() {
  const [usage, setUsage] = useState<UsageEntry[]>([]);
  const [errors, setErrors] = useState<ErrorEntry[]>([]);

  useEffect(() => {
    const refresh = () => {
      setUsage(getUsage());
      setErrors(getErrors());
    };
    refresh();
    window.addEventListener("easytools:stats-changed", refresh);
    return () => window.removeEventListener("easytools:stats-changed", refresh);
  }, []);

  const totalUses = usage.reduce((s, u) => s + u.count, 0);
  const totalErrors = errors.reduce((s, e) => s + e.count, 0);
  const max = Math.max(1, ...usage.map((u) => u.count));

  return (
    <SiteLayout>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "الرئيسية", to: "/" }, { label: "لوحة الإحصاءات" }]} />
        <h1 className="text-3xl font-extrabold sm:text-4xl">لوحة الإحصاءات</h1>
        <p className="mt-3 mb-8 max-w-2xl text-sm leading-8 text-muted-foreground">
          إحصاءات بسيطة لاستخدامك للأدوات وأهم الأخطاء التي واجهها الموقع. البيانات محفوظة داخل
          متصفحك فقط ولا تُرسل إلى أي خادم.
        </p>

        <div className="glass mb-10 grid gap-6 rounded-3xl p-8 sm:grid-cols-3">
          <div className="text-center">
            <p className="text-4xl font-extrabold text-primary-glow">{usage.length}</p>
            <p className="mt-2 text-sm text-muted-foreground">أداة مستخدَمة</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-extrabold text-success">{totalUses}</p>
            <p className="mt-2 text-sm text-muted-foreground">إجمالي مرات الاستخدام</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-extrabold text-destructive">{totalErrors}</p>
            <p className="mt-2 text-sm text-muted-foreground">إجمالي الأخطاء</p>
          </div>
        </div>

        <section className="mb-12">
          <SectionHeading
            icon={<BarChart3 className="size-6 text-primary-glow" />}
            title="استخدام الأدوات"
            subtitle="عدد مرات فتح كل أداة مرتبة تنازلياً."
            action={
              <button
                type="button"
                onClick={() => clearStats()}
                className="glass-soft inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold transition-transform duration-300 hover:-translate-y-0.5"
              >
                <RotateCcw className="size-4" />
                تصفير الإحصاءات
              </button>
            }
          />
          {usage.length === 0 ? (
            <p className="surface-card rounded-2xl p-6 text-sm text-muted-foreground">
              لا توجد بيانات بعد — جرّب أي أداة وستظهر هنا مباشرة.
            </p>
          ) : (
            <ul className="space-y-3">
              {usage.map((u) => (
                <li key={u.slug} className="surface-card rounded-2xl p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-sm font-bold">{getTool(u.slug)?.title ?? u.slug}</span>
                    <span className="text-xs text-muted-foreground">
                      {u.count} مرة · آخر استخدام {fmt(u.lastUsed)}
                    </span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--surface-2)]">
                    <div
                      className="btn-hero h-full rounded-full"
                      style={{ width: `${(u.count / max) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <SectionHeading
            icon={<AlertTriangle className="size-6 text-warning" />}
            title="أهم الأخطاء العامة"
            subtitle="أكثر الأخطاء تكراراً أثناء استخدام الموقع."
          />
          {errors.length === 0 ? (
            <p className="surface-card rounded-2xl p-6 text-sm text-muted-foreground">
              لا توجد أخطاء مسجّلة — كل شيء يعمل بسلاسة.
            </p>
          ) : (
            <ul className="space-y-3">
              {errors.map((e) => (
                <li key={e.message} className="surface-card rounded-2xl p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-sm font-bold text-destructive">{e.message}</span>
                    <span className="text-xs text-muted-foreground">
                      {e.count} مرة · آخر ظهور {fmt(e.lastSeen)}
                    </span>
                  </div>
                  {e.source && (
                    <p className="mt-2 text-xs text-muted-foreground">المصدر: {e.source}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </SiteLayout>
  );
}
