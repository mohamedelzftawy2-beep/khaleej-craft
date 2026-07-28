import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { CategoryPage } from "@/components/site/CategoryPage";
import { getCategory } from "@/lib/tools-data";

export const Route = createFileRoute("/developer-tools")({
  head: () => ({
    meta: [
      { title: "أدوات المطورين — EasyTools" },
      { name: "description", content: "أدوات يومية للمبرمجين: JSON، Base64، الترميز والتشفير." },
      { property: "og:title", content: "أدوات المطورين — EasyTools" },
      { property: "og:description", content: "أدوات يومية للمبرمجين: JSON، Base64، الترميز والتشفير." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <CategoryPage category={getCategory("developer")} />
    </SiteLayout>
  ),
});
