import type { Metadata } from "next";
import { env } from "./env";

type BuildInput = {
  title: string;
  description: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
  type?: "website" | "article";
};

function absolute(path = "/"): string {
  return `${env.appUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildMetadata(input: BuildInput): Metadata {
  const title = input.title.includes(env.appName) ? input.title : `${input.title} · ${env.appName}`;
  const url = absolute(input.path ?? "/");
  return {
    title,
    description: input.description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: input.description,
      url,
      siteName: env.appName,
      type: input.type ?? "website",
      images: [{ url: input.image ? absolute(input.image) : absolute("/og.png"), width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: input.description,
      images: [input.image ? absolute(input.image) : absolute("/og.png")],
    },
    ...(input.noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: env.appName,
    url: env.appUrl,
    logo: absolute("/logo-mark.svg"),
    email: env.supportEmail,
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: env.appName,
    url: env.appUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${env.appUrl}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}

export function productJsonLd(product: {
  name: string;
  description: string;
  slug: string;
  image: string;
  price: number;
  originalPrice: number | null;
  ratingAvg: number;
  ratingCount: number;
  categoryName: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: absolute(product.image),
    category: product.categoryName,
    brand: { "@type": "Brand", name: env.appName },
    offers: {
      "@type": "Offer",
      url: absolute(`/product/${product.slug}`),
      priceCurrency: "USD",
      price: (product.price / 100).toFixed(2),
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      ...(product.originalPrice
        ? { priceSpecification: { "@type": "PriceSpecification", price: (product.price / 100).toFixed(2) } }
        : {}),
    },
    aggregateRating:
      product.ratingCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: product.ratingAvg.toFixed(1),
            reviewCount: product.ratingCount,
            bestRating: 5,
            worstRating: 1,
          }
        : undefined,
  };
}

export function collectionJsonLd(collection: { name: string; description: string; slug: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: collection.name,
    description: collection.description,
    url: absolute(`/collections/${collection.slug}`),
  };
}
