"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { AD_CLIENT, AD_SLOT, productionHost } from "@/lib/site-policy.mjs";
import { requestDisplayAd } from "@/lib/ad-request.mjs";

type AdVariant = "display" | "multiplex" | "infeed";

function resolveSlotConfig(variant: AdVariant): { slot: string; format: string } {
  if (variant === "multiplex" && process.env.NEXT_PUBLIC_AD_SLOT_MULTIPLEX) {
    return { slot: process.env.NEXT_PUBLIC_AD_SLOT_MULTIPLEX, format: "autorelaxed" };
  }
  if (variant === "infeed" && process.env.NEXT_PUBLIC_AD_SLOT_INFEED) {
    return { slot: process.env.NEXT_PUBLIC_AD_SLOT_INFEED, format: "fluid" };
  }
  return { slot: AD_SLOT, format: "auto" };
}

function AdSlot({ variant = "display" }: { variant?: AdVariant }) {
  const ref = useRef<HTMLModElement>(null);
  const { slot, format } = resolveSlotConfig(variant);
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
      <span>광고</span>
      <ins
        ref={ref}
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={AD_CLIENT}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
function ActiveAd({ variant = "display" }: { variant?: AdVariant }) {
  const path = usePathname(),
    params = useSearchParams();
  const [enabled, setEnabled] = useState(false);
  useEffect(
    () =>
      setEnabled(
        productionHost(location.hostname) &&
          document.documentElement.dataset.siteProduction === "true",
      ),
    [],
  );
  return enabled ? <AdSlot key={`${variant}:${path}?${params.toString()}`} variant={variant} /> : null;
}
export function DisplayAd({ variant = "display" }: { variant?: AdVariant }) {
  return (
    <Suspense fallback={null}>
      <ActiveAd variant={variant} />
    </Suspense>
  );
}
