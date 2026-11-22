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
  const pages = ["page.tsx", "universities/page.tsx", "rankings/page.tsx", "ranking/page.tsx", "admissions/ranking/page.tsx", "admissions/compare/page.tsx"];
  const descriptions = pages.map(path => {
    const source = readFileSync(new URL(`../src/app/${path}`, import.meta.url), "utf8");
    const match = source.match(/export const metadata = pageMetadata\("[^"]+", "([^"]+)"/);
    assert.ok(match, path);
    assert.ok(Array.from(match[1]).length <= 80, `${path}: Naver description exceeds 80 characters`);
    return match[1];
  });
  assert.equal(new Set(descriptions).size, pages.length);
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
