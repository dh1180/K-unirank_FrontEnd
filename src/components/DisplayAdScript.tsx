"use client";
import Script from "next/script";
import { AD_CLIENT } from "@/lib/site-policy.mjs";

export function DisplayAdScript() {
  return (
    <Script
      id="kunirank-adsense-loader"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CLIENT}`}
      crossOrigin="anonymous"
      strategy="afterInteractive"
      onError={() => { document.documentElement.dataset.adLoaderFailed = "true"; }}
      onReady={() => { delete document.documentElement.dataset.adLoaderFailed; }}
    />
  );
}
