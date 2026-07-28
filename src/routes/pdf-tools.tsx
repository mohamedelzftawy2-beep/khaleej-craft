import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { CategoryPage } from "@/components/site/CategoryPage";
import { getCategory } from "@/lib/tools-data";

export const Route = createFileRoute("/pdf-tools")({
  head: () => ({
    meta: [
      { title: "أدوات PDF — EasyTools" },
      { name: "description", content: "دمج وتقسيم وضغط وتحويل ملفات PDF مجاناً وبأمان داخل المتصفح." },
      { property: "og:title", content: "أدوات PDF — EasyTools" },
      { property: "og:description", content: "دمج وتقسيم وضغط وتحويل ملفات PDF مجاناً وبأمان داخل المتصفح." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <CategoryPage category={getCategory("pdf")} />
    </SiteLayout>
  ),
});
