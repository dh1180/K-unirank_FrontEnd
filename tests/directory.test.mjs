import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { Readable } from "node:stream";
import { EventEmitter } from "node:events";
import ts from "typescript";
import { careerIndex, careerMatch, schoolClassification } from "../src/lib/career-schools.mjs";

function load(name, context = {}) {
  const { outputText } = ts.transpileModule(readFileSync(new URL("../src/lib/" + name + ".ts", import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  const exports = {};
  vm.runInNewContext(outputText, { exports, ...context });
  return exports;
}

const row = { schoolName: "가상대학교", region: "경기도", estType: "국립", schoolGubun: "대학(4년제)", schoolType: "대학교", campusName: "제1캠퍼스" };
const school = { name: "가상 대학교", region: "경기", establishmentType: null, universityType: null };
test("only supplement matching schools without cross-campus or conflicting ownership guesses", () => {
  const data = careerIndex([row]);
  assert.equal(careerMatch(data, school).owner, "국립");
  assert.equal(careerMatch(data, { ...school, name: "가상대학교 분교" }), null);
  assert.equal(careerMatch(data, { ...school, region: "서울" }), null);
  assert.equal(careerMatch(data, { ...school, establishmentType: "사립" }), null);
  assert.equal(careerMatch(data, { ...school, universityType: "전문대학" }), null);
  assert.equal(careerMatch(careerIndex([row, row]), school), null);
  assert.equal(careerMatch(careerIndex([{ ...row, campusName: "제2캠퍼스" }]), school), null);
});

test("CareerNet refresh is deduplicated, never blocks browsing, and retains only complete public data", async () => {
  let now = 1, task, failure = false;
  const calls = [], logs = [], env = {};
  function get(url, _, handle) {
    calls.push(url);
    const page = Number(url.searchParams.get("thisPage"));
    const entry = { ...row, schoolName: page === 1 ? row.schoolName : "다른학교", totalCount: "2" };
    const body = failure && page === 2 ? "bad payload" : JSON.stringify({ dataSearch: { content: [entry] } });
    handle(Object.assign(Readable.from([body]), { statusCode: 200 }));
    return new EventEmitter();
  }
  const { careerSchools } = load("careernet", {
    Date: { now: () => now }, process: { env }, URL, URLSearchParams, AbortSignal,
    console: { info: (...args) => logs.push(args), warn: (...args) => logs.push(args) },
    require: name => ({ "server-only": {}, "node:https": { get }, "next/server": { after: p => { task = p; } }, "./career-schools.mjs": { careerIndex } })[name],
  });
  assert.equal(careerSchools().size, 0);
  assert.equal(calls.length, 0);
  env.CAREERNET_API_KEY = "mock-server-value";
  assert.equal(careerSchools().size, 0);
  careerSchools();
  await task;
  const complete = careerSchools();
  assert.equal(calls.length, 2);
  assert.equal(complete.size, 2);
  assert.equal(calls[0].origin, "https://www.career.go.kr");
  assert.equal(calls[0].searchParams.get("gubun"), "univ_list");
  failure = true;
  now += 86_400_001;
  assert.equal(careerSchools(), complete);
  await task;
  assert.equal(careerSchools(), complete);
  assert.equal(calls.length, 4);
  assert.ok(!JSON.stringify([logs, ...complete]).includes(env.CAREERNET_API_KEY));
});

test("school comparison accepts at most three distinct safe positive IDs", () => {
  const { parseSchoolIds } = load("school-selection");
  assert.deepEqual([...parseSchoolIds("1,1,-1,0,77x,9,99999999999999999999,2,4")], [1, 9, 2]);
  assert.equal(parseSchoolIds("../,x,1e3").length, 0);
});

test("all four verified national schools remain filterable without borrowing campus data", () => {
  const index = careerIndex([]);
  const entries = [[51, "공군사관학교"], [255, "육군사관학교"], [385, "해군사관학교"], [547, "전남대학교 여수캠퍼스"]];
  for (const [id, name] of entries) {
    const result = schoolClassification(index, { id, name });
    assert.equal(result.establishmentType, "국립");
    assert.equal(result.universityType, id === 547 ? "대학교" : "사관학교");
    assert.equal(result.careerGroup, null);
    assert.equal(schoolClassification(index, { id, name: "다른 학교" }).universityType, null);
    assert.equal(schoolClassification(index, { id, name, universityType: "별도 분류" }).universityType, "별도 분류");
  }
});
