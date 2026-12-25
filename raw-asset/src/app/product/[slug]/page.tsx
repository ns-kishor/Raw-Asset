import { notFound } from "next/navigation";
import Link from "next/link";
import { Download, FileArchive, Info, RefreshCw, ShieldCheck, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import {
  getProductBySlug,
  getRelatedProducts,
  type ProductCardData,
} from "@/lib/catalog";
import { getProductReviews, getReviewEligibility, getUserReviewForProduct } from "@/lib/library";
import { getCurrentUser } from "@/lib/auth";
import { isWishlisted } from "@/lib/cart";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductActions, type LicenseOption } from "@/components/product/ProductActions";
import { ProductGrid } from "@/components/product/ProductCard";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { RatingSummary } from "@/components/ui/Stars";
import { Badge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ReviewForm } from "@/components/reviews/ReviewForm";
import { ReviewList, ReviewSummary, type ReviewView } from "@/components/reviews/ProductReviews";
import { formatDate, formatBytes, formatMoney } from "@/lib/format";
import { buildMetadata, breadcrumbJsonLd, productJsonLd } from "@/lib/seo";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ action?: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || product.status !== "PUBLISHED" || product.deletedAt) {
    return { title: "Product not found" };
  }
  return buildMetadata({
    title: product.name,
    description: product.tagline ?? product.description.slice(0, 155),
    path: `/product/${product.slug}`,
    image: `/products/jpg/${product.slug}.jpg`,
    type: "article",
  });
}

