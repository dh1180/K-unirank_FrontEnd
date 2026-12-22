import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { EstablishmentBadge } from "./establishment-badge.mjs";

function badge(type, locale = "ko", region) {
  return renderToStaticMarkup(createElement(EstablishmentBadge, { type, locale, region }));
}

test("badge color follows the source type, including localized and longer labels", () => {
  assert.match(badge("국립대학법인"), /data-kind="national">국립대학법인</);
  assert.match(badge("공립", "en"), /data-kind="public">Public</);
  assert.match(badge("사립", "ja"), /data-kind="private">私立</);
  assert.match(badge("특별법법인"), /data-kind="other">특별법법인</);
});

test("mobile text preserves the type and region separator only when both are known", () => {
  assert.equal(badge("국립", "ko", "서울").replace(/<[^>]*>/g, ""), "국립 · 서울");
  assert.doesNotMatch(badge("공립"), /·/);
  assert.equal(badge(null, "ko", "서울"), "서울");
  assert.equal(badge("  "), "");
});
