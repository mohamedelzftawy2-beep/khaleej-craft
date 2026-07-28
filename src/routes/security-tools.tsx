import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { CategoryPage } from "@/components/site/CategoryPage";
import { getCategory } from "@/lib/tools-data";

export const Route = createFileRoute("/security-tools")({
  head: () => ({
    meta: [
      { title: "أدوات الأمان — EasyTools" },
      { name: "description", content: "كلمات مرور قوية، تشفير، وفحص الروابط لحماية خصوصيتك." },
      { property: "og:title", content: "أدوات الأمان — EasyTools" },
      { property: "og:description", content: "كلمات مرور قوية، تشفير، وفحص الروابط لحماية خصوصيتك." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <CategoryPage category={getCategory("security")} />
    </SiteLayout>
  ),
});
