"use client";

import { useState } from "react";

export type GalleryImage = { url: string; alt: string; isPrimary?: boolean };

export function ProductGallery({ images, name }: { images: GalleryImage[]; name: string }) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl border border-ink/8 bg-linen">
        <div className="aspect-[4/3]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={current?.url}
            src={current?.url}
            alt={current?.alt ?? name}
            width={1200}
            height={900}
            loading="eager"
            className="h-full w-full animate-fade-in object-cover"
          />
        </div>
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/60 backdrop-blur">
          {active === 0 ? "Cover" : `Preview ${active}`}
        </span>
      </div>

      {images.length > 1 ? (
        <div
          className="mt-3 flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Product previews"
        >
          {images.map((image, index) => (
            <button
              key={`${image.url}-${index}`}
              type="button"
              role="tab"
              aria-selected={active === index}
              aria-label={`Show preview ${index + 1}`}
              onClick={() => setActive(index)}
              className={`shrink-0 snap-start overflow-hidden rounded-xl border-2 transition-all duration-200 ${
                active === index
                  ? "border-ink"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.url}
                alt=""
                width={200}
                height={150}
                loading="lazy"
                className="h-14 w-20 object-cover sm:h-16 sm:w-24"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
