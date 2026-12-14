import Script from "next/script";
import { Suspense } from "react";
import { headers } from "next/headers";
import { productionHost, GA_ID, AD_CLIENT } from "@/lib/site-policy.mjs";
import { AnalyticsEvents } from "@/components/AnalyticsEvents";

const BOT_UA_RE =
  /bot|crawler|spider|slurp|headlesschrome|phantomjs|puppeteer|playwright|selenium|adsbot|mediapartners|google-inspectiontool|googleother|google-safety|google-read-aloud|bingpreview|applebot|facebookexternalhit|meta-externalagent|twitterbot|slackbot|discordbot|kakaotalk-scrap|whatsapp|telegrambot|bytespider|gptbot|claudebot|oai-searchbot|perplexity|ahrefs|semrush|mj12bot|dotbot|petalbot|lighthouse|pagespeed|gtmetrix|pingdom|uptimerobot|datadog|curl|wget|python-requests|go-http-client/i;

export async function SiteServices({ isMainlandChina = false }: { isMainlandChina?: boolean }) {
  const headerList = await headers();
  const host = headerList.get("host");
  if (!productionHost(host, process.env.SITE_MODE)) return null;
  const ua = headerList.get("user-agent") ?? "";
  const skipAnalytics = !ua.trim() || BOT_UA_RE.test(ua);
  return (
    <>
      {!skipAnalytics && (
        <>
          <Script
            id="kunirank-ga-config"
            strategy="afterInteractive"
          >{`(function(){var automated=Boolean(navigator.webdriver||/HeadlessChrome/i.test(navigator.userAgent||''));if(automated){window['ga-disable-${GA_ID}']=true;window.kuniTrack=function(){};return;}window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};window.gtag('js',new Date());window.gtag('config','${GA_ID}');window.kuniTrack=function(name,params){if(name)window.gtag('event',name,params||{})};})();`}</Script>
          <Script
            id="kunirank-ga-loader"
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
          />
        </>
      )}
      {isMainlandChina ? (
        <Script
          id="kunirank-mgid-loader"
          src="https://jsc.mgid.com/site/1123738.js"
          strategy="afterInteractive"
        />
      ) : (
        <Script
          id="kunirank-adsense-loader"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CLIENT}`}
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      )}
      {!skipAnalytics && (
        <Suspense fallback={null}>
          <AnalyticsEvents />
        </Suspense>
      )}
    </>
  );
}
