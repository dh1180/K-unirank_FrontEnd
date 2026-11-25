import type { Metadata } from "next";
import type { SiteLocale } from "./i18n.d.mts";
export function buildHreflangAlternates(path: string): Record<string, string> | undefined;
export function pageMetadata(
  title: string,
  description: string,
  path: string,
  keywords?: string[],
  locale?: SiteLocale,
): Metadata;
