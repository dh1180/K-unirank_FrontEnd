import type { MetadataRoute } from "next";
import { SITE_ORIGIN, sitemapDate } from "@/lib/site-policy.mjs";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.API_INTERNAL_URL;
  if (!base) throw new Error("Sitemap API is not configured");
  const response = await fetch(new URL("/api/v1/seo/urls", base), {
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error("Sitemap API unavailable");
  const urls: Array<{
    path: string;
    lastModified: string | null;
    changeFrequency: "daily" | "weekly";
    priority: number;
  }> = await response.json();
  const baseEntries: MetadataRoute.Sitemap = urls.map((item) => ({
    url: SITE_ORIGIN + item.path,
    lastModified: item.lastModified ? sitemapDate(item.lastModified) : undefined,
    changeFrequency: item.changeFrequency,
    priority: item.priority,
    ...(item.path === "/"
      ? {
          alternates: {
            languages: {
              ko: `${SITE_ORIGIN}/`,
              en: `${SITE_ORIGIN}/en/`,
              ja: `${SITE_ORIGIN}/ja/`,
              "zh-Hans": `${SITE_ORIGIN}/zh/`,
              "x-default": `${SITE_ORIGIN}/`,
            },
          },
        }
      : {}),
  }));
  const intlEntries: MetadataRoute.Sitemap = (["en", "ja", "zh"] as const).map(
    (lang) => ({
      url: `${SITE_ORIGIN}/${lang}/`,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: {
        languages: {
          ko: `${SITE_ORIGIN}/`,
          en: `${SITE_ORIGIN}/en/`,
          ja: `${SITE_ORIGIN}/ja/`,
          "zh-Hans": `${SITE_ORIGIN}/zh/`,
          "x-default": `${SITE_ORIGIN}/`,
        },
      },
    }),
  );
  return [...baseEntries, ...intlEntries];
}
