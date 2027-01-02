import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const read = path => readFileSync(new URL(path,import.meta.url),"utf8");
const seed = JSON.parse(read("../src/data/assemblies.json"));
const js = ts.transpileModule(read("../src/lib/assemblies.ts"), {
  compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext},
}).outputText;
const {validEdition, category, eventTime, sourceLabel, timeLabel} = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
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
test("a position adopted by a no majority preserves the original ballot labels",()=>{
  const poll = {...vote,status:"채택",motion:"탄핵소추에 대한 찬반",votes:{total:942,yes:141,no:616,abstain:133,invalid:52}};
  assert.ok(check(poll));
  assert.equal(category(poll,now),"결과");
  assert.equal(timeLabel(poll),"표결");
  assert.ok(!check({...poll,motion:undefined}));
  assert.ok(!check({...poll,date:"2099-12-31"}));
  assert.ok(!check({...poll,votes:{...poll.votes,total:890}}));
});

test("invalid counts are rejected, partial results and distinct attendance are allowed",()=>{
  assert.ok(check(vote));
  assert.ok(check({...vote,votes:{total:10,yes:8}}));
  for(const change of [{yes:-1},{no:0.5},{total:1},{invalid:vote.votes.invalid+1},{abstain:null},{unknown:3}])
    assert.ok(!check({...vote,votes:{...vote.votes,...change}}));
  assert.ok(!check({...scheduled,votes:vote.votes}));
});
test("undated efforts have only an evidence date, never an event time or a result",()=>{
  const effort = seed.events.find(e=>e.status==="추진" && e.provisional);
  assert.ok(check(effort));
  assert.equal(category(effort,0),"추진 중");
  assert.equal(category(effort,now+86400000),"추진 중");
  for (const change of [{stage:"가결"},{stage:undefined},{note:""},{time:"12:00"},{venue:"교정"},
    {attendance:15},{quorum:35},{votes:vote.votes},{date:"2099-12-23"},{provisional:false}])
    assert.ok(!check({...effort,...change}));
  assert.ok(!check({...scheduled,stage:"연서명"}));
});
test("tracker reports cannot become confirmed schedules or results on their own",()=>{
  const secondary = ["https://krassemble.org/tu","https://namu.wiki/w/test"];
  const tentative = {...scheduled,provisional:true,note:"원문 확인 전",sources:secondary};
  assert.ok(check(tentative));
  assert.ok(!check({...tentative,provisional:false}));
  assert.ok(!check({...tentative,provisional:"yes"}));
  assert.ok(!check({...vote,provisional:true}));
  assert.ok(!check({...vote,sources:secondary}));
  assert.ok(!check({...scheduled,venue:undefined,note:undefined}));
  assert.ok(!sourceLabel("https://krassemble.org.evil.example/tu"));
  assert.ok(!sourceLabel("https://namu.wiki/"));
});
test("separate campuses stay distinct and each meeting is listed once",()=>{
  const meetings = seed.events.filter(e=>e.status!=="발표");
  assert.equal(new Set(meetings.map(e=>[e.school,e.campus].join("/"))).size,meetings.length);
  assert.deepEqual(meetings.filter(e=>e.school==="전남대학교").map(e=>e.campus).sort(),["광주","여수"]);
  assert.equal(meetings.filter(e=>e.school==="동아대학교").length,1);
});

test("a tentative date without a time stays on the KST calendar through that day",()=>{
  const notice = {...scheduled, provisional:true, time:undefined, note:"시각 미정",
    sources:["https://siguk-today.com/schools/bufs/"]};
  const start = Date.parse(notice.date+"T00:00:00+09:00");
  assert.ok(check(notice));
  assert.equal(category(notice,start-1),"일정");
  assert.equal(category(notice,start+86400000-1),"일정");
  assert.equal(category(notice,start+86400000),"확인 중");
  assert.ok(!check({...notice, note:undefined}));
  assert.ok(!check({...notice, provisional:false, sources:scheduled.sources}));
  assert.ok(!check({...notice, provisional:false, time:"15:00"}));
  assert.equal(sourceLabel(notice.sources[0]),"시국 투데이");
  assert.equal(sourceLabel("https://siguk-today.com.invalid/schools/bufs/"),"");
});

test("a decision against convening uses its decision date, not a meeting time",()=>{
  const item = {id:"decision", school:"대학", status:"무산", decisionOnly:true,
    date:seed.updatedAt.slice(0,10), note:"소집 요건 미달", sources:scheduled.sources};
  assert.ok(check(item));
  assert.equal(timeLabel(item),"미개최 결정");
  assert.equal(category(item,now),"결과");
  assert.equal(timeLabel({...item,decisionOnly:undefined}),"당초 예정");
  for (const change of [{time:"13:00"},{venue:"체육관"},{status:"예정"},{attendance:1},
    {votes:vote.votes},{date:"2099-12-31"},{provisional:true},{decisionOnly:"true"},{note:""}])
    assert.ok(!check({...item,...change}));
  assert.equal(sourceLabel("https://www.imaeil.com/page/view/2026122810291733201"),"매일신문");
  assert.ok(!sourceLabel("https://imaeil.com.invalid/article"));
});

test("assembly reports from Christian Daily and Veritas use verified publication hosts",()=>{
  assert.equal(sourceLabel("https://www.christiandaily.co.kr/news/170206"), "기독일보");
  assert.equal(sourceLabel("https://veritas.kr/news/39890"), "베리타스");
  assert.equal(sourceLabel("https://veritas.kr.example.org/news/39890"), "");
  assert.equal(sourceLabel("https://christiandaily.co.kr@example.org/news/170206"), "");
});

test("assembly coverage accepts The Fact news and Issue Valley without lookalike hosts", () => {
  assert.equal(sourceLabel("https://news.tf.co.kr/read/national/2408009.htm"), "더팩트");
  assert.equal(sourceLabel("https://www.issuevalley.com/news/articleView.html?idxno=59147"), "이슈밸리");
  assert.equal(sourceLabel("https://news.tf.co.kr.example.org/read/national/2408009.htm"), "");
  assert.equal(sourceLabel("https://issuevalley.com@example.org/news/"), "");
});
