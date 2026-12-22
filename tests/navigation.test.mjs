import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import vm from "node:vm";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import * as i18n from "../src/lib/i18n.mjs";

const require = createRequire(import.meta.url);
const render = (component, props) => renderToStaticMarkup(React.createElement(component, props));

function load(file, modules) {
  const source = readFileSync(new URL("../src/" + file, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    fileName: file,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  });
  const exports = {};
  vm.runInNewContext(outputText, { exports, require: (name) => modules[name] ?? require(name) });
  return exports;
}

function navigation(pathname, pendingHref = null) {
  const pending = React.createContext(false);
  const links = [];
  const components = load("components/Navigation.tsx", {
    "next/navigation": { usePathname: () => pathname },
    "next/link": {
      __esModule: true,
      default: (props) => {
        links.push(props);
        const { href, children, className } = props;
        return React.createElement(pending.Provider, { value: href === pendingHref },
          React.createElement("a", { href, className, "aria-current": props["aria-current"] }, children));
      },
      useLinkStatus: () => ({ pending: React.useContext(pending) }),
    },
    "@/app/styles/nav-feedback.css": {},
    "@/lib/i18n.mjs": i18n,
    "@/components/LanguageSwitcher": {
      LanguageSwitcher: ({ compact }) => compact ? React.createElement("select") : null,
    },
  });
  return { ...components, links };
}

test("mobile tabs show the four public destinations and preserve locale and current route during navigation", () => {
  const { MobileDock, links } = navigation("/en/universities/indicators/employment-rate/", "/en/universities/");
  const html = render(MobileDock, { locale: "en" });
  assert.deepEqual(links.map(link => link.href), ["/en/", "/en/admissions/compare/", "/en/universities/", "/en/admissions/ranking/"]);
  assert.equal(links.find(link => link["aria-current"])?.href, "/en/admissions/ranking/");
  assert.equal((html.match(/ku-link-pending/g) ?? []).length, 1);
  assert.doesNotMatch(html, /<svg/);
  assert.equal(render(navigation("/admin/").MobileDock, { locale: "ko" }), "");
});

test("full navigation retains AI, voting and member access without eager prefetch", () => {
  const { Navigation, links } = navigation("/admissions/university/69/");
  const html = render(Navigation, { ai: true, member: true });
  assert.equal(links.find(link => link["aria-current"])?.href, "/universities/");
  assert.ok(links.every(link => link.prefetch === false));
  assert.match(html, /href="\/ai\/"/);
  assert.match(html, /href="\/vs\/"/);
  assert.match(html, /class="mobile-nav-account"/);
  assert.match(html, /<select.*header-account/);
  assert.doesNotMatch(html, /ku-link-pending/);
  const disabled = render(Navigation, { ai: false, member: false });
  assert.doesNotMatch(disabled, /href="\/(ai|mypage|login|admin)\//);
});

test("ranking fallback announces a localized status", async () => {
  for (const locale of i18n.SUPPORTED_LOCALES) {
    const { default: Loading } = load("app/admissions/ranking/loading.tsx", {
      "@/lib/seo-server": { getRequestLocale: async () => locale },
    });
    const html = renderToStaticMarkup(await Loading());
    assert.match(html, /role="status"/);
    assert.match(html, /[^<>]+…<\/div>/);
  }
});
