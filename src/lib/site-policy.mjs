export const SITE_ORIGIN = "https://k-unirank.com";
export const SOCIAL_IMAGE = SITE_ORIGIN + "/brand/k-unirank.png";
export const GA_ID = "G-5WK14ZDHSP";
export const AD_CLIENT = "ca-pub-3862816878614020";
export const AD_SLOT = "8829169633";
export const AD_SLOT_MULTIPLEX = "8132544292";
export const AD_SLOT_RAIL = "8367834661";
export const AUTOMATED_ANALYTICS_UA_RE =
  /bot|crawler|spider|slurp|yeti|headlesschrome|phantomjs|puppeteer|playwright|selenium|adsbot|mediapartners|google-inspectiontool|googleother|google-safety|google-read-aloud|bingpreview|applebot|facebookexternalhit|meta-externalagent|twitterbot|slackbot|discordbot|kakaotalk-scrap|whatsapp|telegrambot|bytespider|gptbot|claudebot|oai-searchbot|perplexity|ahrefs|semrush|mj12bot|dotbot|petalbot|lighthouse|pagespeed|gtmetrix|pingdom|uptimerobot|datadog|curl|wget|python-requests|go-http-client/i;
export function isAutomatedAnalyticsClient(userAgent, webdriver = false) {
  const ua = typeof userAgent === "string" ? userAgent.trim() : "";
  return Boolean(webdriver || !ua || AUTOMATED_ANALYTICS_UA_RE.test(ua));
}
// Django's sitemap renders local calendar dates in TIME_ZONE=Asia/Seoul.
export function sitemapDate(value) {
  return new Date(new Date(value).getTime() + 9 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}
export function productionHost(host, mode = "auto") {
  return (
    mode !== "preview" &&
    ["k-unirank.com", "www.k-unirank.com"].includes(
      (host || "").toLowerCase().split(":")[0],
    )
  );
}
function stripLocale(path) {
  const match = (path || "/").match(/^\/(en|ja|zh)(\/.*)?$/);
  return match ? match[2] || "/" : path || "/";
}
export function privatePath(path) {
  const base = stripLocale(path);
  return (
    /^\/(api|api-docs|swagger-ui|swagger-ui.html|admin|mypage|health|accounts|login|oauth2|register|favorites|ai|result|support|sim)(\/|$)/.test(
      base,
    ) || /^\/vs\/.+/.test(base)
  );
}
export function legacyPath(path) {
  const base = stripLocale(path);
  if (/^\/admin\/?$/.test(base) || /^\/accounts\/(login|me)\/?$/.test(base)) return false;
  return (
    /^\/(accounts|support|result|static|admin)(\/|$)/.test(base) ||
    /^\/vs\/[^/]+\/submit\/?$/.test(base) ||
    /^\/api\/v1\/boards\/[^/]+\/(next|vote|ranking)\/?$/.test(base) ||
    base === "/admissions/results/" ||
    (base.startsWith("/ranking/") && base !== "/ranking/")
  );
}
export function pagePolicy(host, path, hasQuery, mode = "auto") {
  const production = productionHost(host, mode);
  const base = stripLocale(path);
  const index = production && !hasQuery && !privatePath(base);
  return {
    production,
    index,
    follow:
      production &&
      !/^\/(api|admin|mypage|accounts|login|register|favorites|result)(\/|$)/.test(base),
    canonical: SITE_ORIGIN + path,
  };
}
export function viewEvent(path) {
  const base = stripLocale(path);
  if (base === "/") return "admission_overview_view";
  if (base === "/admissions/compare/") return "admission_compare_view";
  if (base.startsWith("/ranking/")) return "ranking_view";
  if (base === "/admissions/ranking/") return "admission_ranking_view";
  if (base.startsWith("/universities/indicators/"))
    return "official_indicator_ranking_view";
  if (base === "/universities/") return "university_list_view";
  if (/^\/universities\/\d+\/$/.test(base)) return "university_view";
  if (
    base.startsWith("/admissions/university/") ||
    base.startsWith("/admissions/unit/")
  )
    return "admission_view";
  return null;
}
