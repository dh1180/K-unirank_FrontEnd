export type SiteLocale = "ko" | "en" | "ja" | "zh";

export const UNIVERSITY_NAMES: Record<
  string,
  { en: string; ja: string; zh: string }
>;

export function translateUniversityName(name: string, locale: SiteLocale): string;
export function replaceUniversityNamesInText(text: string, locale: SiteLocale): string;
