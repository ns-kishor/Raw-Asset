import type { MetadataRoute } from "next";
import { env } from "@/lib/env";
import { getAllPublicPaths } from "@/lib/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products, categories, collections } = await getAllPublicPaths();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${env.appUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${env.appUrl}/explore`, changeFrequency: "daily", priority: 0.9 },
    { url: `${env.appUrl}/categories`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${env.appUrl}/collections`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${env.appUrl}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${env.appUrl}/contact`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${env.appUrl}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${env.appUrl}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${env.appUrl}/refund-policy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${env.appUrl}/licenses`, changeFrequency: "yearly", priority: 0.2 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${env.appUrl}/categories/${category.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const collectionRoutes: MetadataRoute.Sitemap = collections.map((collection) => ({
    url: `${env.appUrl}/collections/${collection.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${env.appUrl}/product/${product.slug}`,
    lastModified: product.updatedAt,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  return [...staticRoutes, ...categoryRoutes, ...collectionRoutes, ...productRoutes];
}
