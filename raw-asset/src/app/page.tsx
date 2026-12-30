import { Hero } from "@/components/home/Hero";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { CollectionCard } from "@/components/home/CollectionCard";
import { CtaBand } from "@/components/home/CtaBand";
import { ProductGrid } from "@/components/product/ProductCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  getCategoriesWithCounts,
  getCollections,
  getFeaturedProducts,
  getNewArrivals,
  getTrendingProducts,
} from "@/lib/catalog";
import { getCurrentUser } from "@/lib/auth";
import { isWishlisted } from "@/lib/cart";
import { buildMetadata, organizationJsonLd, websiteJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Premium Digital Assets for Designers, Developers & Creators",
  description:
    "Raw Asset is a curated marketplace of premium digital assets — UI kits, website templates, code libraries, AI prompts, fonts and creative resources. Download instantly after purchase.",
  path: "/",
});

export default async function HomePage() {
  const [categories, featured, trending, collections, arrivals, user] = await Promise.all([
    getCategoriesWithCounts(),
    getFeaturedProducts(8),
    getTrendingProducts(4),
    getCollections(3),
    getNewArrivals(8),
    getCurrentUser(),
  ]);

  const displayed = [...featured, ...trending, ...arrivals];
  const wishlisted = user
    ? await isWishlisted(user.id, [...new Set(displayed.map((product) => product.id))])
    : new Set<string>();

  return (
    <>
      <Hero />

      <section className="container-page mt-16 sm:mt-20" aria-labelledby="categories-heading">
        <SectionHeader
          eyebrow="Browse the catalog"
          title="Explore by category"
          description="Eight focused categories, each with its own subcategories — no endless scrolling."
          action={{ label: "All categories", href: "/categories" }}
        />
        <div className="mt-7">
          <CategoryGrid categories={categories} />
        </div>
      </section>

      <section className="container-page mt-20 sm:mt-24" aria-labelledby="new-heading">
        <SectionHeader
          eyebrow="Fresh in the catalog"
          title="Recently Added"
          description="Recently published assets, ready for your next project."
          action={{ label: "See all new assets", href: "/search?sort=newest" }}
        />
        <div className="mt-7">
          <ProductGrid products={arrivals} wishlisted={wishlisted} />
        </div>
      </section>

      {trending.length > 0 ? (
        <section className="container-page mt-20 sm:mt-24" aria-labelledby="trending-heading">
          <SectionHeader
            eyebrow="Popular with creators"
            title="Trending now"
            description="Ranked by purchases on Raw Asset. The list updates as the catalog sells."
            action={{ label: "Best sellers", href: "/search?sort=bestselling" }}
          />
          <div className="mt-7">
            <ProductGrid products={trending} wishlisted={wishlisted} className="grid-cols-2 md:grid-cols-4" />
          </div>
        </section>
      ) : null}

      {collections.length > 0 ? (
        <section className="container-page mt-20 sm:mt-24" aria-labelledby="collections-heading">
          <SectionHeader
            eyebrow="Curated sets"
            title="Collections"
            description="Assets grouped around a single job — so you can start working instead of searching."
            action={{ label: "View all collections", href: "/collections" }}
          />
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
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
        </section>
      ) : null}

      <section className="container-page mt-20 sm:mt-24" aria-labelledby="featured-heading">
        <SectionHeader
          eyebrow="Hand-picked"
          title="Featured products"
          description="A short list of assets we keep coming back to — practical, well built and ready to use."
          action={{ label: "Explore all", href: "/explore" }}
        />
        <div className="mt-7">
          <ProductGrid products={featured} wishlisted={wishlisted} />
        </div>
      </section>

      <CtaBand />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([organizationJsonLd(), websiteJsonLd()]) }}
      />
    </>
  );
}
