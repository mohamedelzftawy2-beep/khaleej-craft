import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { CategoryPage } from "@/components/site/CategoryPage";
import { getCategory } from "@/lib/tools-data";

export const Route = createFileRoute("/convert-tools")({
  head: () => ({
    meta: [
      { title: "أدوات التحويل — EasyTools" },
      { name: "description", content: "حوّل بين الصيغ والوحدات بسرعة وبخطوة واحدة." },
      { property: "og:title", content: "أدوات التحويل — EasyTools" },
      { property: "og:description", content: "حوّل بين الصيغ والوحدات بسرعة وبخطوة واحدة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <CategoryPage category={getCategory("convert")} />
    </SiteLayout>
  ),
});