function parseList(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export default async function ProductPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const product = await getProductBySlug(slug);

  if (!product || product.status !== "PUBLISHED" || product.deletedAt) notFound();

  const [related, reviews, user] = await Promise.all([
    getRelatedProducts(product, 8),
    getProductReviews(product.id),
    getCurrentUser(),
  ]);

  const owned = user
    ? Boolean(
        await db.orderItem.findFirst({
          where: { productId: product.id, order: { userId: user.id, status: "PAID" } },
          select: { id: true },
        }),
      )
    : false;

  const eligibility = owned && user ? await getReviewEligibility(user.id, product.id) : null;
  const myReview = user ? await getUserReviewForProduct(user.id, product.id) : null;

  const ids = [product.id, ...related.map((item: ProductCardData) => item.id)];
  const wishlistedSet = user ? await isWishlisted(user.id, ids) : new Set<string>();

  const latestVersion = product.versions[0] ?? null;
  const files = latestVersion?.files.length ? latestVersion.files : product.files;
  const features = parseList(product.features);
  const included = parseList(product.included);
  const tags = product.tags.map((entry) => entry.tag);

  const reviewsView: ReviewView[] = reviews.map((review) => ({
    id: review.id,
    rating: review.rating,
    title: review.title,
    body: review.body,
    verified: review.verified,
    createdAt: review.createdAt,
    user: { name: review.user.name },
  }));

  const distribution = [1, 2, 3, 4, 5].map(
    (star) => reviewsView.filter((review) => Math.round(review.rating) === star).length,
  );

  const licenses: LicenseOption[] = product.licenses.map((entry) => ({
    licenseId: entry.licenseId,
    price: entry.price,
    isDefault: entry.isDefault,
    license: {
      code: entry.license.code,
      name: entry.license.name,
      shortName: entry.license.shortName,
      description: entry.license.description,
      commercialUse: entry.license.commercialUse,
    },
  }));

  const autoAction =
    sp.action && ["cart", "buy", "wishlist"].includes(sp.action) ? sp.action : null;

  const crumbs: Crumb[] = [
    { name: product.category.name, path: `/categories/${product.category.slug}` },
    { name: product.name, path: `/product/${product.slug}` },
  ];

  return (
    <div className="container-page pt-5 sm:pt-7">
      <Breadcrumbs items={crumbs} />

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div>
          <ProductGallery images={product.images} name={product.name} />
        </div>

        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/categories/${product.category.slug}`}
              className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/45 transition-colors hover:text-ink"
            >
              {product.category.name}
            </Link>
            {product.subcategory ? (
              <>
                <span className="text-ink/25">/</span>
                <Link
                  href={`/categories/${product.category.slug}?subcategory=${product.subcategory.slug}`}
                  className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink/35 transition-colors hover:text-ink"
                >
                  {product.subcategory.name}
                </Link>
              </>
            ) : null}
          </div>

          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] sm:text-3xl lg:text-[2.15rem] lg:leading-[1.12]">
            {product.name}
          </h1>
          {product.tagline ? <p className="mt-2 text-[15px] leading-relaxed text-ink/55">{product.tagline}</p> : null}

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <RatingSummary rating={product.ratingAvg} count={product.ratingCount} />
            <span className="text-[11px] text-ink/35">·</span>
            <span className="text-xs text-ink/45">{product.productType}</span>
            <span className="text-[11px] text-ink/35">·</span>
            <span className="text-xs text-ink/45">Version {latestVersion?.label ?? product.versionLabel}</span>
          </div>

          <ProductActions
            productId={product.id}
            slug={product.slug}
            basePrice={product.price}
            originalPrice={product.originalPrice}
            licenses={licenses}
            owned={owned}
            wishlisted={wishlistedSet.has(product.id)}
            autoAction={autoAction}
          />

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Badge variant="outline">{product.productType}</Badge>
            {product.formats
              .split(",")
              .filter(Boolean)
              .slice(0, 4)
              .map((format) => (
                <Badge key={format} variant="neutral">
                  {format.trim()}
                </Badge>
              ))}
          </div>
        </div>
      </div>

      <div className="mt-14 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14">
        <div>
          <section aria-labelledby="description-heading">
            <h2 id="description-heading" className="text-lg font-semibold tracking-tight">
              About this asset
            </h2>
            <div className="mt-3 space-y-3.5">
              {product.description.split("\n\n").map((paragraph, index) => (
                <p key={index} className="text-[14px] leading-relaxed text-ink/65">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>

          {features.length > 0 ? (
            <section className="mt-9" aria-labelledby="features-heading">
              <h2 id="features-heading" className="text-lg font-semibold tracking-tight">
                What&apos;s inside
              </h2>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-ink/65">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink/40" />
                    {feature}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {included.length > 0 ? (
            <section className="mt-9" aria-labelledby="included-heading">
              <h2 id="included-heading" className="text-lg font-semibold tracking-tight">
                Included in the download
              </h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {included.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-ink/65">
                    <FileArchive className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink/40" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {files.length > 0 ? (
            <section className="mt-9" aria-labelledby="files-heading">
              <h2 id="files-heading" className="text-lg font-semibold tracking-tight">
                Files & compatibility
              </h2>
              <div className="mt-3 overflow-hidden rounded-2xl border border-ink/8">
                <table className="w-full text-left text-[13px]">
                  <caption className="sr-only">Files included in this product</caption>
                  <thead className="bg-chalk text-[11px] font-semibold uppercase tracking-[0.1em] text-ink/45">
                    <tr>
                      <th scope="col" className="px-4 py-2.5">File</th>
                      <th scope="col" className="px-4 py-2.5">Format</th>
                      <th scope="col" className="px-4 py-2.5 text-right">Size</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/6">
                    {files.map((file) => (
                      <tr key={file.id}>
                        <td className="px-4 py-3 font-medium text-ink/80">{file.fileName}</td>
                        <td className="px-4 py-3 text-ink/55">{file.format}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-ink/55">
                          {formatBytes(file.sizeBytes)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 grid gap-3 rounded-2xl bg-chalk p-4 text-[13px] text-ink/60 sm:grid-cols-2">
                <p>
                  <span className="font-medium text-ink/75">Formats:</span> {product.formats}
                </p>
                {product.software ? (
                  <p>
                    <span className="font-medium text-ink/75">Works with:</span> {product.software}
                  </p>
                ) : null}
                {product.requirements ? (
                  <p className="sm:col-span-2">
                    <span className="font-medium text-ink/75">Requirements:</span> {product.requirements}
                  </p>
                ) : null}
              </div>
            </section>
          ) : null}

          {product.versions.length > 0 ? (
            <section className="mt-9" aria-labelledby="versions-heading">
              <h2 id="versions-heading" className="text-lg font-semibold tracking-tight">
                Version history
              </h2>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-ink/50">
                <RefreshCw className="h-3.5 w-3.5" /> Free updates for previous purchasers
              </p>
              <ul className="mt-3 space-y-2.5">
                {product.versions.map((version) => (
                  <li key={version.id} className="rounded-2xl border border-ink/8 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold">v{version.label}</span>
                      <span className="text-[11px] text-ink/40">{formatDate(version.releasedAt)}</span>
                    </div>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-ink/60">{version.notes}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {tags.length > 0 ? (
            <div className="mt-8 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-ink/45">Tags</span>
              {tags.map((tag) => (
                <Link
                  key={tag.slug}
                  href={`/search?q=${encodeURIComponent(tag.name)}`}
                  className="rounded-full bg-chalk px-2.5 py-1 text-[11px] font-medium text-ink/60 transition-colors hover:bg-linen hover:text-ink"
                >
                  {tag.name}
                </Link>
              ))}
            </div>
          ) : null}
        </div>

        <aside className="min-w-0 space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-ink/8 bg-chalk p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <ShieldCheck className="h-4 w-4" /> Licensing
            </h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-ink/60">
              Every asset includes clear license terms. Choose Personal, Commercial or Extended at
              purchase — the license is shown before you pay.
            </p>
            <ul className="mt-3 space-y-1.5 text-[12.5px] text-ink/65">
              {licenses.map((entry) => (
                <li key={entry.licenseId} className="flex items-start justify-between gap-2">
                  <span>{entry.license.shortName}</span>
                  <span className="font-medium tabular-nums">{formatMoney(entry.price)}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/licenses"
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-ink/70 underline-offset-2 hover:text-ink hover:underline"
            >
              Read the license policy
            </Link>
          </div>

          <div className="rounded-2xl border border-ink/8 bg-chalk p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <Download className="h-4 w-4" /> Instant access
            </h3>
            <ul className="mt-2.5 space-y-2 text-[12.5px] text-ink/60">
              <li>Download immediately after checkout</li>
              <li>Files stay in your library forever</li>
              <li>Free updates when the product improves</li>
              <li>Secure, purchase-verified download links</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-ink/8 p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <Info className="h-4 w-4" /> Need help?
            </h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-ink/60">
              Questions about licensing or compatibility? Our team replies within one business day.
            </p>
            <Link href="/contact" className="mt-2 inline-flex text-xs font-medium text-ink/70 underline-offset-2 hover:text-ink hover:underline">
              Contact support
            </Link>
          </div>
        </aside>
      </div>

      <section className="mt-16 border-t border-ink/8 pt-10" aria-labelledby="reviews-heading">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
          <div>
            <h2 id="reviews-heading" className="text-xl font-semibold tracking-tight sm:text-2xl">
              Reviews
            </h2>
            <div className="mt-4">
              <ReviewSummary
                rating={product.ratingAvg}
                count={product.ratingCount}
                distribution={distribution}
              />
            </div>
            {myReview ? (
              <p className="mt-4 text-xs text-ink/45">
                You reviewed this asset on {formatDate(myReview.createdAt)}.
              </p>
            ) : eligibility ? (
              <div className="mt-6">
                <ReviewForm productId={product.id} orderItemId={eligibility.id} />
              </div>
            ) : (
              <p className="mt-4 text-xs leading-relaxed text-ink/45">
                Only customers who purchased this asset can leave a verified review.
              </p>
            )}
          </div>
          <div>
            <ReviewList reviews={reviewsView} />
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="mt-16" aria-labelledby="related-heading">
          <SectionHeader
            eyebrow="Keep exploring"
            title="Related assets"
            action={{ label: "More like this", href: `/search?category=${product.category.slug}` }}
          />
          <div className="mt-6">
            <ProductGrid products={related} wishlisted={wishlistedSet} className="grid-cols-2 md:grid-cols-3 lg:grid-cols-4" />
          </div>
        </section>
      ) : null}

      <div className="h-16 lg:hidden" aria-hidden />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            productJsonLd({
              name: product.name,
              description: product.tagline ?? product.description.slice(0, 200),
              slug: product.slug,
              image: `/products/jpg/${product.slug}.jpg`,
              price: product.price,
              originalPrice: product.originalPrice,
              ratingAvg: product.ratingAvg,
              ratingCount: product.ratingCount,
              categoryName: product.category.name,
            }),
            breadcrumbJsonLd([{ name: "Home", path: "/" }, ...crumbs]),
          ]),
        }}
      />
    </div>
  );
}
