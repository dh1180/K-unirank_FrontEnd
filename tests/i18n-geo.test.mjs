import test from "node:test";
import assert from "node:assert/strict";
import { detectLocale, isCrawler, localeFromCountry, localeFromAcceptLanguage } from "../src/lib/i18n.mjs";

test("detectLocale resolves IP country headers for China, Japan, English-speaking countries and Korea", () => {
  assert.equal(detectLocale({ countryHeader: "CN" }), "zh");
  assert.equal(detectLocale({ countryHeader: "TW" }), "zh");
  assert.equal(detectLocale({ countryHeader: "JP" }), "ja");
  assert.equal(detectLocale({ countryHeader: "US" }), "en");
  assert.equal(detectLocale({ countryHeader: "GB" }), "en");
  assert.equal(detectLocale({ countryHeader: "KR" }), "ko");
});

test("detectLocale falls back to Accept-Language when IP country header is absent", () => {
  assert.equal(detectLocale({ acceptLanguage: "zh-CN,zh;q=0.9,en;q=0.8" }), "zh");
  assert.equal(detectLocale({ acceptLanguage: "ja-JP,ja;q=0.9" }), "ja");
  assert.equal(detectLocale({ acceptLanguage: "en-US,en;q=0.9" }), "en");
  assert.equal(detectLocale({ acceptLanguage: "ko-KR,ko;q=0.9" }), "ko");
});

test("explicit URL prefix and user cookie override IP detection, while search bots keep Korean on default URLs", () => {
  assert.equal(detectLocale({ pathname: "/zh/", countryHeader: "KR" }), "zh");
  assert.equal(detectLocale({ pathname: "/ja/", countryHeader: "US" }), "ja");
  assert.equal(detectLocale({ pathname: "/en/", countryHeader: "JP" }), "en");
  assert.equal(detectLocale({ cookieLocale: "ko", countryHeader: "CN" }), "ko");
  assert.equal(
    detectLocale({ pathname: "/", countryHeader: "US", userAgent: "Mozilla/5.0 (compatible; Googlebot/2.1)" }),
    "ko",
  );
  assert.equal(
    detectLocale({ pathname: "/en/", countryHeader: "US", userAgent: "Mozilla/5.0 (compatible; Googlebot/2.1)" }),
    "en",
  );
  assert.equal(isCrawler("Yeti/1.1 (+https://naver.me/spd)"), true);
  assert.equal(localeFromCountry("XX"), null);
  assert.equal(localeFromAcceptLanguage(""), null);
});
