export type SiteLocale = "ko" | "en" | "ja" | "zh";
export type IntlLocale = "en" | "ja" | "zh";

export const SUPPORTED_LOCALES: readonly SiteLocale[];

export const LOCALE_META: Record<
  SiteLocale,
  { htmlLang: string; ogLocale: string; hreflang: string; label: string; short: string }
>;

export function isCrawler(userAgent?: string): boolean;
export function normalizeLocale(value: unknown): SiteLocale | null;
export function stripLocalePrefix(pathname?: string): string;
export function isLocalizedSeoPath(pathname?: string): boolean;
export function localizePath(pathname?: string, locale?: SiteLocale): string;
export function localeFromCountry(countryCode?: string): SiteLocale | null;
export function localeFromAcceptLanguage(header?: string): SiteLocale | null;
export function detectLocale(input?: {
  pathname?: string;
  cookieLocale?: string | null;
  countryHeader?: string;
  acceptLanguage?: string;
  userAgent?: string;
}): SiteLocale;
export function extractCountryCode(headers: Headers): string;

export const NAV_COPY: Record<
  SiteLocale,
  {
    admissions: string;
    compare: string;
    universities: string;
    rankings: string;
    ai: string;
    vs: string;
    portfolio: string;
    mypage: string;
    login: string;
    admin: string;
    menuOpen: string;
    menuClose: string;
    footerTagline: string;
    footerDisclaimer1: string;
    footerDisclaimer2: string;
    footerBottom: string;
    footerContactLabel: string;
    privacy: string;
    terms: string;
  }
>;

export const LANDING_COPY: Record<
  IntlLocale,
  {
    seoTitle: string;
    seoDescription: string;
    eyebrow: string;
    heroTitle: string;
    heroEm: string;
    heroDesc: string;
    searchPlaceholder: string;
    searchButton: string;
    statsUnis: string;
    statsResults: string;
    statsSource: string;
    guideHeading: string;
    guideCards: Array<{ title: string; body: string }>;
    quickTitle: string;
    quickLinks: Array<{ href: string; title: string; desc: string }>;
    featuredTitle: string;
    featuredAll: string;
  }
>;

export const UI_PHRASES: Record<IntlLocale, Record<string, string>>;
