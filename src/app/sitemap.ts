import type { MetadataRoute } from "next";
import { navLinks, privacyLink, siteConfig } from "@/lib/constants";
import { products } from "@/lib/products";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...navLinks.map((link) => ({
      url: new URL(link.href, siteConfig.url).toString(),
      changeFrequency: "monthly" as const,
      priority: link.href === "/" ? 1 : 0.8,
    })),
    ...products.map((product) => ({
      url: new URL(`/our-products/${product.slug}`, siteConfig.url).toString(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: new URL(privacyLink.href, siteConfig.url).toString(), changeFrequency: "yearly", priority: 0.3 },
  ];
}
