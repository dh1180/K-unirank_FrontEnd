import test from "node:test";
import assert from "node:assert/strict";
import { detectLocale, isCrawler, localeFromCountry, localeFromAcceptLanguage } from "../src/lib/i18n.mjs";
import { UNIVERSITY_NAMES, translateUniversityName } from "../src/lib/i18n-universities.mjs";
import { translateText } from "../src/lib/i18n-phrases.mjs";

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
    detectLocale({
      pathname: "/universities/47/",
      countryHeader: "US",
      userAgent: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)",
    }),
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

test("all 363 Korean universities and campus variants translate to en, ja, and zh", () => {
  assert.ok(Object.keys(UNIVERSITY_NAMES).length >= 363);
  assert.equal(translateUniversityName("서울대학교", "en"), "Seoul National University");
  assert.equal(translateUniversityName("서울대학교", "ja"), "ソウル大学校");
  assert.equal(translateUniversityName("서울대학교", "zh"), "首尔大学");
  assert.equal(translateUniversityName("연세대학교 미래캠퍼스", "ja"), "延世大学校 未来キャンパス");
  assert.equal(translateUniversityName("한국항공대학교", "en"), "Korea Aerospace University");
  assert.equal(translateUniversityName("포항공과대학교", "zh"), "浦项工科大学 (POSTECH)");
});

test("translateText covers full UI phrases, majors, and dynamic numeric units without leftover Hangul", () => {
  assert.equal(
    translateText("입결, 사용자 선호도와 주요 공시 지표를 기준별로 비교해 보세요.", "ja"),
    "入試結果・ユーザー選好度・主要公示指標を基準別に比較できます。",
  );
  assert.equal(translateText("기준을 알면 선택이 보여요", "ja"), "基準がわかれば選択が見える");
  assert.equal(translateText("2026학년도", "en"), "AY 2026");
  assert.equal(translateText("2026학년도", "ja"), "2026年度");
  assert.equal(translateText("2026학년도", "zh"), "2026学年");
  assert.equal(translateText("2 페이지", "ja"), "2ページ");
  assert.equal(translateText("3.82등급", "en"), "Grade 3.82");
  assert.equal(translateText("가천대학교 컴퓨터공학과", "zh"), "嘉泉大学 计算机工程系");
  assert.equal(translateText("학년도", "ja"), "年度");
  assert.equal(translateText("궁금한 대학부터,", "ja"), "気になる大学から、");
  assert.equal(translateText("특수교육과", "ja"), "特殊教育科");
  assert.equal(translateText("스포츠재활복지학과", "ja"), "スポーツリハビリ福祉学科");
});
