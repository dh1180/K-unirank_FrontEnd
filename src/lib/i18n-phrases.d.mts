import type { SiteLocale } from "./i18n-universities.mjs";

export const FULL_UI_PHRASES: Record<
  string,
  { en: string; ja: string; zh: string }
>;

export function translateText(raw: string, locale: SiteLocale): string;
