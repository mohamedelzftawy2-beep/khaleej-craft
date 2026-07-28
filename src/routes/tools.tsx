import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { ToolGrid } from "@/components/site/ToolGrid";
import { tools } from "@/lib/tools-data";

export const Route = createFileRoute("/tools")({
  head: () => ({
    meta: [
      { title: "جميع الأدوات — EasyTools" },
      {
        name: "description",
        content: "تصفح جميع أدوات EasyTools المجانية: PDF، صور، نصوص، مطورين، تحويل، وأمان.",
      },
      { property: "og:title", content: "جميع الأدوات — EasyTools" },
      { property: "og:description", content: "قائمة كاملة بأدوات EasyTools العربية المجانية." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "الرئيسية", to: "/" }, { label: "جميع الأدوات" }]} />
        <h1 className="text-3xl font-extrabold sm:text-4xl">جميع الأدوات</h1>
        <p className="mt-3 mb-8 max-w-2xl text-sm leading-8 text-muted-foreground">
          مجموعة متكاملة من الأدوات المجانية التي تعمل مباشرة من متصفحك، بدون تسجيل وبدون حدود.
        </p>
        <ToolGrid items={tools} />
      </div>
    </SiteLayout>
  ),
});
