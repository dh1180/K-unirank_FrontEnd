import { pageMetadata } from "@/lib/seo.mjs";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import localFont from "next/font/local";
import { headers } from "next/headers";
import { SiteServices } from "@/components/SiteServices";
import {
  AD_CLIENT,
  SITE_ORIGIN,
  SOCIAL_IMAGE,
  pagePolicy,
} from "@/lib/site-policy.mjs";
import "./globals.css";
import "./campus.css";
import "./styles/admissions.css";
import "./styles/directory.css";
import "./styles/ranking.css";
import "./styles/gradeai.css";
import "./styles/accounts.css";
import "./styles/companion.css";
import { Navigation, MobileDock } from "@/components/Navigation";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";
import { SideRailAds } from "@/components/SideRailAds";
import { AsyncNavigationEnhancer } from "@/components/AsyncNavigationEnhancer";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { LocaleRuntime } from "@/components/LocaleRuntime";
import {
  LOCALE_META,
  NAV_COPY,
  extractCountryCode,
  isCrawler,
  localizePath,
  normalizeLocale,
  type SiteLocale,
} from "@/lib/i18n.mjs";
import { buildHreflangAlternates } from "@/lib/seo.mjs";

const ORG_DESCRIPTION: Record<SiteLocale, string> = {
  ko: "대학 입결과 학과별 입시결과, 사용자 VS 기반 대학 선호도 랭킹을 제공하는 대학 정보 서비스",
  en: "Data platform providing official South Korean university admission cutoffs, tuition, employment indicators, and student preference rankings.",
  ja: "韓国大学の公式入試結果、学科別カット、学費・就職率、ユーザーVS選好度ランキングを提供する大学データプラットフォーム。",
  zh: "提供韩国大学官方录取分数线、专业录取结果、学费就业率与用户VS偏好度排名的高校数据平台。",
};

const pretendard = localFont({
  src: "../../public/fonts/PretendardVariable.woff2",
  variable: "--font-pretendard",
  weight: "100 900",
  display: "swap",
});

