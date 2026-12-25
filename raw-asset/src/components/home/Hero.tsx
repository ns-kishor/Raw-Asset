import Link from "next/link";
import { Search, ArrowRight } from "lucide-react";

export function Hero() {
  return (
    <section className="container-page pt-6 sm:pt-8">
      <div className="relative overflow-hidden rounded-[2rem] bg-linen px-6 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(10,10,10,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(10,10,10,0.045)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_72%)]"
        />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <p className="animate-fade-up text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/45">
              Premium digital assets
            </p>
            <h1
              className="mt-4 animate-fade-up text-balance text-[2.35rem] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-[3.6rem]"
              style={{ animationDelay: "40ms" }}
            >
              Everything You Need to Create Better.
            </h1>
            <p
              className="mt-5 max-w-lg animate-fade-up text-[15px] leading-relaxed text-ink/60 sm:text-base"
              style={{ animationDelay: "90ms" }}
            >
              Discover premium digital assets, creative resources and powerful tools designed to bring your
              ideas to life.
            </p>

            <form action="/search" role="search" className="mt-7 max-w-xl animate-fade-up" style={{ animationDelay: "140ms" }}>
              <div className="flex items-center gap-1 rounded-2xl border border-ink/10 bg-white p-1.5 shadow-[0_18px_40px_-24px_rgba(10,10,10,0.35)]">
                <Search className="ml-3 h-[18px] w-[18px] shrink-0 text-ink/40" aria-hidden />
                <label htmlFor="hero-search" className="sr-only">
                  Search products
                </label>
                <input
                  id="hero-search"
                  name="q"
                  type="search"
                  placeholder="Search templates, UI kits, code, graphics…"
                  className="h-10 w-full bg-transparent px-1 text-sm text-ink outline-none placeholder:text-ink/40"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 shrink-0 items-center rounded-xl bg-ink px-4 text-sm font-medium text-white transition-colors hover:bg-ink/88 sm:px-5"
                >
                  Search
                </button>
              </div>
            </form>

            <div
              className="mt-6 flex flex-wrap items-center gap-3 animate-fade-up"
              style={{ animationDelay: "190ms" }}
            >
              <a
                href="/explore"
                className="group inline-flex h-11 items-center gap-2 rounded-xl bg-ink px-5 text-sm font-medium text-white transition-colors hover:bg-ink/88"
              >
                Explore Assets
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </a>
              <Link
                href="/categories"
                className="inline-flex h-11 items-center rounded-xl border border-ink/15 bg-white px-5 text-sm font-medium text-ink transition-colors hover:border-ink/30 hover:bg-chalk"
              >
                Browse Categories
              </Link>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] font-medium text-ink/55 sm:text-xs" style={{ animationDelay: "240ms" }}>
              <li className="inline-flex items-center gap-1.5"><span className="h-1 w-1 rounded-full bg-ink/60" /> Instant download</li>
              <li className="inline-flex items-center gap-1.5"><span className="h-1 w-1 rounded-full bg-ink/60" /> Lifetime updates</li>
              <li className="inline-flex items-center gap-1.5"><span className="h-1 w-1 rounded-full bg-ink/60" /> Secure checkout</li>
            </ul>
          </div>

          <div className="relative hidden lg:block" aria-hidden>
            <div className="grid grid-cols-2 gap-4">
              <div className="overflow-hidden rounded-2xl border border-ink/8 bg-white shadow-[0_24px_60px_-30px_rgba(10,10,10,0.35)] [transform:rotate(-2deg)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/products/aurora-saas-dashboard-ui-kit.svg" alt="" width={600} height={450} className="aspect-[4/3] w-full object-cover" loading="eager" />
              </div>
              <div className="mt-10 overflow-hidden rounded-2xl border border-ink/8 bg-white shadow-[0_24px_60px_-30px_rgba(10,10,10,0.35)] [transform:rotate(2deg)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/products/prompt-forge.svg" alt="" width={600} height={450} className="aspect-[4/3] w-full object-cover" loading="lazy" />
              </div>
              <div className="-mt-6 overflow-hidden rounded-2xl border border-ink/8 bg-white shadow-[0_24px_60px_-30px_rgba(10,10,10,0.35)] [transform:rotate(1.5deg)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/products/grotesk-variable-family.svg" alt="" width={600} height={450} className="aspect-[4/3] w-full object-cover" loading="lazy" />
              </div>
              <div className="mt-4 overflow-hidden rounded-2xl border border-ink/8 bg-white shadow-[0_24px_60px_-30px_rgba(10,10,10,0.35)] [transform:rotate(-1.5deg)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/products/golden-hour-luts.svg" alt="" width={600} height={450} className="aspect-[4/3] w-full object-cover" loading="lazy" />
              </div>
            </div>
            <div className="absolute -right-4 -top-6 h-16 w-16 rounded-full bg-ink/5 blur-xl" />
          </div>
        </div>
      </div>
    </section>
  );
}
