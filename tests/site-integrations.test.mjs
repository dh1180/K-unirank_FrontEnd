import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import {
  productionHost,
  pagePolicy,
  legacyPath,
  viewEvent,
  GA_ID,
  AD_CLIENT,
  AD_SLOT,
  sitemapDate,
  AUTOMATED_ANALYTICS_UA_RE,
  isAutomatedAnalyticsClient,
} from "../src/lib/site-policy.mjs";
test("sitemap dates retain Django's Korean calendar day across UTC midnight",()=>{
  assert.equal(sitemapDate("2026-08-09T17:46:13.778168Z"),"2026-08-10");
  assert.equal(sitemapDate("2026-08-08T08:41:03.713213Z"),"2026-08-08");
});
import { requestDisplayAd, watchDisplayAd } from "../src/lib/ad-request.mjs";
test("existing Google identities and ads.txt remain in the same account", () => {
  assert.equal(GA_ID, "G-5WK14ZDHSP");
  assert.equal(AD_CLIENT, "ca-pub-3862816878614020");
  assert.equal(AD_SLOT, "8829169633");
  const adsTxt = readFileSync(new URL("../public/ads.txt", import.meta.url), "utf8");
  assert.ok(adsTxt.includes("google.com, pub-3862816878614020, DIRECT, f08c47fec0942fa0"));
  assert.ok(adsTxt.includes("mgid.com, 1002735, DIRECT, d4c29acad76ce94f"));
  assert.ok(
    readFileSync(new URL("../public/brand/k-unirank.png", import.meta.url))
      .subarray(0, 8)
      .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
  );
});
test("preview and spoofed hosts cannot pollute production ads or metrics", () => {
  for (const host of [
    "localhost:3000",
    "frontend-production-86dd.up.railway.app",
    "k-unirank.com.attacker.test",
    null,
  ])
    assert.equal(productionHost(host), false);
  assert.equal(productionHost("www.k-unirank.com"), true);
  assert.equal(productionHost("k-unirank.com", "preview"), false);
  assert.equal(
    pagePolicy("k-unirank.com", "/universities/367/", false).index,
    true,
  );
  assert.equal(
    pagePolicy("k-unirank.com", "/universities/367/", true).index,
    false,
  );
  assert.equal(
    pagePolicy("k-unirank.com", "/accounts/signup/", false).index,
    false,
  );
  assert.equal(pagePolicy("preview.test", "/", false).follow, false);
});
test("legacy URL compatibility covers existing accounts, votes, results and assets", () => {
  for (const path of [
    "/vs/overall/submit/",
    "/accounts/signup/",
    "/support/",
    "/result/123/",
    "/static/css/app.css",
    "/admissions/results/",
    "/api/v1/boards/overall/vote/",
  ])
    assert.equal(legacyPath(path), true);
  for (const path of [
    "/universities/367/",
    "/accounts/me/",
    "/accounts/login/",
    "/admin/",
    "/mypage/",
    "/api/vs/vote/",
    "/unknown/",
    "//attacker.test/",
  ])
    assert.equal(legacyPath(path), false);
  assert.equal(viewEvent("/admissions/compare/"), "admission_compare_view");
  assert.equal(viewEvent("/zh/admissions/ranking/"), "admission_ranking_view");
});
test("ad requests wait for layout and never duplicate on resize or StrictMode", () => {
  let width = 0;
  const ad = { dataset: {}, getBoundingClientRect: () => ({ width }) };
  const queue = [];
  assert.equal(requestDisplayAd(ad, queue), false);
  width = 320;
  assert.equal(requestDisplayAd(ad, queue), true);
  assert.equal(requestDisplayAd(ad, queue), false);
  assert.equal(queue.length, 1);
  assert.equal(
    requestDisplayAd(
      {
        dataset: { adsbygoogleStatus: "done" },
        getBoundingClientRect: () => ({ width: 320 }),
      },
      queue,
    ),
    false,
  );
});

test("a missing ad response releases its slot without a second request", t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const previous = globalThis.ResizeObserver;
  let resize, disconnected = false;
  globalThis.ResizeObserver = class {
    constructor(fn) { resize = fn; }
    observe() {}
    disconnect() { disconnected = true; }
  };
  t.after(() => {
    if (previous) globalThis.ResizeObserver = previous;
    else delete globalThis.ResizeObserver;
  });
  const queue = [], box = { dataset: {} };
  const ad = { parentElement: box, dataset: {}, getBoundingClientRect: () => ({ width: 970 }) };
  const cleanup = watchDisplayAd(ad, queue);
  assert.equal(queue.length, 1);
  t.mock.timers.tick(2999);
  assert.equal(box.dataset.adTimedOut, undefined);
  t.mock.timers.tick(1);
  assert.equal(box.dataset.adTimedOut, "true");
  ad.dataset.adStatus = "filled";
  resize();
  assert.equal(queue.length, 1);
  cleanup();
  assert.ok(disconnected);
  assert.equal(box.dataset.adTimedOut, undefined);
  const stop = watchDisplayAd(ad, queue);
  t.mock.timers.tick(3000);
  assert.equal(box.dataset.adTimedOut, undefined);
  stop();
  assert.equal(queue.length, 1);
});

