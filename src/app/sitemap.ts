import type { MetadataRoute } from "next";
import { SITE_ORIGIN, sitemapDate } from "@/lib/site-policy.mjs";
import { isLocalizedSeoPath, localizePath } from "@/lib/i18n.mjs";
export const dynamic = "force-dynamic";

const SITEMAP_TTL_MS = 3_600_000;
let cachedSitemap: MetadataRoute.Sitemap | null = null;
let cachedAt = 0;
let inflightSitemap: Promise<MetadataRoute.Sitemap> | null = null;

function shouldEmitLocalizedSitemapEntries(path: string): boolean {
  // Emit en/ja/zh entries for home, ranking/indicator pages, and university profile & admissions pages
  // (keeps total sitemap well under the 50,000 URL limit while covering all high-intent international queries).
  if (!isLocalizedSeoPath(path)) return false;
  if (path.startsWith("/admissions/unit/")) return false;
  return true;
}

function buildSitemapLanguages(basePath: string) {
  return {
    ko: `${SITE_ORIGIN}${localizePath(basePath, "ko")}`,
    en: `${SITE_ORIGIN}${localizePath(basePath, "en")}`,
    ja: `${SITE_ORIGIN}${localizePath(basePath, "ja")}`,
    "zh-Hans": `${SITE_ORIGIN}${localizePath(basePath, "zh")}`,
    "x-default": `${SITE_ORIGIN}${localizePath(basePath, "ko")}`,
  };
}

async function buildSitemap(): Promise<MetadataRoute.Sitemap> {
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

  const entries: MetadataRoute.Sitemap = [];
  const staticPaths: Array<{ path: string; changeFrequency: "daily" | "weekly"; priority: number }> = [
    { path: "/universities/foundations/", changeFrequency: "weekly", priority: 0.8 },
  ];
  for (const item of staticPaths) {
    const languages = buildSitemapLanguages(item.path);
    entries.push({
      url: SITE_ORIGIN + item.path,
      changeFrequency: item.changeFrequency,
      priority: item.priority,
      alternates: { languages },
    });
    for (const lang of ["en", "ja", "zh"] as const) {
      entries.push({
        url: `${SITE_ORIGIN}${localizePath(item.path, lang)}`,
        changeFrequency: item.changeFrequency,
        priority: 0.7,
        alternates: { languages },
      });
    }
  }
  for (const item of urls) {
    if (item.path === "/rankings/" || item.path === "/rankings") continue;
    const lastModified = item.lastModified ? sitemapDate(item.lastModified) : undefined;
    const localized = shouldEmitLocalizedSitemapEntries(item.path);
    const languages = localized ? buildSitemapLanguages(item.path) : undefined;
    entries.push({
      url: SITE_ORIGIN + item.path,
      lastModified,
      changeFrequency: item.changeFrequency,
      priority: item.priority,
      ...(languages ? { alternates: { languages } } : {}),
    });
    if (localized) {
      for (const lang of ["en", "ja", "zh"] as const) {
        entries.push({
          url: `${SITE_ORIGIN}${localizePath(item.path, lang)}`,
          lastModified,
          changeFrequency: item.changeFrequency,
          priority: item.path === "/" ? 0.9 : Math.max(0.5, Number((item.priority - 0.1).toFixed(1))),
          alternates: { languages },
        });
      }
    }
  }
  return entries;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = Date.now();
  if (cachedSitemap && now - cachedAt < SITEMAP_TTL_MS) {
    return cachedSitemap;
  }
  if (!inflightSitemap) {
    inflightSitemap = buildSitemap()
      .then((entries) => {
        cachedSitemap = entries;
        cachedAt = Date.now();
        return entries;
      })
      .finally(() => {
        inflightSitemap = null;
      });
  }
  return inflightSitemap;
}
