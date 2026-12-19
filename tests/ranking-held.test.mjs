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
const require=createRequire(import.meta.url),React=require("react");
const {renderToStaticMarkup}=require("react-dom/server");
test("held universities retain values, explain evidence and never receive structured numeric ranks",async()=>{
  const structured=[],exports={},titles=[];
  const row={universityId:1,name:"대학A",logoPath:null,region:"서울",value:91,sampleCount:3,sourceUrl:"",year:2026};
  const data={metric:{label:"백분위 70% 컷",kind:"백분위",description:"공개값",ascending:false},selectedYear:2026,availableYears:[2026],regions:[],totalCount:2,page:0,size:40,hasNext:false,
    items:[{...row,rank:1},{...row,universityId:2,name:"대학B",rank:null,rankAssessment:{held:true,selectiveCount:2,totalCount:3,reviewedCount:3,evidence:[{id:"sample",scope:"일반전형",reason:"우수 2영역 반영",sourceUrl:"https://www.adiga.kr/"}]}}]};
  const code=ts.transpileModule(readFileSync(new URL("../src/components/DataRanking.tsx",import.meta.url),"utf8"),{fileName:"DataRanking.tsx",compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;
  vm.runInNewContext(code,{exports,require:name=>{
    if(name==="next/link")return {__esModule:true,default:({children,...props})=>React.createElement("a",props,children)};
    if(name==="@/lib/rankings")return {dataRanking:async()=>data};
    if(name==="@/lib/query.mjs")return query;
    if(name==="@/lib/site-policy.mjs")return site;
    if(name==="@/lib/i18n.mjs")return i18n;
    if(name==="@/lib/regions.mjs")return regions;
    if(name==="@/lib/currency")return {formatForeignReference:()=>null,regularDegreeBadge:()=>null};
    if(name==="@/lib/seo-server")return {getRequestLocale:async()=>"ko",translateServerText:t=>t,translateServerUniversity:t=>t};
    if(name==="@/components/StructuredData")return {StructuredData:({data})=>{structured.push(data);return null;}};
    if(name==="@/components/RankingImageExport")return {RankingImageExport:({title})=>{titles.push(title); return null;}};
    if(name==="@/components/RankingSwitcherTabs")return {RankingSwitcherTabs:({edition})=>edition||null};
    if(name.startsWith("@/components/"))return new Proxy({},{get:()=>({children})=>children||null});
    return require(name);
  }});
  const html=renderToStaticMarkup(await exports.DataRanking({slug:"admissions",search:{phase:"JEONGSI"}}));
  assert.match(html, /<table/);
  assert.doesNotMatch(html, /rank-scale/);
  assert.equal((html.match(/<td class="rank-result" colspan="2"><a /gi) || []).length, 2);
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
  const official=renderToStaticMarkup(await exports.DataRanking({slug:"employment-rate",search:{year:"2025"}}));
  assert.match(official, /data-rank="121" aria-label="121위">121</);
  assert.match(official, /<strong>서울과학기술대학교<\/strong>/);
  assert.equal((official.match(/scope="col"/g) || []).length, 5);
  assert.match(official, /type="hidden" name="year" value="2025"/);
  assert.match(official, /rank-mobile-info">서울<\/small>/);
  assert.doesNotMatch(official, /공시연도|2025년|rank-sample|표본/);
  assert.match(titles[0], /2026/);
  assert.match(titles[1], /취업률/);
  assert.doesNotMatch(titles[1], /2025/);
});
