import test from "node:test";
import assert from "node:assert/strict";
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
