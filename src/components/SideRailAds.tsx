"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { AD_CLIENT, AD_SLOT_RAIL, productionHost } from "@/lib/site-policy.mjs";
import { requestDisplayAd } from "@/lib/ad-request.mjs";
import { localizePath, stripLocalePrefix, type SiteLocale } from "@/lib/i18n.mjs";
import { MgidWidget } from "@/components/MgidWidget";

const EXCLUDED_PREFIXES = [
  "/admin",
  "/mypage",
  "/login",
  "/register",
  "/ai",
  "/favorites",
  "/privacy",
  "/terms",
  "/accounts",
];

const RAIL_COPY: Record<
  SiteLocale,
  {
    asideAria: string;
    navAria: string;
    heading: string;
    adAria: string;
    links: Array<{ label: string; href: string }>;
  }
> = {
  ko: {
    asideAria: "빠른 입결 탐색 및 광고",
    navAria: "빠른 입결 바로가기",
    heading: "빠른 입결 탐색",
    adAria: "사이드바 광고",
    links: [
      { label: "4년제 수시 등급컷 순위", href: "/admissions/ranking/?kind=four&phase=SUSI" },
      { label: "4년제 정시 백분위 순위", href: "/admissions/ranking/?kind=four&phase=JEONGSI" },
      { label: "전문대 수시 순위", href: "/admissions/ranking/?kind=college&phase=SUSI" },
      { label: "전문대 정시 순위", href: "/admissions/ranking/?kind=college&phase=JEONGSI" },
      { label: "내 점수로 학과 찾기", href: "/admissions/compare/" },
      { label: "전체 대학 선호도 순위", href: "/ranking/?kind=all" },
      { label: "대학 1:1 선호도 투표", href: "/vs/" },
    ],
  },
  en: {
    asideAria: "Quick admissions links and ad",
    navAria: "Quick admissions shortcuts",
    heading: "Quick Cutoffs",
    adAria: "Sidebar advertisement",
    links: [
      { label: "4-Year Susi GPA Rankings", href: "/admissions/ranking/?kind=four&phase=SUSI" },
      { label: "4-Year Jeongsi CSAT Rankings", href: "/admissions/ranking/?kind=four&phase=JEONGSI" },
      { label: "College Susi Rankings", href: "/admissions/ranking/?kind=college&phase=SUSI" },
      { label: "College Jeongsi Rankings", href: "/admissions/ranking/?kind=college&phase=JEONGSI" },
      { label: "Find Majors by Grade", href: "/admissions/compare/" },
      { label: "University Preference Ranking", href: "/ranking/?kind=all" },
      { label: "University 1:1 VS Vote", href: "/vs/" },
    ],
  },
  ja: {
    asideAria: "クイック入試リンク・広告",
    navAria: "クイック入試ショートカット",
    heading: "クイック入試検索",
    adAria: "サイドバー広告",
    links: [
      { label: "4年制 随時等級カット順位", href: "/admissions/ranking/?kind=four&phase=SUSI" },
      { label: "4年制 定時百分位順位", href: "/admissions/ranking/?kind=four&phase=JEONGSI" },
      { label: "専門大 随時順位", href: "/admissions/ranking/?kind=college&phase=SUSI" },
      { label: "専門大 定時順位", href: "/admissions/ranking/?kind=college&phase=JEONGSI" },
      { label: "自分の成績で学科検索", href: "/admissions/compare/" },
      { label: "全大学 選好度ランキング", href: "/ranking/?kind=all" },
      { label: "大学 1:1 選好度投票", href: "/vs/" },
    ],
  },
  zh: {
    asideAria: "快捷录取入口与广告",
    navAria: "快捷录取导航",
    heading: "快速查录取线",
    adAria: "侧边栏广告",
    links: [
      { label: "四年制随时等级线排名", href: "/admissions/ranking/?kind=four&phase=SUSI" },
      { label: "四年制定时百分位排名", href: "/admissions/ranking/?kind=four&phase=JEONGSI" },
      { label: "专科随时排名", href: "/admissions/ranking/?kind=college&phase=SUSI" },
      { label: "专科定时排名", href: "/admissions/ranking/?kind=college&phase=JEONGSI" },
      { label: "按成绩匹配专业", href: "/admissions/compare/" },
      { label: "韩国大学偏好度总榜", href: "/ranking/?kind=all" },
      { label: "大学 1:1 偏好度投票", href: "/vs/" },
    ],
  },
};

