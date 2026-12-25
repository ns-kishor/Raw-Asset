import Link from "next/link";
import { Price } from "@/components/ui/Price";
import { RatingSummary } from "@/components/ui/Stars";
import { WishlistButton } from "@/components/product/WishlistButton";
import type { ProductCardData } from "@/lib/catalog";

export function ProductCard({
  product,
  wishlisted = false,
  priority = false,
}: {
  product: ProductCardData;
  wishlisted?: boolean;
  priority?: boolean;
}) {
  return (
    <div className="group flex h-full flex-col">
      <div className="relative">
        <Link
          href={`/product/${product.slug}`}
          className="block overflow-hidden rounded-2xl border border-ink/8 bg-linen focus-visible:outline-2 focus-visible:outline-offset-2"
          aria-label={product.name}
        >
          <div className="aspect-[4/3]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.image}
              alt={product.imageAlt}
              width={1200}
              height={900}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.025]"
            />
          </div>
        </Link>
        <div className="absolute right-3 top-3">
          <WishlistButton productId={product.id} initialWishlisted={wishlisted} />
        </div>
      </div>

      <div className="flex flex-1 flex-col px-0.5 pt-3.5">
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink/40">
          {product.categoryName}
        </p>
        <h3 className="mt-1 line-clamp-2 text-[15px] font-medium leading-snug tracking-tight text-ink">
          <Link href={`/product/${product.slug}`} className="transition-colors hover:text-ink/70">
            {product.name}
          </Link>
        </h3>
        <div className="mt-auto pt-3">
          <Price price={product.price} originalPrice={product.originalPrice} size="sm" className="gap-x-2 gap-y-1" />
          <div className="mt-1.5">
            <RatingSummary rating={product.rating} count={product.ratingCount} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductGrid({
  products,
  wishlisted,
  className = "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
}: {
  products: ProductCardData[];
  wishlisted?: Set<string>;
  className?: string;
}) {
  return (
    <div className={`grid gap-x-4 gap-y-8 sm:gap-x-5 ${className}`}>
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          wishlisted={wishlisted?.has(product.id) ?? false}
          priority={index < 2}
        />
      ))}
    </div>
  );
}
