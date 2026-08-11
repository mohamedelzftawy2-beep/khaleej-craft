import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect } from "react";
import { ChevronLeft } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { ToolWorkspace } from "@/components/site/ToolWorkspace";
import { getCategory, getTool, toolsByCategory } from "@/lib/tools-data";
import { recordRecentTool } from "@/lib/tool-preferences";
import { recordToolUsage } from "@/lib/usage-stats";

export const Route = createFileRoute("/tool/$slug")({
  loader: ({ params }) => {
    const tool = getTool(params.slug);
    if (!tool) throw notFound();
    return { title: tool.title, description: tool.description };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "أداة"} — EasyTools` },
      { name: "description", content: loaderData?.description ?? "أداة مجانية من EasyTools." },
      { property: "og:title", content: `${loaderData?.title ?? "أداة"} — EasyTools` },
      { property: "og:description", content: loaderData?.description ?? "أداة مجانية من EasyTools." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ToolPage,
});

function ToolPage() {
  const { slug } = Route.useParams();
  const tool = getTool(slug)!;
  const category = getCategory(tool.category);
  const Icon = tool.icon;

  useEffect(() => {
    recordToolUsage(slug);
    recordRecentTool(slug);
  }, [slug]);

  const related = toolsByCategory(tool.category)
    .filter((t) => t.slug !== tool.slug)
    .slice(0, 4);

  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: "الرئيسية", to: "/" },
            { label: "الأدوات", to: "/tools" },
            { label: category.title, to: category.path },
            { label: tool.title },
          ]}
        />

        <header className="glass fade-up mb-8 flex flex-wrap items-center gap-5 rounded-3xl p-8">
          <span className={`grid size-14 place-items-center rounded-2xl bg-[var(--surface-2)]/80 ${tool.tone}`}>
            <Icon className="size-7" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">{tool.title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-8 text-muted-foreground">{tool.description}</p>
          </div>
        </header>

        <ToolWorkspace tool={tool} />

        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-5 text-xl font-extrabold">أدوات ذات صلة</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((t) => (
                <Link
                  key={t.slug}
                  to="/tool/$slug"
                  params={{ slug: t.slug }}
                  className="surface-card group flex items-center justify-between gap-3 rounded-2xl p-5"
                >
                  <span className="text-sm font-bold">{t.title}</span>
                  <ChevronLeft className="size-4 opacity-60 transition-transform duration-300 group-hover:-translate-x-1" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </SiteLayout>
  );
}