test("client-side GA4 bot guard excludes crawlers and automation without blocking real Korean browsers", () => {
  for (const ua of [
    "",
    "   ",
    null,
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)",
    "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
    "Mozilla/5.0 (compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36",
    "curl/8.7.1",
  ]) {
    assert.equal(isAutomatedAnalyticsClient(ua, false), true, `expected automated for ${ua}`);
  }
  assert.equal(
    isAutomatedAnalyticsClient(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      true,
    ),
    true,
  );
  for (const ua of [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 NAVER(inapp; search; 2000; 12.11.4; iPhone15,2)",
    "Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 KAKAOTALK 25.1.0",
    "Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Whale/3.29.282.14 Safari/537.36",
  ]) {
    assert.equal(isAutomatedAnalyticsClient(ua, false), false, `expected real browser for ${ua}`);
  }
});

test("SiteServices never branches SSR GA4 markup on User-Agent (prevents CDN edge cache poisoning)", () => {
  const source = readFileSync(new URL("../src/components/SiteServices.tsx", import.meta.url), "utf8");
  assert.equal(source.includes('get("user-agent")'), false);
  assert.equal(source.includes("get('user-agent')"), false);
  assert.equal(source.includes("skipAnalytics"), false);
  assert.ok(source.includes("kunirank-ga-config"));
  assert.ok(source.includes("kunirank-ga-loader"));
  assert.ok(source.includes("AUTOMATED_ANALYTICS_UA_RE"));

  const match = source.match(/const GA_BOOTSTRAP_SCRIPT = `([\s\S]*?)`;/);
  assert.ok(match, "GA_BOOTSTRAP_SCRIPT should be defined in SiteServices.tsx");
  const script = match[1]
    .replaceAll("${AUTOMATED_ANALYTICS_UA_RE.toString()}", AUTOMATED_ANALYTICS_UA_RE.toString())
    .replaceAll("${GA_ID}", GA_ID);
  const runBootstrap = (ua, webdriver = false) => {
    const appended = [];
    const win = {};
    vm.runInNewContext(script, {
      window: win,
      navigator: { userAgent: ua, webdriver },
      document: {
        getElementById: (id) => appended.find((el) => el.id === id) || null,
        createElement: (tag) => ({ tag }),
        head: { appendChild: (el) => appended.push(el) },
      },
    });
    return { win, appended };
  };

  const human = runBootstrap(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  );
  assert.equal(human.win[`ga-disable-${GA_ID}`], undefined);
  assert.equal(human.win.dataLayer?.length, 2);
  assert.equal(human.appended.length, 1);
  assert.equal(human.appended[0].id, "kunirank-ga-loader");
  assert.equal(human.appended[0].src, `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`);

  const naverInApp = runBootstrap(
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 NAVER(inapp; search; 2000; 12.11.4; iPhone15,2)",
  );
  assert.equal(naverInApp.appended.length, 1);

  for (const botUa of [
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)",
    "",
  ]) {
    const bot = runBootstrap(botUa, false);
    assert.equal(bot.win[`ga-disable-${GA_ID}`], true);
    assert.equal(bot.win.dataLayer, undefined);
    assert.equal(bot.appended.length, 0);
  }
  const automated = runBootstrap(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
    true,
  );
  assert.equal(automated.win[`ga-disable-${GA_ID}`], true);
  assert.equal(automated.appended.length, 0);
});

test("primary public navigation uses full prefetch, router cache static staleTimes, and optimistic link status without prefetching private routes", () => {
  const nextConfig = readFileSync(new URL("../next.config.ts", import.meta.url), "utf8");
  assert.match(nextConfig, /staleTimes:\s*\{[\s\S]*dynamic:\s*0[\s\S]*static:\s*180/);

  const navSource = readFileSync(new URL("../src/components/Navigation.tsx", import.meta.url), "utf8");
  assert.ok(navSource.includes("useLinkStatus"));
  assert.ok(navSource.includes('data-link-pending="true"'));
  assert.ok(navSource.includes('href: "/ai/", label: copy.ai, prefetchFull: false'));
  assert.equal(navSource.includes('href="/mypage/" prefetch={true}'), false);
  assert.equal(navSource.includes('href="/admin/" prefetch={true}'), false);
  assert.equal(navSource.includes('href="/login/" prefetch={true}'), false);

  const layoutSource = readFileSync(new URL("../src/app/layout.tsx", import.meta.url), "utf8");
  assert.match(layoutSource, /<Suspense fallback=\{null\}>\s*<AsyncNavigationEnhancer \/>\s*<\/Suspense>/);
});
