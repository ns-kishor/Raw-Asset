"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

const HERO_BANNERS = [
  {
    badge: "Featured UI Kit",
    title: "Aurora SaaS Dashboard",
    subtitle: "120+ dark & light Figma screens, charts and responsive design tokens.",
    price: "$49",
    href: "/product/aurora-saas-dashboard-ui-kit",
    image: "/products/aurora-saas-dashboard-ui-kit.svg",
  },
  {
    badge: "AI & Automation",
    title: "Prompt Forge Library",
    subtitle: "Curated workflows and structured prompts for design, code and marketing.",
    price: "$29",
    href: "/product/prompt-forge",
    image: "/products/prompt-forge.svg",
  },
  {
    badge: "Typography",
    title: "Grotesk Variable Family",
    subtitle: "A versatile geometric sans with full weights, italics and tabular figures.",
    price: "$39",
    href: "/product/grotesk-variable-family",
    image: "/products/grotesk-variable-family.svg",
  },
  {
    badge: "Color Grading",
    title: "Golden Hour LUTs",
    subtitle: "24 cinematic film-inspired color presets for video and photo workflows.",
    price: "$24",
    href: "/product/golden-hour-luts",
    image: "/products/golden-hour-luts.svg",
  },
];

export function Hero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % HERO_BANNERS.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, [paused]);

  const current = HERO_BANNERS[active];

  return (
    <section
      className="relative w-full overflow-hidden bg-ink"
      aria-label="Featured product banners"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative h-[calc(100dvh-64px)] min-h-[420px] max-h-[760px] w-full lg:h-[calc(100dvh-72px)]">
        {/* Full-screen banner image */}
        <Link href={current.href} className="group block h-full w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.image}
            alt={current.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            loading="eager"
          />

          {/* Subtle gradient scrim for legibility */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-black/10" />

          {/* Minimal product banner caption */}
          <div className="container-page absolute inset-x-0 bottom-0 flex flex-col justify-end pb-14 pt-8 sm:pb-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-xl text-white">
                <div className="mb-2.5 flex items-center gap-2">
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-md">
                    {current.badge}
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-ink">
                    {current.price}
                  </span>
                </div>
                <h1 className="text-2xl font-semibold tracking-[-0.02em] sm:text-4xl lg:text-5xl">
                  {current.title}
                </h1>
                <p className="mt-2 text-sm text-white/80 sm:text-base">
                  {current.subtitle}
                </p>
              </div>
              <span className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-ink shadow-lg transition-transform duration-200 group-hover:translate-x-0.5">
                View product
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </div>
        </Link>

        {/* Left / Right Arrow Controls */}
        <button
          type="button"
          onClick={() => setActive((prev) => (prev - 1 + HERO_BANNERS.length) % HERO_BANNERS.length)}
          aria-label="Previous banner"
          className="absolute left-4 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition-colors hover:bg-black/55 sm:left-6"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => setActive((prev) => (prev + 1) % HERO_BANNERS.length)}
          aria-label="Next banner"
          className="absolute right-4 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition-colors hover:bg-black/55 sm:right-6"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Dot Indicators */}
        <div
          className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2"
          role="tablist"
          aria-label="Hero product banners"
        >
          {HERO_BANNERS.map((banner, index) => (
            <button
              key={banner.title}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-label={`Show banner: ${banner.title}`}
              onClick={() => setActive(index)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === active ? "w-8 bg-white" : "w-2 bg-white/45 hover:bg-white/75"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
