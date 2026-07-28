import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { CategoryPage } from "@/components/site/CategoryPage";
import { getCategory } from "@/lib/tools-data";

export const Route = createFileRoute("/image-tools")({
  head: () => ({
    meta: [
      { title: "أدوات الصور — EasyTools" },
      { name: "description", content: "تحرير وضغط وقص وتحويل الصور مع الحفاظ على أعلى جودة." },
      { property: "og:title", content: "أدوات الصور — EasyTools" },
      { property: "og:description", content: "تحرير وضغط وقص وتحويل الصور مع الحفاظ على أعلى جودة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <CategoryPage category={getCategory("image")} />
    </SiteLayout>
  ),
});