function localizeHrefWithQuery(href: string, locale: SiteLocale) {
  const [base, query] = href.split("?");
  const localized = localizePath(base, locale);
  return query ? `${localized}?${query}` : localized;
}

function RailAdUnit({ isMainlandChina }: { isMainlandChina: boolean }) {
  const ref = useRef<HTMLModElement>(null);
  const slot = process.env.NEXT_PUBLIC_AD_SLOT_RAIL || AD_SLOT_RAIL;
  const [enabled, setEnabled] = useState(false);
  const [isCn, setIsCn] = useState(isMainlandChina);

  useEffect(() => {
    const check = () => {
      const isProd =
        productionHost(location.hostname) &&
        document.documentElement.dataset.siteProduction === "true";
      setEnabled(isProd && window.innerWidth >= 1360);
      setIsCn(isMainlandChina || document.documentElement.dataset.siteCn === "true");
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [isMainlandChina]);

  useEffect(() => {
    if (!enabled || isCn) return;
    const ad = ref.current;
    if (!ad) return;
    const request = () => {
      requestDisplayAd(ad, (window.adsbygoogle ||= []));
    };
    const observer = new ResizeObserver(request);
    observer.observe(ad);
    request();
    return () => observer.disconnect();
  }, [enabled, isCn]);

  if (!enabled) return null;

  if (isCn) {
    return (
      <div className="side-rail-ad-box" aria-label="侧边栏广告">
        <MgidWidget variant="sidebar" />
      </div>
    );
  }

  return (
    <div className="side-rail-ad-box" aria-label="사이드바 광고">
      <ins
        ref={ref}
        className="adsbygoogle"
        style={{ display: "block", width: "300px", height: "600px" }}
        data-ad-client={AD_CLIENT}
        data-ad-slot={slot}
        data-ad-format="vertical"
        data-full-width-responsive="false"
      />
    </div>
  );
}

function ActiveRightRail({ locale, isMainlandChina }: { locale: SiteLocale; isMainlandChina: boolean }) {
  const rawPath = usePathname() || "/";
  const path = stripLocalePrefix(rawPath);
  const params = useSearchParams();
  const isExcluded = EXCLUDED_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );

  if (isExcluded) return null;
  const routeKey = `${rawPath}?${params.toString()}`;
  const copy = RAIL_COPY[locale] ?? RAIL_COPY.ko;

  return (
    <aside className="side-rail-column" aria-label={copy.asideAria}>
      <nav className="side-rail-card" aria-label={copy.navAria}>
        <div className="side-rail-card-head">
          <strong>{copy.heading}</strong>
          <span>2026</span>
        </div>
        <ul className="side-rail-links">
          {copy.links.map((item) => (
            <li key={item.href}>
              <Link href={localizeHrefWithQuery(item.href, locale)}>
                <span>{item.label}</span>
                <span className="side-rail-arrow" aria-hidden="true">›</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <RailAdUnit key={routeKey} isMainlandChina={isMainlandChina} />
    </aside>
  );
}

export function SideRailAds({
  locale = "ko",
  isMainlandChina = false,
}: {
  locale?: SiteLocale;
  isMainlandChina?: boolean;
}) {
  return (
    <Suspense fallback={null}>
      <ActiveRightRail locale={locale} isMainlandChina={isMainlandChina} />
    </Suspense>
  );
}
