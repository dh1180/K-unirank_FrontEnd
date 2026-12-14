import test from "node:test";
import assert from "node:assert/strict";
import {filterFavorites, comparisonHref, requestPage, requestState} from "../src/lib/dashboard.mjs";

test("favorites search handles school, department, college, region and preserves source order", () => {
  const a = {name: "화학공학과", universityName: "울산대학교", collegeName: "공과대학"};
  const b = {name: "경영학과", universityName: "서울대학교"};
  const rows = [a,b];
  assert.deepEqual(filterFavorites(rows, "울산대학교 화학", ""), [a]);
  assert.deepEqual(filterFavorites(rows, "공과 대학", ""), [a]);
  assert.equal(filterFavorites([{name:"KAIST", region:"대전"}], "kaist", "").length, 1);
  assert.equal(filterFavorites([{name:"KAIST", region:"대전"}], "대전", "").length, 1);
  assert.deepEqual(filterFavorites(rows, "", "name"), [b,a]);
  assert.deepEqual(rows, [a,b]);
  assert.deepEqual(filterFavorites(rows, "없는 학과", "name"), []);
});

test("comparison keeps separate query entries for two or three distinct favorites", () => {
  for (const ids of [[], [2], [2,2], [1,2,3,4]]) assert.equal(comparisonHref(ids), null);
  for (const ids of [[7,4], [7,4,1]]) {
    const url = new URL(comparisonHref(ids), "https://example.org");
    assert.deepEqual(url.searchParams.getAll("university"), ids.map(String));
    assert.equal(url.hash, "#favorite-comparison");
  }
});

test("request filters distinguish input corrections, failures and completions", () => {
  assert.deepEqual([200,204,422,429,503].map(requestState), ["success","success","input","error","error"]);
  const rows = [200,422,503,429].map((status_code, i) => ({status_code,elapsed_ms:i+1}));
  const result = requestPage(rows, "error", "slow", 0);
  assert.deepEqual(result.items.map(r=>r.status_code), [429,503]);
  assert.equal(requestPage(rows, "input", "recent", 0).total, 1);
  assert.equal(rows[0].status_code, 200);
});

test("AI pagination handles empty data and clamps stale page numbers after a refresh", () => {
  const rows = Array.from({length:25}, (_,i)=>({status_code:200,elapsed_ms:i}));
  assert.equal(requestPage(rows, "all", "recent", 0).hasNext, true);
  assert.equal(requestPage(rows, "all", "recent", 100).items.length, 5);
  assert.equal(requestPage(rows, "success", "slow", 0).items[0].elapsed_ms,24);
  assert.deepEqual(requestPage([], "all", "recent", 7), {total:0, page:0, hasNext:false, items:[]});
});
