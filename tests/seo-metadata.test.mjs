import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pageMetadata } from "../src/lib/seo.mjs";
import { pagePolicy, SITE_ORIGIN } from "../src/lib/site-policy.mjs";

test("search metadata and both link previews describe the same page", () => {
  const title = "한국항공대학교 항공운항학과 입결";
  const description = "학과별 공개 입결과 원문 출처를 확인하세요.";
  const path = "/admissions/unit/123/";
  const result = pageMetadata(title, description, path);
  assert.equal(result.title, title);
  assert.equal(result.description, description);
  assert.equal(result.alternates.canonical, path);
  assert.equal(result.openGraph.url, SITE_ORIGIN + path);
  for (const preview of [result.openGraph, result.twitter]) {
    assert.equal(preview.title, title + " | K-unirank");
    assert.equal(preview.description, description);
  }
  assert.equal(result.robots, undefined);
  assert.equal(pagePolicy("k-unirank.com", path, true).index, false);
  assert.equal(pagePolicy("preview.test", path, false).index, false);
});

test("Naver ownership file keeps its downloaded filename and exact contents", () => {
  const name = "navereba1c3d4042c2b39254a6fe9d8a54cc3.html";
  assert.equal(readFileSync(new URL(`../public/${name}`, import.meta.url), "utf8").trim(), `naver-site-verification: ${name}`);
});

test("public entry pages have distinct descriptions rather than the layout fallback", () => {
  const pages = ["page.tsx", "universities/page.tsx", "ranking/page.tsx", "admissions/ranking/page.tsx", "admissions/compare/page.tsx"];
  const descriptions = pages.map(path => {
    const source = readFileSync(new URL(`../src/app/${path}`, import.meta.url), "utf8");
    const staticMatch = source.match(/export const metadata = pageMetadata\("[^"]+", "([^"]+)"/);
    const localizedMatch = source.match(/ko:\s*\{[\s\S]*?description:\s*"([^"]+)"/);
    const match = staticMatch || localizedMatch;
    assert.ok(match, path);
    assert.ok(Array.from(match[1]).length <= 80, `${path}: Naver description exceeds 80 characters`);
    return match[1];
  });
  assert.equal(new Set(descriptions).size, pages.length);
});

test("the retired ranking hub forwards locales and filter queries to admissions", async () => {
  const ts = (await import("typescript")).default;
  const vm = await import("node:vm");
  const localeTools = await import("../src/lib/i18n.mjs");
  const source = readFileSync(new URL("../src/app/rankings/page.tsx", import.meta.url), "utf8");
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const locale of ["ko", "en", "ja", "zh"]) {
    let destination;
    const exports = {};
    vm.runInNewContext(code, { exports, URLSearchParams, require: name => {
      if (name === "next/navigation") return { permanentRedirect: href => { destination = href; } };
      if (name === "@/lib/seo-server") return { getRequestLocale: async () => locale };
      if (name === "@/lib/i18n.mjs") return localeTools;
      throw Error(name);
    }});
    const base = localeTools.localizePath("/admissions/ranking/", locale);
    await exports.default({ searchParams: Promise.resolve({}) });
    assert.equal(destination, base);
    await exports.default({ searchParams: Promise.resolve({ phase: "JEONGSI", q: "A & B" }) });
    assert.equal(destination, base + "?phase=JEONGSI&q=A+%26+B");
  }
});

test("multilingual SEO metadata emits self-referencing canonical, bidirectional hreflang, and locale-specific OG tags", () => {
  const koHome = pageMetadata("2026 대학 입결", "2026 대학 입결 비교", "/", undefined, "ko");
  assert.deepEqual(koHome.alternates.languages, {
    ko: "/",
    en: "/en/",
    ja: "/ja/",
    "zh-Hans": "/zh/",
    "x-default": "/",
  });
  const enUni = pageMetadata(
    "2026 Seoul National University Admissions",
    "Explore Seoul National University 2026 official admission cutoffs, tuition, and scholarships.",
    "/universities/1/",
    ["Seoul National University"],
    "en",
  );
  assert.equal(enUni.alternates.canonical, "/en/universities/1/");
  assert.equal(enUni.openGraph.locale, "en_US");
  assert.equal(enUni.openGraph.url, `${SITE_ORIGIN}/en/universities/1/`);
  assert.deepEqual(enUni.alternates.languages, {
    ko: "/universities/1/",
    en: "/en/universities/1/",
    ja: "/ja/universities/1/",
    "zh-Hans": "/zh/universities/1/",
    "x-default": "/universities/1/",
  });
  const zhUni = pageMetadata(
    "2026 首尔大学 录取分数线",
    "查询首尔大学2026年官方录取分数线、学费与就业率。",
    "/universities/1/",
    ["首尔大学"],
    "zh",
  );
  assert.equal(zhUni.alternates.canonical, "/zh/universities/1/");
  assert.equal(zhUni.openGraph.locale, "zh_CN");
  assert.equal(pagePolicy("k-unirank.com", "/en/universities/1/", false).index, true);
  assert.equal(pagePolicy("k-unirank.com", "/zh/admissions/ranking/", false).index, true);
  assert.equal(pagePolicy("k-unirank.com", "/vs/", false).index, true);
  assert.equal(pagePolicy("k-unirank.com", "/en/vs/", false).index, true);
  assert.equal(pagePolicy("k-unirank.com", "/vs/overall/submit/", false).index, false);
  assert.equal(pagePolicy("k-unirank.com", "/sim/", false).index, false);
  assert.equal(pagePolicy("k-unirank.com", "/ja/mypage/", false).index, false);

  const enVs = pageMetadata("South Korea University VS Vote", "Vote 1-on-1 between Korean universities.", "/vs/", ["VS vote"], "en");
  assert.equal(enVs.alternates.canonical, "/en/vs/");
  assert.deepEqual(enVs.alternates.languages, {
    ko: "/vs/",
    en: "/en/vs/",
    ja: "/ja/vs/",
    "zh-Hans": "/zh/vs/",
    "x-default": "/vs/",
  });
  const llmsTxt = readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8");
  assert.ok(llmsTxt.includes("https://k-unirank.com/sitemap.xml"));
});

test("long university and major names keep all descriptions within Naver's limit", () => {
  const description = "한국대학교 국제캠퍼스 첨단융합자율전공학부 인공지능소프트웨어전공 ".repeat(5) + "공개 입결을 확인하세요.";
  const result = pageMetadata("학과 입결", description, "/admissions/unit/123/");
  assert.ok(Array.from(result.description).length <= 80);
  assert.ok(result.description.endsWith("…"));
  assert.equal(result.openGraph.description, result.description);
  assert.equal(result.twitter.description, result.description);
  assert.ok(description.startsWith(result.description.slice(0, -1)));
  const exact = "가".repeat(80);
  assert.equal(pageMetadata("입결", exact, "/").description, exact);
});
