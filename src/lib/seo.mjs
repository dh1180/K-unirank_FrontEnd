import { SITE_ORIGIN } from "./site-policy.mjs";
import {
  LOCALE_META,
  isLocalizedSeoPath,
  localizePath,
  stripLocalePrefix,
} from "./i18n.mjs";

const OG_IMAGE_URL = `${SITE_ORIGIN}/og-k-unirank.png?v=20261218b`;

export function buildHreflangAlternates(path) {
  const basePath = stripLocalePrefix(path);
  if (!isLocalizedSeoPath(basePath)) return undefined;
  return {
    ko: localizePath(basePath, "ko"),
    en: localizePath(basePath, "en"),
    ja: localizePath(basePath, "ja"),
    "zh-Hans": localizePath(basePath, "zh"),
    "x-default": localizePath(basePath, "ko"),
  };
}

// Keep search snippets and link previews tied to the same visible page content.
export function pageMetadata(title, description, path, keywords, locale = "ko") {
  const safeLocale = LOCALE_META[locale] ? locale : "ko";
  const meta = LOCALE_META[safeLocale];
  const basePath = stripLocalePrefix(path);
  const localizedPath = localizePath(basePath, safeLocale);
  const fullTitle = `${title} | K-unirank`;
  // Naver recommends <=80 chars for Korean; English/Japanese/Chinese search engines allow longer snippets.
  const maxDescLen = safeLocale === "ko" ? 80 : safeLocale === "en" ? 160 : 120;
  const characters = Array.from(description);
  if (characters.length > maxDescLen) {
    const prefix = characters.slice(0, maxDescLen - 1).join("");
    const boundary = prefix.lastIndexOf(" ");
    description =
      (boundary >= Math.floor(maxDescLen * 0.5) ? prefix.slice(0, boundary) : prefix).trimEnd() +
      "…";
  }
  const languages = buildHreflangAlternates(basePath);
  const alternateLocale = Object.values(LOCALE_META)
    .map((m) => m.ogLocale)
    .filter((l) => l !== meta.ogLocale);
  return {
    title: localizedPath === "/" || /^\/(en|ja|zh)\/$/.test(localizedPath) ? { absolute: fullTitle } : title,
    description,
    ...(Array.isArray(keywords) && keywords.length ? { keywords } : {}),
    alternates: {
      canonical: localizedPath,
      ...(languages ? { languages } : {}),
    },
    openGraph: {
      type: "website",
      locale: meta.ogLocale,
      ...(languages ? { alternateLocale } : {}),
      siteName: "K-unirank",
      title: fullTitle,
      description,
      url: `${SITE_ORIGIN}${localizedPath}`,
      images: [
        {
          url: OG_IMAGE_URL,
          width: 1200,
          height: 630,
          type: "image/png",
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE_URL],
    },
  };
}
