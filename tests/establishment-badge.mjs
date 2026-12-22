import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";
import { translateText } from "../src/lib/i18n-phrases.mjs";

const require = createRequire(import.meta.url);
const code = ts.transpileModule(
  readFileSync(new URL("../src/components/EstablishmentBadge.tsx", import.meta.url), "utf8"),
  { fileName:"EstablishmentBadge.tsx", compilerOptions:{
    module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022, jsx:ts.JsxEmit.ReactJSX,
  } },
).outputText;
const exports = {};
vm.runInNewContext(code, { exports, require(name) {
  if (name === "./EstablishmentBadge.css") return {};
  if (name === "@/lib/seo-server") return {
    translateServerText: (text, locale) => text ? translateText(text, locale) : "",
  };
  return require(name);
} });
export const { EstablishmentBadge } = exports;
