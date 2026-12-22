import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
import * as query from "../src/lib/query.mjs";
import * as site from "../src/lib/site-policy.mjs";
import * as i18n from "../src/lib/i18n.mjs";
import * as regions from "../src/lib/regions.mjs";
import { EstablishmentBadge } from "./establishment-badge.mjs";
const require=createRequire(import.meta.url),React=require("react");
const {renderToStaticMarkup}=require("react-dom/server");
test("held universities retain values, explain evidence and never receive structured numeric ranks",async()=>{
  const structured=[],exports={},directory=new Map();
  const row={universityId:1,name:"대학A",logoPath:null,region:"서울",value:91,sampleCount:3,sourceUrl:"",year:2026};
  const data={metric:{label:"백분위 70% 컷",kind:"백분위",description:"공개값",ascending:false},selectedYear:2026,availableYears:[2026],regions:[],totalCount:2,page:0,size:40,hasNext:false,
    items:[{...row,rank:1},{...row,universityId:2,name:"대학B",rank:null,rankAssessment:{held:true,selectiveCount:2,totalCount:3,reviewedCount:3,evidence:[{id:"sample",scope:"일반전형",reason:"우수 2영역 반영",sourceUrl:"https://www.adiga.kr/"}]}}]};
  const code=ts.transpileModule(readFileSync(new URL("../src/components/DataRanking.tsx",import.meta.url),"utf8"),{fileName:"DataRanking.tsx",compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;
  vm.runInNewContext(code,{exports,require:name=>{
    if(name==="next/link")return {__esModule:true,default:({children,prefetch,...props})=>React.createElement("a",props,children)};
    if(name==="@/lib/directory")return {directoryIndex:async()=>directory};
    if(name==="@/components/EstablishmentBadge")return {EstablishmentBadge};
    if(name==="@/components/SchoolActions")return {SchoolActions:({id,name})=>React.createElement("button",{"data-id":id},name)};
    if(name==="@/lib/rankings")return {dataRanking:async()=>data};
    if(name==="@/lib/query.mjs")return query;
    if(name==="@/lib/site-policy.mjs")return site;
    if(name==="@/lib/i18n.mjs")return i18n;
    if(name==="@/lib/regions.mjs")return regions;
    if(name==="@/lib/currency")return {formatForeignReference:()=>null,regularDegreeBadge:()=>null};
    if(name==="@/lib/seo-server")return {getRequestLocale:async()=>"ko",translateServerText:t=>t,translateServerUniversity:t=>t};
    if(name==="@/components/StructuredData")return {StructuredData:({data})=>{structured.push(data);return null;}};
    if(name==="@/components/RankingSwitcherTabs")return {RankingSwitcherTabs:({edition})=>edition||null};
    if(name.startsWith("@/components/"))return new Proxy({},{get:()=>({children})=>children||null});
    return require(name);
  }});
  const html=renderToStaticMarkup(await exports.DataRanking({slug:"admissions",search:{phase:"JEONGSI"}}));
  assert.match(html, /<table/);
  assert.match(html, /<button data-id="1">대학A<\/button>/);
  assert.match(html, /<button data-id="2">대학B<\/button>/);
  assert.match(html, /rank-score-caption">백분위 70% 컷/);
  assert.match(html, /left:91%/);
  assert.equal((html.match(/class="rank-scale"/g) || []).length, 1);
  assert.equal((html.match(/scope="col"/g) || []).length, 5);
  assert.match(html, /colSpan="5"/i);
  // Hiding an entire region cell on phones leaves a phantom column
  // when the five-column evidence row is present.
  assert.equal((html.match(/<td class="rank-area"><span>서울<\/span><\/td>/g) || []).length, 2);
  assert.equal((html.match(/rank-mobile-info">서울<\/small>/g) || []).length, 2);
  assert.match(html, /2026학년도/);
  assert.doesNotMatch(html, /표본|3건|rank-sample/);
  assert.match(html, /<th scope="row"/);
  assert.match(html, /\/admissions\/university\/1\/\?year=2026&amp;phase=JEONGSI/);
  assert.doesNotMatch(html, /기존 대학 단위 입결 집계값/);
  assert.match(html,/순위 산정 보류/);assert.match(html,/—/);assert.match(html,/보류 근거 보기/);assert.match(html,/3개 중/);assert.match(html,/91\.00/);
  assert.match(html,/www.adiga.kr/);assert.doesNotMatch(html,/NaN|null위|undefined/);
  assert.equal(structured[0].mainEntity.itemListElement.length,1);
  assert.equal(structured[0].mainEntity.itemListElement[0].position,1);
  assert.match(structured[0].mainEntity.itemListElement[0].item.name,/대학A/);

  const indicator = {...row, name:"서울과학기술대학교", rank:121, year:2025};
  Object.assign(data, {
    metric: {label:"취업률",kind:"percent",description:"졸업생 취업 현황",ascending:false},
    selectedYear:2025, availableYears:[2024,2025], items:[indicator], totalCount:1,
  });
  directory.set(1,{establishmentType:"국립"});
  const official=renderToStaticMarkup(await exports.DataRanking({slug:"employment-rate",search:{year:"2025"}}));
  assert.match(official, /data-rank="121" aria-label="121위">121</);
  assert.match(official, /<strong>서울과학기술대학교<\/strong>/);
  assert.equal((official.match(/scope="col"/g) || []).length, 5);
  assert.match(official, /type="hidden" name="year" value="2025"/);
  assert.match(official, /rank-mobile-info"><span class="ku-establishment-area"><span class="ku-establishment" data-kind="national">국립<\/span><span class="ku-establishment-dot"> · <\/span>서울/);
  assert.equal((official.match(/data-kind="national"/g)||[]).length,2);
  assert.doesNotMatch(official, /공시연도|2025년|rank-sample|표본/);
  for (const markup of [html, official]) {
    assert.match(markup, /class="rank-help"/);
    assert.doesNotMatch(markup, /이미지 저장|ranking-export-btn/);
  }
});

test("all ranking routes expose one comparison tray and the active criterion",()=>{
  const exports = {};
  const code=ts.transpileModule(readFileSync(new URL("../src/components/RankingSwitcherTabs.tsx",import.meta.url),"utf8"),{
    fileName:"RankingSwitcherTabs.tsx",
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX},
  }).outputText;
  vm.runInNewContext(code,{exports,require:name=>{
    if(name==="next/link")return {__esModule:true,default:({children,prefetch,...props})=>React.createElement("a",props,children)};
    if(name==="@/lib/i18n.mjs")return i18n;
    if(name==="@/components/SchoolActions")return {SelectionBar:({locale})=>React.createElement("aside",{"data-bar":locale})};
    return require(name);
  }});
  for (const [activeKey,label] of [["admissions","입결 순위"],["preference","선호도 순위"],["average-tuition","평균 등록금"]]) {
    const html=renderToStaticMarkup(exports.RankingSwitcherTabs({activeKey,locale:"ko"}));
    assert.equal((html.match(/data-bar="ko"/g)||[]).length,1);
    const desktop=html.match(/<div class="rank-indicators">(.*?)<\/div>/)?.[1];
    const mobile=html.match(/<details class="rank-more-menu">.*?<div>(.*?)<\/div><\/details>/)?.[1];
    assert.ok(desktop && mobile);
    assert.equal((desktop.match(/<a /g)||[]).length,7);
    assert.equal(mobile,desktop);
    assert.ok(html.includes(activeKey==="average-tuition" ? '<summary class="selected">평균 등록금' : '<summary>공시 지표'));
    assert.ok(html.includes('aria-current="page">'+label+'</a>'));
  }
});

test("preference rows preserve scoring, match counts, comparison and next results",()=>{
  const exports={};
  const code=ts.transpileModule(readFileSync(new URL("../src/app/ranking/PreferenceBoard.tsx",import.meta.url),"utf8"),{
    fileName:"PreferenceBoard.tsx",
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX},
  }).outputText;
  vm.runInNewContext(code,{exports,require:name=>{
    if(name==="next/link")return {__esModule:true,default:({children,prefetch,scroll,...props})=>React.createElement("a",props,children)};
    if(name==="@/lib/i18n.mjs")return i18n;
    if(name==="@/lib/regions.mjs")return regions;
    if(name==="@/lib/seo-server")return {translateServerText:t=>t,translateServerUniversity:t=>t};
    if(name==="@/components/UniversityLogo")return {UniversityLogo:()=>null};
    if(name==="@/components/EstablishmentBadge")return {EstablishmentBadge};
    if(name==="@/components/SchoolActions")return {SchoolActions:({id})=>React.createElement("button",{"data-id":id})};
    return require(name);
  }});
  const first={university_id:11,rank:121,name:"대학A",rating:1512.5,match_count:5,win_count:3,loss_count:2};
  const second={university_id:22,rank:122,name:"대학B",rating:1500};
  const html=renderToStaticMarkup(exports.PreferenceBoard({
    title:"선호도 순위",slug:"overall",ranking:[first,second],locale:"ko",
    schools:new Map([[11,{establishmentType:"국립",region:"서울"}]]),nextHref:"/ranking/?kind=four&show=160",
  }));
  assert.match(html,/class="preference-place">121</);
  assert.match(html,/data-kind="national">국립<\/span><span class="ku-establishment-dot"> · <\/span>서울/);
  assert.match(html,/1512\.50/);
  assert.match(html,/5전 · 3승 · 2패/);
  assert.equal((html.match(/class="preference-games"/g)||[]).length,1);
  assert.equal((html.match(/<button data-id=/g)||[]).length,2);
  assert.match(html,/href="\/ranking\/\?kind=four&amp;show=160"/);
});
