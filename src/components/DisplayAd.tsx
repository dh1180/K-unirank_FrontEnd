"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { AD_CLIENT, AD_SLOT, AD_SLOT_MULTIPLEX, productionHost } from "@/lib/site-policy.mjs";
import { requestDisplayAd } from "@/lib/ad-request.mjs";
import { AdsterraBanner } from "@/components/AdsterraBanner";

type AdVariant = "display" | "multiplex" | "infeed";

function resolveSlotConfig(variant: AdVariant): { slot: string; format: string; responsive: boolean } {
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
    const request = () => {
      requestDisplayAd(ad, (window.adsbygoogle ||= []));
    };
    const observer = new ResizeObserver(request);
    observer.observe(ad);
    request();
    return () => observer.disconnect();
  }, []);
  return (
    <aside className="display-ad" aria-label="광고">
      <ins
        ref={ref}
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={AD_CLIENT}
        data-ad-slot={slot}
        data-ad-format={format}
        {...(responsive ? { "data-full-width-responsive": "true" } : {})}
      />
    </aside>
  );
}
function ActiveAd({ variant = "display" }: { variant?: AdVariant }) {
  const path = usePathname(),
    params = useSearchParams();
  const [state, setState] = useState<{ enabled: boolean; isCn: boolean; isDesktop: boolean }>({
    enabled: false,
    isCn: false,
    isDesktop: false,
  });
  useEffect(() => {
    const update = () => {
      const enabled =
        productionHost(location.hostname) &&
        document.documentElement.dataset.siteProduction === "true";
      const isCn = document.documentElement.dataset.siteCn === "true";
      setState({ enabled, isCn, isDesktop: window.innerWidth >= 768 });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  if (!state.enabled) return null;
  const routeKey = `${variant}:${path}?${params.toString()}`;
  if (state.isCn) {
    return (
      <aside className="display-ad" aria-label="广告">
        <AdsterraBanner key={`${routeKey}:${state.isDesktop ? "d" : "m"}`} variant={state.isDesktop ? "728x90" : "300x250"} />
      </aside>
    );
  }
  return <AdSlot key={routeKey} variant={variant} />;
}
export function DisplayAd({ variant = "display" }: { variant?: AdVariant }) {
  return (
    <Suspense fallback={null}>
      <ActiveAd variant={variant} />
    </Suspense>
  );
}
