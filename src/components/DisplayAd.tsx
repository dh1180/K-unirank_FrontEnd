"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { AD_CLIENT, AD_SLOT, AD_SLOT_MULTIPLEX, productionHost } from "@/lib/site-policy.mjs";
import { watchDisplayAd } from "@/lib/ad-request.mjs";
import { MgidWidget } from "@/components/MgidWidget";

type AdVariant = "display" | "multiplex" | "infeed" | "horizontal";

function resolveSlotConfig(variant: AdVariant): { slot: string; format?: string; responsive: boolean } {
  // Use the display slot with explicit responsive dimensions instead of auto sizing.
  if (variant === "horizontal") return { slot: AD_SLOT, responsive: false };
  if (variant === "multiplex") {
    return {
      slot: process.env.NEXT_PUBLIC_AD_SLOT_MULTIPLEX || AD_SLOT_MULTIPLEX,
      format: "autorelaxed",
      responsive: false,
    };
  }
  if (variant === "infeed" && process.env.NEXT_PUBLIC_AD_SLOT_INFEED) {
    return { slot: process.env.NEXT_PUBLIC_AD_SLOT_INFEED, format: "fluid", responsive: true };
  }
  return { slot: AD_SLOT, format: "auto", responsive: true };
}

function AdSlot({ variant = "display" }: { variant?: AdVariant }) {
  const ref = useRef<HTMLModElement>(null);
  const { slot, format, responsive } = resolveSlotConfig(variant);
  useEffect(() => {
    const ad = ref.current;
    if (!ad) return;
    return watchDisplayAd(ad, (window.adsbygoogle ||= []));
  }, []);
  return (
    <aside className="display-ad" aria-label="광고">
      <ins
        ref={ref}
        className="adsbygoogle"
        style={variant === "horizontal"
          ? { display: "block", width: "100%", height: "var(--ku-banner-height)" }
          : { display: "block" }}
        data-ad-client={AD_CLIENT}
        data-ad-slot={slot}
        data-ad-format={format}
        {...(responsive ? { "data-full-width-responsive": "true" } : {})}
      />
    </aside>
  );
}
function BannerSpace() {
  return <div className="ku-banner-space" aria-hidden="true" />;
}

function ActiveAd({ variant = "display" }: { variant?: AdVariant }) {
  const path = usePathname(),
    params = useSearchParams();
  const [state, setState] = useState<{ enabled: boolean; isCn: boolean }>({
    enabled: false,
    isCn: false,
  });
  useEffect(() => {
    const update = () => {
      const enabled =
        productionHost(location.hostname) &&
        document.documentElement.dataset.siteProduction === "true";
      const isCn = document.documentElement.dataset.siteCn === "true";
      setState({ enabled, isCn });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  if (!state.enabled) return variant === "horizontal" ? <BannerSpace /> : null;
  // Keep the banner mounted when users adjust search filters or paginate.
  const routeKey = variant === "horizontal" ? path : `${variant}:${path}?${params.toString()}`;
  if (state.isCn) {
    // The in-article widget is not a horizontal banner.
    if (variant === "horizontal") return null;
    return (
      <aside className="display-ad" aria-label="广告">
        <MgidWidget key={routeKey} variant="inArticle" />
      </aside>
    );
  }
  return <AdSlot key={routeKey} variant={variant} />;
}
export function DisplayAd({ variant = "display" }: { variant?: AdVariant }) {
  const ad = (
    <Suspense fallback={variant === "horizontal" ? <BannerSpace /> : null}>
      <ActiveAd variant={variant} />
    </Suspense>
  );
  return variant === "horizontal" ? <div className="ku-search-banner">{ad}</div> : ad;
}
