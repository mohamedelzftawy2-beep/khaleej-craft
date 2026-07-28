import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { CategoryPage } from "@/components/site/CategoryPage";
import { getCategory } from "@/lib/tools-data";

export const Route = createFileRoute("/text-tools")({
  head: () => ({
    meta: [
      { title: "أدوات النصوص — EasyTools" },
      { name: "description", content: "معالجة وتنسيق وعدّ وتحويل النصوص العربية والإنجليزية." },
      { property: "og:title", content: "أدوات النصوص — EasyTools" },
      { property: "og:description", content: "معالجة وتنسيق وعدّ وتحويل النصوص العربية والإنجليزية." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <CategoryPage category={getCategory("text")} />
    </SiteLayout>
  ),
});
