import { notFound } from "next/navigation";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { ProductGrid } from "@/components/product/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { CtaBand } from "@/components/home/CtaBand";
import { Package } from "lucide-react";
import { getCollection, toCard } from "@/lib/catalog";
import { getCurrentUser } from "@/lib/auth";
import { isWishlisted } from "@/lib/cart";
import { buildMetadata, breadcrumbJsonLd, collectionJsonLd } from "@/lib/seo";
import { pluralize } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (!collection || collection.status !== "PUBLISHED") return { title: "Collection not found" };
  return buildMetadata({
    title: collection.name,
    description: collection.description,
    path: `/collections/${collection.slug}`,
    image: collection.coverUrl,
  });
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (!collection || collection.status !== "PUBLISHED") notFound();

  const user = await getCurrentUser();
  const products = collection.products.map((entry) => toCard(entry.product));
  const wishlisted = user
    ? await isWishlisted(user.id, products.map((product) => product.id))
    : new Set<string>();

  const crumbs: Crumb[] = [
    { name: "Collections", path: "/collections" },
    { name: collection.name, path: `/collections/${collection.slug}` },
  ];

  return (
    <div className="container-page pt-6 sm:pt-8">
      <Breadcrumbs items={crumbs} />

      <header className="mt-5 overflow-hidden rounded-[2rem] border border-ink/8 bg-linen">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={collection.coverUrl}
          alt={`${collection.name} collection cover`}
          width={1200}
          height={675}
          className="aspect-[16/9] w-full object-cover sm:aspect-[16/7]"
        />
      </header>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/40">
            Curated collection
          </p>
          <h1 className="mt-1.5 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
            {collection.name}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink/55">{collection.description}</p>
        </div>
        <p className="text-sm font-medium text-ink/50">
          {products.length} {pluralize(products.length, "asset")}
        </p>
      </div>

      {products.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            icon={Package}
            title="This collection is being prepared"
            description="Assets will appear here soon. In the meantime, explore the full catalog."
            action={{ label: "Explore all assets", href: "/explore" }}
          />
        </div>
      ) : (
        <div className="mt-8">
          <ProductGrid products={products} wishlisted={wishlisted} />
        </div>
      )}

      <CtaBand
        title="Want more like this?"
        description="Browse every asset in the catalog and build your own collection of essentials."
        cta={{ label: "Explore all assets", href: "/explore" }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            collectionJsonLd(collection),
            breadcrumbJsonLd([{ name: "Home", path: "/" }, ...crumbs]),
          ]),
        }}
      />
    </div>
  );
}
