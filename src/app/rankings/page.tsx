import { permanentRedirect } from "next/navigation";
import { getRequestLocale } from "@/lib/seo-server";
import { localizePath } from "@/lib/i18n.mjs";

// Keep shared links and localized bookmarks working after retiring the rankings hub.
export default async function RankingsRedirect({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [locale, params] = await Promise.all([getRequestLocale(), searchParams]);
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) value.forEach((item) => query.append(key, item));
    else if (value !== undefined) query.set(key, value);
  }
  const path = localizePath("/admissions/ranking/", locale);
  permanentRedirect(query.size ? `${path}?${query}` : path);
}
