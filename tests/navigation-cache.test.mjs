import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import * as query from "../src/lib/query.mjs";
import * as i18nSearch from "../src/lib/i18n-search.mjs";

const compiled = ts.transpileModule(readFileSync(new URL("../src/lib/api.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

function client(respond) {
  const env = { API_INTERNAL_URL: "https://first.invalid" };
  const calls = [], tasks = [], api = {};
  let now = 0;
  const mocks = {
    "server-only": {},
    "next/server": { after: task => tasks.push(task) },
    "next/navigation": { notFound: () => { throw new Error("not found"); } },
    "@/lib/query.mjs": query,
    "@/lib/i18n-search.mjs": i18nSearch,
    "./official-results": { currentQuery: q => q, formerNames: {}, currentDirectory: rows => rows },
  };
  const fetch = async url => {
    calls.push(url);
    return respond(url, calls.length);
  };
  new Function("exports", "require", "process", "fetch", "Date", compiled)(
    api, key => mocks[key], { env }, fetch, { now: () => now },
  );
  return { api, env, calls, tasks, advance: ms => { now += ms; } };
}

const ok = data => ({ status: 200, ok: true, json: async () => data });
const page = version => ({ items: [], totalCount: 0, version });
const home = api => api.searchAdmissions({
  q: "", kind: "", phase: "", track: "", metrics: "public", page: 0, size: 20,
});

test("each navigation default shares a cold load, survives unrelated traffic and respects the API origin", async () => {
  const { api, calls, env } = client((url, i) =>
    ok(url.pathname.endsWith("/regions") ? ["A"] : page(i)));
  const requests = [
    () => home(api),
    () => api.searchAdmissions({ metrics: "all", size: 1 }),
    () => api.apiGet("/api/v1/rankings/admissions?kind=four&phase=SUSI&page=0&size=40"),
    () => api.universityRegions(),
  ];
  const first = await Promise.all(requests.map(fn => Promise.all([fn(), fn(), fn()])));
  assert.equal(calls.length, 4);
  for (const values of first) assert.ok(values.every(row => row === values[0]));
  for (let i = 1; i <= 205; i++) await api.getUniversity(i);
  for (const fn of requests) await fn();
  assert.equal(calls.length, 209);
  env.API_INTERNAL_URL = "https://second.invalid";
  assert.equal((await home(api)).version, 210);
  assert.equal(calls.at(-1).hostname, "second.invalid");
});

test("a stale hit returns immediately while one background refresh replaces it", async () => {
  const next = Promise.withResolvers();
  const { api, calls, tasks, advance } = client((_, i) => i === 1 ? ok(page(i)) : next.promise);
  await home(api);
  advance(300_000);
  assert.equal((await home(api)).version, 1);
  assert.equal((await home(api)).version, 1);
  assert.equal(calls.length, 2);
  assert.equal(tasks.length, 1);
  advance(25 * 60_000);
  const expired = home(api);
  next.resolve(ok(page(2)));
  await Promise.all(tasks);
  assert.equal((await expired).version, 2);
  assert.equal((await home(api)).version, 2);
  assert.equal(calls.length, 2);
});

test("failed responses never replace or extend a snapshot, and failed loads can retry", async () => {
  const replies = [ok(page(1)), { ok: false, status: 503 }, ok({ error: true }),
    { ok: true, json: async () => { throw new Error("bad JSON"); } },
    { ok: false, status: 404 }, ok(page(2))];
  const { api, tasks, advance } = client(() => replies.shift());
  await home(api);
  advance(300_000);
  for (let attempt = 0; attempt < 3; attempt++) {
    assert.equal((await home(api)).version, 1);
    await tasks[attempt];
    advance(15_000);
  }
  assert.equal(tasks.length, 3);
  advance(25 * 60_000);
  assert.equal(await home(api), null);
  assert.equal((await home(api)).version, 2);
});

test("directory searches share only a complete validated snapshot", async () => {
  let duplicate = false;
  const { api, calls, tasks, advance } = client(url => {
    const index = Number(url.searchParams.get("page"));
    const id = duplicate ? 0 : index;
    return ok({ page: index, totalPages: 2, totalCount: 2, items: [{ id, name: id ? "B" : "A" }] });
  });
  const [directory, search] = await Promise.all([api.listUniversities("", 0), api.listUniversities("B", 0)]);
  assert.equal(directory.totalCount, 2);
  assert.equal(search.totalCount, 1);
  assert.equal(calls.length, 2);
  duplicate = true;
  advance(300_000);
  assert.equal((await api.listUniversities("", 0)).totalCount, 2);
  await Promise.all(tasks);
  assert.equal(calls.length, 4);
  advance(25 * 60_000);
  assert.equal(await api.listUniversities("", 0), null);
  duplicate = false;
  assert.equal((await api.listUniversities("", 0)).totalCount, 2);
});

test("grades and member paths bypass shared caching, filtered results have no stale window", async () => {
  const { api, calls, tasks, advance } = client((_, i) => ok(page(i)));
  for (const load of [
    () => api.compareGrades({ grade: "2.5" }),
    () => api.apiGet("/api/v1/member/me"),
    () => api.apiGet("/api/v1/admin/overview"),
  ]) {
    assert.notEqual((await load()).version, (await load()).version);
  }
  const filtered = () => api.searchAdmissions({ q: "test", metrics: "public", page: 0, size: 20 });
  assert.equal((await filtered()).version, 7);
  advance(300_000);
  assert.equal((await filtered()).version, 8);
  assert.equal(calls.length, 8);
  assert.equal(tasks.length, 0);
});
test("landing warmup waits for the response and primes only two public defaults once per interval", async () => {
  const { api, tasks, calls, advance } = client(url => ok(
    url.pathname.endsWith("/regions") ? ["서울"] : page(1),
  ));
  api.warmPublicNavigation();
  api.warmPublicNavigation();
  assert.equal(calls.length, 0);
  assert.equal(tasks.length, 1);
  await tasks.shift()();
  await api.universityRegions();
  await api.apiGet("/api/v1/rankings/admissions?kind=four&phase=SUSI&page=0&size=40");
  assert.equal(calls.length, 2);
  assert.deepEqual(calls.map(url => url.pathname).sort(), [
    "/api/v1/rankings/admissions", "/api/v1/universities/regions",
  ]);
  advance(300_001);
  api.warmPublicNavigation();
  assert.equal(tasks.length, 1);
  await tasks.shift()();
  await Promise.all(tasks);
  assert.equal(calls.length, 4);
});
