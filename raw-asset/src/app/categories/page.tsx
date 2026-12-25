import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CategoryIcon } from "@/components/product/CategoryIcon";
import { CtaBand } from "@/components/home/CtaBand";
import { getCategoriesWithCounts } from "@/lib/catalog";
import { buildMetadata } from "@/lib/seo";
import { pluralize } from "@/lib/format";

export const metadata = buildMetadata({
  title: "Browse Categories",
  description:
    "Explore Raw Asset by category — design and UI/UX, web development, AI and automation, video, education, audio, gaming and typography.",
  path: "/categories",
});

export default async function CategoriesPage() {
  const categories = await getCategoriesWithCounts();

  return (
    <div className="container-page pt-8 sm:pt-10">
      <Breadcrumbs items={[{ name: "Categories", path: "/categories" }]} />

      <header className="mt-4 max-w-2xl border-b border-ink/8 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/45">
          The catalog
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
          Browse by category
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink/55">
          Eight focused categories, each with its own subcategories. Start with the work you need
          to do — we&apos;ll narrow it down.
        </p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <Link
            key={category.slug}
            href={`/categories/${category.slug}`}
            className="group flex flex-col rounded-2xl border border-ink/8 bg-white p-5 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-ink/15 hover:shadow-[0_24px_50px_-30px_rgba(10,10,10,0.25)]"
          >
            <div className="flex items-start justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-chalk text-ink">
                <CategoryIcon name={category.iconName} className="h-5 w-5" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-ink/25 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-ink/60" />
            </div>
            <h2 className="mt-4 text-[17px] font-semibold tracking-tight">{category.name}</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-ink/55">{category.description}</p>
            <p className="mt-3 text-xs font-medium text-ink/45">
              {category._count.products} {pluralize(category._count.products, "asset")}
            </p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {category.subcategories.slice(0, 3).map((sub) => (
                <li key={sub.slug} className="rounded-full bg-chalk px-2 py-0.5 text-[10.5px] font-medium text-ink/55">
                  {sub.name}
                </li>
              ))}
              {category.subcategories.length > 3 ? (
                <li className="rounded-full bg-chalk px-2 py-0.5 text-[10.5px] font-medium text-ink/45">
                  +{category.subcategories.length - 3}
                </li>
              ) : null}
            </ul>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-ink/60">
              Explore category
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>

      <CtaBand
        title="Not sure where to start?"
        description="Search the whole catalog, or browse everything in one view and narrow it down with filters."
        cta={{ label: "Search the catalog", href: "/search" }}
      />
    </div>
  );
}
