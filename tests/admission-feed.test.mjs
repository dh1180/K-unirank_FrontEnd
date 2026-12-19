import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
import * as metrics from "../src/lib/admission-metrics.mjs";
import * as i18n from "../src/lib/i18n.mjs";

const require = createRequire(import.meta.url);
const { createElement } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const source = readFileSync(new URL("../src/components/AdmissionsTable.tsx", import.meta.url), "utf8");
const code = ts.transpileModule(source, {
  fileName: "AdmissionsTable.tsx",
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
const imports = {
  "next/link": { __esModule: true, default: props => createElement("a", props) },
  "@/components/UniversityLogo": { UniversityLogo: () => null },
  "@/lib/admission-metrics.mjs": metrics,
  "@/lib/i18n.mjs": i18n,
  "@/lib/seo-server": { translateServerText: text => text, translateServerUniversity: text => text },
};
const exports = {};
vm.runInNewContext(code, { exports, require: name => imports[name] ?? require(name) });

const items = Array.from({length: 6}, (_, index) => ({
  id: index + 1, universityId: 166, universityName: "서울과학기술대학교",
  recruitmentUnitId: index + 1, recruitmentUnitName: "학과" + (index + 1),
  selectionCategory: "논술", selectionName: "논술", phase: "SUSI", admissionYear: 2026,
  recruitmentCount: 12, competitionRate: 5.25,
  metrics: [{ code: "STUDENT_GRADE_70_CUT", unit: "GRADE", value: 2.75 }],
}));
const banner = createElement("aside", null, "banner");
const render = props => renderToStaticMarkup(createElement(exports.AdmissionsTable, props));

test("the optional landing ad follows the fourth result without losing grades or links", () => {
  const html = render({items, banner});
  assert.equal(html.split("<aside>").length, 2);
  const [first, rest] = html.split("<aside>");
  assert.equal(first.match(/class="major-link"/g)?.length, 4);
  assert.equal(rest.match(/class="major-link"/g)?.length, 2);
  assert.equal(html.match(/class="ku-measures"/g)?.length, 6);
  assert.match(html, /서울과학기술대학교/);
  assert.match(html, /2\.75/);
  assert.doesNotMatch(html, /논술 · 논술/);
  assert.match(html, /admissions\/unit\/5\/\?year=2026/);
});
test("university pages and short result lists contain no inline ad row", () => {
  assert.doesNotMatch(render({items}), /ku-ad-row/);
  assert.doesNotMatch(render({items: items.slice(0, 4), banner}), /ku-ad-row/);
});
