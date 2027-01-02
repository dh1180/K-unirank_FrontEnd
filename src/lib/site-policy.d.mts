export const SITE_ORIGIN: string;
export const SOCIAL_IMAGE: string;
export const GA_ID: string;
export const AD_CLIENT: string;
export const AD_SLOT: string;
export const AD_SLOT_MULTIPLEX: string;
export const AD_SLOT_RAIL: string;
export const AUTOMATED_ANALYTICS_UA_RE: RegExp;
export function isAutomatedAnalyticsClient(
  userAgent?: string | null,
  webdriver?: boolean,
): boolean;
export function sitemapDate(value: string): string;
export function productionHost(host: string | null, mode?: string): boolean;
export function privatePath(path: string): boolean;
export function legacyPath(path: string): boolean;
export function pagePolicy(
  host: string | null,
  path: string,
  hasQuery: boolean,
  mode?: string,
): { production: boolean; index: boolean; follow: boolean; canonical: string };
export function viewEvent(path: string): string | null;
