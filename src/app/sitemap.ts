import type { MetadataRoute } from "next";
import { CASE_STUDIES } from "@/data/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL || "https://portfolio.vercel.app";
  return [
    {
      url: base,
      priority: 1.0,
      changeFrequency: "monthly",
    },
    ...CASE_STUDIES.map((s) => ({
      url: `${base}/work/${s.slug}`,
      priority: 0.8,
      changeFrequency: "monthly" as const,
    })),
  ];
}
