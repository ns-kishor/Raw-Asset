import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function CtaBand({
  title = "Find the right assets. Build something great.",
  description = "Explore the full catalog of premium digital assets. Buy once, download instantly, and keep access forever.",
  cta = { label: "Explore All Assets", href: "/explore" },
}: {
  title?: string;
  description?: string;
  cta?: { label: string; href: string };
}) {
  return (
    <section className="container-page mt-20">
      <div className="relative overflow-hidden rounded-[2rem] bg-linen px-6 py-14 text-center sm:px-10 lg:py-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-70 [background-image:linear-gradient(rgba(10,10,10,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(10,10,10,0.04)_1px,transparent_1px)] [background-size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
        />
        <div className="relative mx-auto max-w-2xl">
          <h2 className="text-balance text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">{title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink/60 sm:text-[15px]">{description}</p>
          <Link
            href={cta.href}
            className="group mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-ink px-6 text-sm font-medium text-white transition-colors hover:bg-ink/88"
          >
            {cta.label}
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
