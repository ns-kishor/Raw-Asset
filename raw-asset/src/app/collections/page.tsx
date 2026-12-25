import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CollectionCard } from "@/components/home/CollectionCard";
import { CtaBand } from "@/components/home/CtaBand";
import { getCollections } from "@/lib/catalog";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Curated Collections",
  description:
    "Curated collections of premium digital assets — UI/UX toolkits, developer starters, creator essentials, AI productivity and business toolkits.",
  path: "/collections",
});

export default async function CollectionsPage() {
  const collections = await getCollections();

  return (
    <div className="container-page pt-8 sm:pt-10">
      <Breadcrumbs items={[{ name: "Collections", path: "/collections" }]} />

      <header className="mt-4 max-w-2xl border-b border-ink/8 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/45">
          Curated sets
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
          Collections
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink/55">
          Assets grouped around a single job. Start with a collection instead of searching from
          scratch — everything inside works together.
        </p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
        {collections.map((collection) => (
          <CollectionCard
            key={collection.slug}
            slug={collection.slug}
            name={collection.name}
            description={collection.description}
            coverUrl={collection.coverUrl}
            count={collection.products.length}
          />
        ))}
      </div>

      <CtaBand
        title="Can't find the right set?"
        description="Browse the full catalog or search for a specific type of asset — filters make it fast."
        cta={{ label: "Explore all assets", href: "/explore" }}
      />
    </div>
  );
}
