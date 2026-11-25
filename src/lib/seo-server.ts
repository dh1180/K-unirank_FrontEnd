import type { Metadata } from "next";
import { headers } from "next/headers";
import { normalizeLocale, type SiteLocale } from "@/lib/i18n.mjs";
import { pageMetadata } from "@/lib/seo.mjs";
import { translateText } from "@/lib/i18n-phrases.mjs";
import { translateUniversityName } from "@/lib/i18n-universities.mjs";
import dbFullRaw from "@/lib/i18n-db-full.json";

const DB_FULL = dbFullRaw as Record<string, Partial<Record<"en" | "ja" | "zh", string>>>;

export async function getRequestLocale(): Promise<SiteLocale> {
  const h = await headers();
  return normalizeLocale(h.get("x-site-locale")) ?? "ko";
}

export function translateServerText(text: string | null | undefined, locale: SiteLocale): string {
  if (!text) return "";
  if (locale === "ko") return text;
  const trimmed = text.trim();
  if (!trimmed) return text;
  const dbHit = DB_FULL[trimmed]?.[locale];
  if (dbHit) return dbHit;
  return translateText(trimmed, locale);
}

export function translateServerUniversity(name: string | null | undefined, locale: SiteLocale): string {
  if (!name) return "";
  if (locale === "ko") return name;
  return translateUniversityName(name, locale);
}

export type LocalizedMetaSpec = Record<
  SiteLocale,
  {
    title: string;
    description: string;
    keywords?: string[];
  }
>;

export async function localizedPageMetadata(
  spec: LocalizedMetaSpec,
  basePath: string,
): Promise<Metadata> {
  const locale = await getRequestLocale();
  const entry = spec[locale] ?? spec.ko;
  return pageMetadata(entry.title, entry.description, basePath, entry.keywords, locale);
}
