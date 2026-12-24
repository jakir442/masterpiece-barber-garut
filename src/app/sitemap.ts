import type { MetadataRoute } from "next";

const siteUrl = "https://masterpiece-barber-garut.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
