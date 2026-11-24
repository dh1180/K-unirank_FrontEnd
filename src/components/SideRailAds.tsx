"use client";
import { Suspense, useEffect, useRef, useState } from "react";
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

function RailSlot({ side }: { side: "left" | "right" }) {
  const ref = useRef<HTMLModElement>(null);
  const slot = process.env.NEXT_PUBLIC_AD_SLOT_RAIL || AD_SLOT_RAIL;
  useEffect(() => {
    const ad = ref.current;
    if (!ad) return;
    const request = () => {
      requestDisplayAd(ad, (window.adsbygoogle ||= []));
    };
    const observer = new ResizeObserver(request);
    observer.observe(ad);
    request();
    return () => observer.disconnect();
  }, []);

  return (
    <aside
      className={`side-rail-ad side-rail-${side}`}
      aria-label={side === "left" ? "좌측 사이드 광고" : "우측 사이드 광고"}
    >
      <span>광고</span>
      <ins
        ref={ref}
        className="adsbygoogle"
        style={{ display: "block", width: "160px", height: "600px" }}
        data-ad-client={AD_CLIENT}
        data-ad-slot={slot}
        data-ad-format="vertical"
        data-full-width-responsive="false"
      />
    </aside>
  );
}

function ActiveRails() {
  const path = usePathname() || "/";
  const params = useSearchParams();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const check = () => {
      const isProd =
        productionHost(location.hostname) &&
        document.documentElement.dataset.siteProduction === "true";
      const isExcluded = EXCLUDED_PREFIXES.some(
        (prefix) => path === prefix || path.startsWith(`${prefix}/`),
      );
      setVisible(isProd && !isExcluded && window.innerWidth >= 1620);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [path]);

  if (!visible) return null;
  const routeKey = `${path}?${params.toString()}`;
  return (
    <>
      <RailSlot key={`left:${routeKey}`} side="left" />
      <RailSlot key={`right:${routeKey}`} side="right" />
    </>
  );
}

export function SideRailAds() {
  return (
    <Suspense fallback={null}>
      <ActiveRails />
    </Suspense>
  );
}
