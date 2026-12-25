import { Heart } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getWishlistEntries } from "@/lib/cart";
import { WishlistCard } from "@/components/product/WishlistCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { pluralize } from "@/lib/format";

export const metadata = {
  title: "Your wishlist",
  robots: { index: false, follow: false },
};

export default async function WishlistPage() {
  const user = await requireUser("/wishlist");
  const entries = await getWishlistEntries(user.id);

  return (
    <div className="container-page pt-6 sm:pt-8">
      <Breadcrumbs items={[{ name: "Wishlist", path: "/wishlist" }]} />

      <header className="mt-4 border-b border-ink/8 pb-5">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">Saved for later</h1>
        <p className="mt-1 text-sm text-ink/55">
          {entries.length > 0
            ? `${entries.length} ${pluralize(entries.length, "asset")} — saved across all your devices.`
            : "Assets you save stay here, synced to your account."}
        </p>
      </header>

      {entries.length === 0 ? (
        <div className="mx-auto mt-10 max-w-xl">
          <EmptyState
            icon={Heart}
            title="Nothing saved yet"
            description="Tap the heart on any product to keep it here. Wishlists are saved to your account and sync across devices."
            action={{ label: "Explore Products", href: "/explore" }}
          />
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
          {entries.map((entry) => (
            <WishlistCard
              key={entry.item.id}
              productId={entry.product.id}
              slug={entry.product.slug}
              name={entry.product.name}
              image={entry.product.images[0]?.url ?? "/products/placeholder.svg"}
              categoryName={entry.product.category?.name ?? entry.product.productType}
              price={entry.product.price}
              originalPrice={entry.product.originalPrice}
              inCart={entry.inCart}
              available={entry.product.status === "PUBLISHED"}
            />
          ))}
        </div>
      )}
    </div>
  );
}
