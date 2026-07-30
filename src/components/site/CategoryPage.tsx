import { Breadcrumbs } from "./Breadcrumbs";
import { ToolGrid } from "./ToolGrid";
import { toolsByCategory, type Category } from "@/lib/tools-data";

export function CategoryPage({ category }: { category: Category }) {
  const Icon = category.icon;
  const items = toolsByCategory(category.slug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "الرئيسية", to: "/" },
          { label: "الأدوات", to: "/tools" },
          { label: category.title },
        ]}
      />

      <section className="glass fade-up mb-10 rounded-3xl p-8 sm:p-10">
        <span
          className={`grid size-14 place-items-center rounded-2xl bg-[var(--surface-2)]/80 ${category.tone}`}
        >
          <Icon className="size-7" />
        </span>
        <h1 className="mt-5 text-3xl font-extrabold sm:text-4xl">{category.title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-8 text-muted-foreground sm:text-base">
          {category.description}
        </p>
        <p className="mt-4 text-xs text-muted-foreground">{items.length} أداة متاحة مجاناً</p>
      </section>

      <ToolGrid items={items} withCategoryFilter={false} storageKey={`easytools:tool-filters:${category.slug}`} />
    </div>
  );
}
