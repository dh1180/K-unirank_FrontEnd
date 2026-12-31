import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as metrics from "../src/lib/admission-metrics.mjs";
import * as i18n from "../src/lib/i18n.mjs";
import { ADMISSION_YEARS, admissionYear } from "../src/lib/query.mjs";

const grade = { code: "STUDENT_GRADE_70_CUT", unit: "등급", value: 1.83 };

test("search accepts published editions and defaults to 2026", () => {
  assert.deepEqual(ADMISSION_YEARS, [2026, 2025]);
  assert.equal(admissionYear("2025"), 2025);
  for (const input of [undefined, "", "all", "2024", "2026", "2025.0", ["2025"]]) {
    assert.equal(admissionYear(input), 2026);
  }
});

test("compare like-for-like public scores at their displayed precision", () => {
  const compare = previousValue => metrics.previousMetricComparison({ ...grade, previousValue });
  assert.deepEqual(compare(1.71), { previous: "1.71", delta: "+0.12" });
  assert.deepEqual(compare(2.1), { previous: "2.10", delta: "-0.27" });
  assert.deepEqual(compare(1.831), { previous: "1.83", delta: "0.00" });
  for (const missing of [null, undefined, "", "1.82", 0, 9.5, NaN]) {
    assert.equal(compare(missing), null);
  }
  assert.equal(metrics.previousMetricComparison({
    code: "CSAT_PERCENTILE_MEAN_70_CUT", unit: "백분위", value: 88, previousValue: 101,
  }), null);
});

test("four locales render the matched prior score only on 2026 rows", () => {
  const require = createRequire(import.meta.url);
  const path = new URL("../src/components/AdmissionsTable.tsx", import.meta.url);
  const { outputText } = ts.transpileModule(readFileSync(path, "utf8"), {
    fileName: "AdmissionsTable.tsx",
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  });
  const modules = {
    "next/link": { default: "a" },
    "@/lib/admission-metrics.mjs": metrics,
    "@/lib/i18n.mjs": i18n,
    "@/lib/seo-server": { translateServerText: s => s, translateServerUniversity: s => s },
    "@/components/UniversityLogo": { UniversityLogo: () => null },
  };
  const exports = {};
  new Function("exports", "require", outputText)(exports, name => modules[name] ?? require(name));
  const row = {
    id: 10, universityId: 3, universityName: "Example", phase: "SUSI",
    recruitmentUnitName: "Business", recruitmentUnitId: 42, recruitmentCount: 15, competitionRate: 10,
  };
  for (const locale of ["ko", "en", "ja", "zh"]) {
    const render = (admissionYear, previousValue) => renderToStaticMarkup(React.createElement(exports.AdmissionsTable, {
      locale, items: [{ ...row, admissionYear, metrics: [{ ...grade, previousValue }] }],
    }));
    const matched = render(2026, 1.71);
    assert.doesNotMatch(matched, /ku-comparison-note/);
    assert.match(matched, /2025 · 1\.71 \(\+0\.12\)/);
    assert.match(render(2026, null), /2025 · —/);
    assert.doesNotMatch(render(2025, 1.71), /ku-previous|ku-comparison-note|2024/);
    assert.match(render(2025, null), /unit\/42\/\?year=2025/);
  }
});
