import Script from "next/script";
import { Suspense } from "react";
import { headers } from "next/headers";
import {
  AUTOMATED_ANALYTICS_UA_RE,
  GA_ID,
  productionHost,
} from "@/lib/site-policy.mjs";
import { DisplayAdScript } from "@/components/DisplayAdScript";
import { AnalyticsEvents } from "@/components/AnalyticsEvents";

// Keep SSR HTML identical across bots and human visitors so edge HTML caches
// (Cloudflare Cache Rules) never poison cached responses with GA4-less HTML.
// Bot/crawler/automation filtering runs exclusively on the client before gtag loads.
const GA_BOOTSTRAP_SCRIPT = `(function(){var ua=navigator.userAgent||'';var automated=Boolean(navigator.webdriver||!ua.trim()||${AUTOMATED_ANALYTICS_UA_RE.toString()}.test(ua));if(automated){window['ga-disable-${GA_ID}']=true;window.kuniTrack=function(){};return;}window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};window.gtag('js',new Date());window.gtag('config','${GA_ID}');window.kuniTrack=function(name,params){if(name)window.gtag('event',name,params||{})};if(!document.getElementById('kunirank-ga-loader')){var s=document.createElement('script');s.id='kunirank-ga-loader';s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${GA_ID}';document.head.appendChild(s);}})();`;

export async function SiteServices({ isMainlandChina = false }: { isMainlandChina?: boolean }) {
  const headerList = await headers();
  const host = headerList.get("host");
  if (!productionHost(host, process.env.SITE_MODE)) return null;
  return (
    <>
      <Script id="kunirank-ga-config" strategy="afterInteractive">
        {GA_BOOTSTRAP_SCRIPT}
      </Script>
      {isMainlandChina ? (
        <Script
          id="kunirank-mgid-loader"
          src="https://jsc.mgid.com/site/1123738.js"
          strategy="afterInteractive"
        />
      ) : (
        <DisplayAdScript />
      )}
      <Suspense fallback={null}>
        <AnalyticsEvents />
      </Suspense>
    </>
  );
}
