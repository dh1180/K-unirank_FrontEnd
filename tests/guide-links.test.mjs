import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const source = readFileSync(new URL("../src/components/AdmissionCriteriaCard.tsx", import.meta.url), "utf8");
const exports = {};
vm.runInNewContext(ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
}).outputText, { exports, require: createRequire(import.meta.url), URL });
function render(data, props = {}) {
  return renderToStaticMarkup(createElement(exports.AdmissionCriteriaCard, {
    data: { available: true, year: 2026, ...data }, ...props,
  }));
}

test("the summary only promotes guides for the latest actual admissions year", () => {
  const html = render({
    officialPdfs: [
      { title: "2028학년도 시행계획", url: "https://uni.test/plan", year: 2028 },
      { title: "2026학년도 수시 모집요강", url: "https://uni.test/old", year: 2026 },
      { title: "2027학년도 정시모집요강", url: "https://uni.test/regular", year: 2026 },
      { title: "2027학년도 수시 모집요강", url: "https://uni.test/early" },
      { title: "기타 자료", url: "https://uni.test/extra" },
      { title: "중복", url: "https://uni.test/early" },
    ],
    resultsPageUrl: "https://uni.test/results",
    sourceUrl: "https://uni.test/ref",
  });
  const [summary, more] = html.split("<details");
  assert.match(summary, /2027 모집요강/);
  assert.match(summary, /수시 PDF.*정시 PDF.*공식 입시결과/);
  assert.equal((summary.match(/<a /g) || []).length, 3);
  assert.match(more, /시행계획.*2026학년도.*기타 자료.*어디가/);
  assert.doesNotMatch(html, /중복/);
});

test("missing documents, invalid URLs, repeated office links and holds", () => {
  const office = "https://uni.test/";
  assert.equal(render({ admissionsUrl: office, guidePageUrl: office, sourceUrl: "javascript:void(0)" }), "");
  const data = { guidePageUrl: "https://uni.test/guide", susiSelectiveHold: true };
  assert.match(render(data), /모집요강 안내.*순위 보류/);
  assert.doesNotMatch(render(data, { showHold: false }), /순위 보류/);
  assert.match(render(data, { locale: "en" }), /Guide/);
});
