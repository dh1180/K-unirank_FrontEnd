import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const read = path => readFileSync(new URL(path,import.meta.url),"utf8");
const seed = JSON.parse(read("../src/data/assemblies.json"));
const js = ts.transpileModule(read("../src/lib/assemblies.ts"), {
  compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext},
}).outputText;
const {validEdition, category, eventTime, sourceLabel} = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
const now = Date.parse(seed.updatedAt);
const scheduled = seed.events.find(e=>e.status==="예정");
const vote = seed.events.find(e=>e.votes?.invalid);
const check = event => validEdition({...seed,events:[event]},now);

test("the bundled bulletin has only dated, sourced records and separates declarations",()=>{
  assert.ok(validEdition(seed,now));
  assert.ok(!validEdition({...seed,events:[scheduled,scheduled]},now));
  assert.ok(!validEdition({...seed,updatedAt:"2026-02-31T09:00:00+09:00"},now));
  assert.ok(!check({...scheduled,sources:[]}));
  assert.ok(!check({...scheduled,date:"2026-12-32"}));
  assert.ok(!check({...scheduled,time:"26:00"}));
  assert.ok(!check({...scheduled,status:"가결",motion:"결의안"}));
  assert.ok(!check({...vote,status:"발표"}));
  for(const v of ["javascript:alert(1)", "https://yna.co.kr.evil.example/page","https://example.org@www.yna.co.kr/page"]) assert.equal(sourceLabel(v),"");
});
test("a scheduled time passing never proves quorum, commencement, cancellation or a vote",()=>{
  const t = eventTime(scheduled);
  assert.equal(t, Date.parse(scheduled.date+"T"+scheduled.time+":00+09:00"));
  assert.equal(category(scheduled,t-1),"일정");
  assert.equal(category(scheduled,t),"확인 중");
  assert.equal(category({...scheduled,status:"개회"},t+86400000),"확인 중");
  assert.equal(category({...scheduled,status:"무산"},t),"결과");
  assert.equal(category({...scheduled,status:"발표"},t),"시국선언");
});
test("invalid counts are rejected, partial results and distinct attendance are allowed",()=>{
  assert.ok(check(vote));
  assert.ok(check({...vote,votes:{total:10,yes:8}}));
  for(const change of [{yes:-1},{no:0.5},{total:1},{invalid:vote.votes.invalid+1},{abstain:null},{unknown:3}])
    assert.ok(!check({...vote,votes:{...vote.votes,...change}}));
  assert.ok(!check({...scheduled,votes:vote.votes}));
});
