import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const exports = {};
const code = ts.transpileModule(
  readFileSync(new URL("../src/components/GradePositionBar.tsx", import.meta.url), "utf8"),
  {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  },
).outputText;
vm.runInNewContext(code, { exports, require });

test("computeGradeScale bounds all marker positions inside [2, 98] and orders 50% vs 70% cuts", () => {
  const scale = exports.computeGradeScale(2.3, 2.07, 2.31, 2.31);
  assert.ok(scale.myPct >= 2 && scale.myPct <= 98);
  assert.ok(scale.cut50Pct < scale.cut70Pct);
  assert.ok(scale.myPct > scale.cut50Pct && scale.myPct < scale.cut70Pct);
});

test("GradePositionBar renders accessible comparison band and markers without NaN", () => {
  const html = renderToStaticMarkup(
    React.createElement(exports.GradePositionBar, {
      myGrade: 2.5,
      cut50: 2.2,
      cut70: 2.7,
      tone: "near",
    }),
  );
  assert.match(html, /grade-pos-band/);
  assert.match(html, /grade-pos-pin tone-near/);
  assert.doesNotMatch(html, /NaN|undefined/);
});