export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#2455D6" };

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const path = requestHeaders.get("x-site-path") || "/";
  const policy = pagePolicy(
    requestHeaders.get("host"),
    path,
    requestHeaders.get("x-site-query") === "1",
    process.env.SITE_MODE,
  );
  const languages = buildHreflangAlternates(path);
  return {
    metadataBase: new URL(SITE_ORIGIN),
    title: {
      default: "2026 대학 입결 검색 · 수시 등급컷·정시 백분위 비교 | K-unirank",
      template: "%s | K-unirank",
    },
    description:
      "2026 전국 대학 수시·정시 입결, 학과별 50%·70% 컷, 대학 순위와 내신 매칭을 비교하세요.",
    keywords: [
      "2026 대학 입결",
      "대학 입결 순위",
      "수시 등급컷",
      "정시 백분위",
      "내신 등급 대학 찾기",
      "4년제 입결 순위",
      "전문대 입결 순위",
      "대학 선호도 순위",
      "K-unirank",
    ],
    alternates: {
      canonical: path,
      ...(languages ? { languages } : {}),
    },
    icons: {
      icon: [
        { url: "/brand/k-unirank.svg?v=3", type: "image/svg+xml" },
        { url: "/favicon.ico?v=3", type: "image/x-icon", sizes: "16x16 32x32 48x48 64x64 256x256" },
        { url: "/brand/k-unirank.png?v=3", type: "image/png", sizes: "512x512" },
      ],
      shortcut: "/favicon.ico?v=3",
      apple: [{ url: "/apple-touch-icon.png?v=3", sizes: "180x180", type: "image/png" }],
    },
    openGraph: pageMetadata("2026 대학 입결 검색 · 수시 등급컷·정시 백분위", "2026 전국 대학·학과별 공개 입시결과와 대학 순위를 비교하세요.", path).openGraph,
    twitter: pageMetadata("2026 대학 입결 검색 · 수시 등급컷·정시 백분위", "2026 전국 대학·학과별 공개 입시결과와 대학 순위를 비교하세요.", path).twitter,
    other: { "google-adsense-account": AD_CLIENT },
    robots: {
      index: policy.index,
      follow: policy.follow,
      ...(policy.index
        ? {
            "max-snippet": -1,
            "max-image-preview": "large" as const,
            "max-video-preview": -1,
          }
        : {}),
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const requestHeaders = await headers();
  const locale = (normalizeLocale(requestHeaders.get("x-site-locale")) ?? "ko") as "ko" | "en" | "ja" | "zh";
  const localeMeta = LOCALE_META[locale];
  const copy = NAV_COPY[locale];
  const production = pagePolicy(
    requestHeaders.get("host"),
    "/",
    false,
    process.env.SITE_MODE,
  ).production;
  const isMainlandChina =
    extractCountryCode(requestHeaders) === "CN" &&
    !isCrawler(requestHeaders.get("user-agent") ?? "");
  return (
    <html
      lang={localeMeta.htmlLang}
      className={pretendard.variable}
      data-site-production={production ? "true" : "false"}
      data-site-locale={locale}
      data-site-cn={isMainlandChina ? "true" : "false"}
    >
      {locale === "ja" || locale === "zh" ? (
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link
            rel="stylesheet"
            href={
              locale === "ja"
                ? "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700;800&display=swap"
                : "https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700;800&display=swap"
            }
          />
        </head>
      ) : null}
      <body>
        <SiteServices isMainlandChina={isMainlandChina} />
        <AsyncNavigationEnhancer />
        <LocaleRuntime locale={locale} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "@id": `${SITE_ORIGIN}/#organization`,
              name: "K-unirank",
              url: SITE_ORIGIN,
              logo: {
                "@type": "ImageObject",
                url: SOCIAL_IMAGE,
                width: 512,
                height: 512,
              },
              inLanguage: localeMeta.htmlLang,
              description: ORG_DESCRIPTION[locale],
              contactPoint: {
                "@type": "ContactPoint",
                email: "support@k-unirank.com",
                contactType: "customer support",
                availableLanguage: ["ko", "en", "ja", "zh-Hans"],
              },
            }).replaceAll("<", "\\u003c"),
          }}
        />
        <a className="ku-skip" href="#main">
          {{ ko: "본문 바로가기", en: "Skip to content", ja: "本文へ", zh: "跳至正文" }[locale]}
        </a>
        <header className="site-header">
          <div className="shell header-inner">
            <Link prefetch={false} className="brand" href={locale === "ko" ? "/" : `/${locale}/`} aria-label="K-unirank">
              <span className="brand-mark" aria-hidden="true" />K-unirank
            </Link>
            <Navigation
              ai={process.env.AI_FRONTEND_ENABLED === "true"}
              member={process.env.MEMBER_FRONTEND_ENABLED === "true"}
              locale={locale}
            />
          </div>
          <MobileDock locale={locale} />
        </header>
        <div className="page-frame">
          <main id="main" className="main-content">{children}</main>
          <SideRailAds locale={locale} isMainlandChina={isMainlandChina} />
        </div>
        <ScrollToTopButton />
        <footer className="footer">
          <div className="shell footer-inner">
            <div>
              <Link prefetch={false} className="brand" href={locale === "ko" ? "/" : `/${locale}/`}>
                <span className="brand-mark small" aria-hidden="true" />K-unirank
              </Link>
              <p>{copy.footerTagline}</p>
              <div className="footer-lang-wrap">
                <LanguageSwitcher locale={locale} />
              </div>
            </div>
            <div>
              <div className="footer-links">
                <Link prefetch={false} href={localizePath("/", locale)}>{copy.admissions}</Link>
                <Link prefetch={false} href={localizePath("/admissions/compare/", locale)}>{copy.compare}</Link>
                <Link prefetch={false} href={localizePath("/universities/", locale)}>{copy.universities}</Link>
                <Link prefetch={false} href={localizePath("/admissions/ranking/", locale)}>{copy.rankings}</Link>
                {process.env.AI_FRONTEND_ENABLED==="true"&&<Link prefetch={false} href="/ai/">{copy.ai}</Link>}
                <Link prefetch={false} href={localizePath("/vs/", locale)}>{copy.vs}</Link>
                {process.env.MEMBER_FRONTEND_ENABLED==="true"&&<Link prefetch={false} href="/mypage/">{copy.mypage}</Link>}
                <Link prefetch={false} href={localizePath("/privacy/", locale)}>{copy.privacy}</Link>
                <Link prefetch={false} href={localizePath("/terms/", locale)}>{copy.terms}</Link>
              </div>
              <p>
                {copy.footerDisclaimer1}
                <br />
                {copy.footerDisclaimer2}
                <br />
                {copy.footerContactLabel}:{" "}
                <a href="mailto:support@k-unirank.com">support@k-unirank.com</a>
              </p>
            </div>
          </div>
          <div className="shell footer-bottom">
            <span>© K-unirank</span>
            <span className="preview-label">{copy.footerBottom}</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
