"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { AD_CLIENT, AD_SLOT_RAIL, productionHost } from "@/lib/site-policy.mjs";
import { requestDisplayAd } from "@/lib/ad-request.mjs";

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

const QUICK_LINKS = [
  {
    label: "4년제 수시 등급컷 순위",
    href: "/admissions/ranking/?school_type=university&admission_category=susi",
  },
  {
    label: "4년제 정시 백분위 순위",
    href: "/admissions/ranking/?school_type=university&admission_category=jeongsi",
  },
  {
    label: "전문대 수시·정시 순위",
    href: "/admissions/ranking/?school_type=college&admission_category=susi",
  },
  {
    label: "내 점수로 학과 찾기",
    href: "/admissions/compare/",
  },
  {
    label: "전체 대학 선호도 순위",
    href: "/ranking/",
  },
  {
    label: "대학 1:1 선호도 투표",
    href: "/vs/",
  },
];

function RailAdUnit() {
  const ref = useRef<HTMLModElement>(null);
  const slot = process.env.NEXT_PUBLIC_AD_SLOT_RAIL || AD_SLOT_RAIL;
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const check = () => {
      const isProd =
        productionHost(location.hostname) &&
        document.documentElement.dataset.siteProduction === "true";
      setEnabled(isProd && window.innerWidth >= 1360);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const ad = ref.current;
    if (!ad) return;
    const request = () => {
      requestDisplayAd(ad, (window.adsbygoogle ||= []));
    };
    const observer = new ResizeObserver(request);
    observer.observe(ad);
    request();
    return () => observer.disconnect();
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="side-rail-ad-box" aria-label="사이드바 광고">
      <span className="side-rail-ad-label">광고</span>
      <ins
        ref={ref}
        className="adsbygoogle"
        style={{ display: "block", width: "160px", height: "600px" }}
        data-ad-client={AD_CLIENT}
        data-ad-slot={slot}
        data-ad-format="vertical"
        data-full-width-responsive="false"
      />
    </div>
  );
}

function ActiveRightRail() {
  const path = usePathname() || "/";
  const params = useSearchParams();
  const isExcluded = EXCLUDED_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );

  if (isExcluded) return null;
  const routeKey = `${path}?${params.toString()}`;

  return (
    <aside className="side-rail-column" aria-label="빠른 입결 탐색 및 광고">
      <div className="side-rail-sticky">
        <nav className="side-rail-card" aria-label="빠른 입결 바로가기">
          <div className="side-rail-card-head">
            <strong>빠른 입결 탐색</strong>
            <span>2026</span>
          </div>
          <ul className="side-rail-links">
            {QUICK_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>
                  <span>{item.label}</span>
                  <span className="side-rail-arrow" aria-hidden="true">›</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <RailAdUnit key={routeKey} />
      </div>
    </aside>
  );
}

export function SideRailAds() {
  return (
    <Suspense fallback={null}>
      <ActiveRightRail />
    </Suspense>
  );
}
