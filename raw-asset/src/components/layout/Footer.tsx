import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { getCategoriesWithCounts } from "@/lib/catalog";

export async function Footer() {
  const categories = await getCategoriesWithCounts();

  return (
    <footer className="mt-20 border-t border-ink/8 bg-chalk">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-ink/55">
              A carefully curated marketplace of premium digital assets for designers, developers and creators.
            </p>
            <p className="mt-4 text-xs text-ink/40">Discover · Purchase · Create</p>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/40">Marketplace</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/explore" className="text-ink/65 transition-colors hover:text-ink">Explore all</Link></li>
              <li><Link href="/categories" className="text-ink/65 transition-colors hover:text-ink">Categories</Link></li>
              <li><Link href="/collections" className="text-ink/65 transition-colors hover:text-ink">Collections</Link></li>
              <li><Link href="/search?sort=newest" className="text-ink/65 transition-colors hover:text-ink">New arrivals</Link></li>
              {categories.slice(0, 3).map((category) => (
                <li key={category.slug}>
                  <Link href={`/categories/${category.slug}`} className="text-ink/65 transition-colors hover:text-ink">
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/40">Company</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/about" className="text-ink/65 transition-colors hover:text-ink">About Raw Asset</Link></li>
              <li><Link href="/contact" className="text-ink/65 transition-colors hover:text-ink">Contact & support</Link></li>
              <li><Link href="/licenses" className="text-ink/65 transition-colors hover:text-ink">License policy</Link></li>
              <li><Link href="/refund-policy" className="text-ink/65 transition-colors hover:text-ink">Refund policy</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/40">Legal</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/privacy" className="text-ink/65 transition-colors hover:text-ink">Privacy policy</Link></li>
              <li><Link href="/terms" className="text-ink/65 transition-colors hover:text-ink">Terms & conditions</Link></li>
              <li><Link href="/refund-policy" className="text-ink/65 transition-colors hover:text-ink">Refund policy</Link></li>
              <li><Link href="/licenses" className="text-ink/65 transition-colors hover:text-ink">Licensing</Link></li>
            </ul>
            <Link
              href="/contact"
              className="group mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-ink/70"
            >
              Need help? <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-ink/8 pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-ink/40">© {new Date().getFullYear()} Raw Asset. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] text-ink/40">
            <span>Secure checkout</span>
            <span>Instant delivery</span>
            <span>Lifetime updates</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
