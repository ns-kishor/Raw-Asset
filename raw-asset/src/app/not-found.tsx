import Link from "next/link";
import { Compass, Search, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] items-center py-16">
      <div className="mx-auto max-w-xl text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-linen">
          <Compass className="h-6 w-6 text-ink/60" />
        </span>
        <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/40">
          404 · Page not found
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
          This page took a wrong turn.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink/55">
          The link may be outdated, or the page may have moved. Try searching the catalog or head
          back to the homepage.
        </p>
        <form action="/search" role="search" className="mx-auto mt-6 flex max-w-md items-center gap-1 rounded-xl border border-ink/10 bg-white p-1">
          <Search className="ml-2.5 h-4 w-4 text-ink/35" />
          <label htmlFor="notfound-search" className="sr-only">Search products</label>
          <input id="notfound-search" name="q" type="search" placeholder="Search assets…" className="h-10 w-full bg-transparent px-1 text-sm outline-none placeholder:text-ink/40" />
          <button type="submit" className="h-10 shrink-0 rounded-lg bg-ink px-4 text-sm font-medium text-white">
            Search
          </button>
        </form>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button href="/" variant="secondary">
            Back to homepage
          </Button>
          <Button href="/explore">
            Explore assets <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
        <p className="mt-6 text-xs text-ink/40">
          Need help? <Link href="/contact" className="underline underline-offset-2 hover:text-ink">Contact support</Link>.
        </p>
      </div>
    </div>
  );
}
