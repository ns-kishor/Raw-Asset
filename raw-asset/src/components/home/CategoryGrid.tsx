import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CategoryIcon } from "@/components/product/CategoryIcon";
import { pluralize } from "@/lib/format";

type Category = {
  slug: string;
  name: string;
  description?: string | null;
  iconName?: string | null;
  _count: { products: number };
};

export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {categories.map((category) => (
        <Link
          key={category.slug}
          href={`/categories/${category.slug}`}
          className="group relative flex flex-col rounded-2xl border border-ink/8 bg-chalk p-5 transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-ink/15 hover:bg-linen"
        >
          <div className="flex items-start justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-ink shadow-sm">
              <CategoryIcon name={category.iconName} className="h-5 w-5" />
            </span>
            <ArrowUpRight className="h-4 w-4 text-ink/25 transition-[opacity,transform] duration-200 group-hover:translate-x-0.5 group-hover:text-ink/60" />
          </div>
          <h3 className="mt-4 text-[15px] font-medium tracking-tight">{category.name}</h3>
          <p className="mt-0.5 text-xs text-ink/45">
            {category._count.products} {pluralize(category._count.products, "asset")}
          </p>
        </Link>
      ))}
    </div>
  );
}
