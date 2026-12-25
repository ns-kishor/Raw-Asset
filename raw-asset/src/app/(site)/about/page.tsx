import Link from "next/link";
import { ArrowRight, BadgeCheck, Download, Palette, Search, ShieldCheck, Sparkles } from "lucide-react";
import { CtaBand } from "@/components/home/CtaBand";
import { CategoryIcon } from "@/components/product/CategoryIcon";
import { getCategoriesWithCounts } from "@/lib/catalog";
import { buildMetadata } from "@/lib/seo";
import { pluralize } from "@/lib/format";

export const metadata = buildMetadata({
  title: "About Raw Asset",
  description:
    "Raw Asset is a curated marketplace of premium digital assets for designers, developers and creators. Discover how it works and what we stand for.",
  path: "/about",
});

export default async function AboutPage() {
  const categories = await getCategoriesWithCounts();
  const totalAssets = categories.reduce((sum, category) => sum + category._count.products, 0);

  return (
    <div className="container-page pt-10 sm:pt-14">
      <header className="mx-auto max-w-3xl text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/40">About Raw Asset</p>
        <h1 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">
          A calmer way to buy digital assets.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-ink/60">
          Raw Asset is a curated marketplace for the tools behind good work — UI systems, code
          starters, prompts, type, sound and templates. We keep the catalog small on purpose, so
          every asset earns its place.
        </p>
      </header>

      <section className="mx-auto mt-12 grid max-w-4xl gap-4 sm:grid-cols-3">
        {[
          {
            icon: Search,
            title: "Discover",
            body: "Browse by category, filter by format and price, and preview before you buy. No account needed to explore.",
          },
          {
            icon: BadgeCheck,
            title: "Purchase",
            body: "Secure checkout with payments verified on the server. Files unlock only after confirmation — never on a redirect.",
          },
          {
            icon: Download,
            title: "Create",
            body: "Download instantly, keep access forever, and receive free updates when an asset improves.",
          },
        ].map((step) => (
          <div key={step.title} className="rounded-2xl border border-ink/8 bg-white p-5">
            <step.icon className="h-5 w-5 text-ink/60" strokeWidth={1.6} />
            <h2 className="mt-3 text-[15px] font-semibold">{step.title}</h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink/55">{step.body}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto mt-16 max-w-4xl">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/40">What we sell</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">A focused catalog, not an endless feed.</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/60">
              {totalAssets} {pluralize(totalAssets, "asset")} across {categories.length} categories. Each
              category has its own subcategories, so you can go deep without scrolling past unrelated
              products. Every listing states what&apos;s included, what it&apos;s compatible with and
              which license applies.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/categories/${category.slug}`}
                  className="flex items-center gap-2 rounded-xl border border-ink/8 bg-chalk px-3 py-2.5 text-[12.5px] font-medium text-ink/70 transition-colors hover:border-ink/15 hover:bg-linen hover:text-ink"
                >
                  <CategoryIcon name={category.iconName} className="h-3.5 w-3.5 shrink-0" />
                  {category.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/40">What we stand for</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">Clear terms, honest listings.</h2>
            <ul className="mt-3 space-y-3.5">
              {[
                {
                  icon: ShieldCheck,
                  title: "Licensing you can read",
                  body: "Personal, Commercial and Extended terms are written in plain language and shown before purchase.",
                },
                {
                  icon: Download,
                  title: "Instant, reliable delivery",
                  body: "Private storage, purchase-verified access and signed download links. Files stay in your library.",
                },
                {
                  icon: Sparkles,
                  title: "Curated, not crowded",
                  body: "We publish a small number of assets and keep them updated instead of chasing volume.",
                },
                {
                  icon: Palette,
                  title: "Made for working creators",
                  body: "No dark patterns, no fake countdowns, no fabricated reviews. Just the asset and the facts.",
                },
              ].map((value) => (
                <li key={value.title} className="flex gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-chalk">
                    <value.icon className="h-4 w-4 text-ink/60" strokeWidth={1.6} />
                  </span>
                  <div>
                    <p className="text-[13.5px] font-medium">{value.title}</p>
                    <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink/55">{value.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-4xl rounded-2xl border border-ink/8 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-lg">
            <h2 className="text-lg font-semibold tracking-tight">Built to scale quietly.</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/55">
              The same catalog, checkout and delivery systems are ready for more categories, more
              assets and a future admin panel — without a rewrite.
            </p>
          </div>
          <Link
            href="/explore"
            className="group inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-ink px-5 text-sm font-medium text-white transition-colors hover:bg-ink/88"
          >
            Explore assets <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>

      <CtaBand
        title="See what's in the catalog."
        description="Browse by category, search for something specific, or start with a curated collection."
        cta={{ label: "Explore All Assets", href: "/explore" }}
      />
    </div>
  );
}
