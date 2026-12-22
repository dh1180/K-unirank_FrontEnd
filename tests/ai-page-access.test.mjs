import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const require = createRequire(import.meta.url);
const compile = (name) => ts.transpileModule(readFileSync(new URL("../src/" + name, import.meta.url), "utf8"), {
  fileName: name, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX }
}).outputText;

test("AI page renders the input only after live membership verification", async () => {
  let status = 401;
  const env = { AI_FRONTEND_ENABLED: "true" };
  const client = {}, page = {};
  const resolve = name => {
    if (name === "next/link") return { __esModule: true, default: ({ children, href }) => React.createElement("a", { href }, children) };
    if (name === "@/components/AiAdmissionsClient") return client;
    if (name === "@/components/SearchBox") return { SearchBox: ({children}) => children };
    if (name === "@/components/UniversityLogo") return { UniversityLogo: () => null };
    if (name === "@/lib/member-server") return { memberRead: async () => new Response(null, { status }) };
    if (name === "./ai.css") return {};
    return require(name);
  };
  vm.runInNewContext(compile("components/AiAdmissionsClient.tsx"), { exports: client, require: resolve });
  vm.runInNewContext(compile("app/ai/page.tsx"), { exports: page, require: resolve, process: { env } });
  const render = async () => renderToStaticMarkup(await page.default());
  let html = await render();
  assert.match(html, /로그인하고 AI 입결/);
  assert.doesNotMatch(html, /<textarea/);
  assert.match(html, /next=%2Fai%2F/);
  assert.match(html, /어떤 대학과 학과가 궁금하세요/);
  assert.equal((html.match(/href="\/login\/\?next=%2Fai%2F"/g) ?? []).length, 5);
  status = 503;
  html = await render();
  assert.doesNotMatch(html, /<textarea/);
  assert.match(html, /role="alert"/);
  status = 200;
  html = await render();
  assert.match(html, /<textarea/);
  assert.match(html, /maxLength="500"/i);
  assert.match(html, /질문 예시/);
  assert.doesNotMatch(html, /로그인하고 AI 입결/);
  env.AI_FRONTEND_ENABLED = "false";
  html = await render();
  assert.match(html, /준비하고 있습니다/);
  assert.doesNotMatch(html, /<textarea|질문 예시/);
});
