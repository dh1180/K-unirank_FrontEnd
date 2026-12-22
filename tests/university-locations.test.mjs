import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import ts from "typescript";
import * as i18n from "../src/lib/i18n.mjs";
import { EstablishmentBadge } from "./establishment-badge.mjs";
const require=createRequire(import.meta.url),React=require("react");
const {renderToStaticMarkup}=require("react-dom/server");
const exports={};
const code=ts.transpileModule(readFileSync(new URL("../src/components/UniversityLocations.tsx",import.meta.url),"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;
vm.runInNewContext(code,{exports,require:name=>name==="next/link"?{__esModule:true,default:({children,...props})=>React.createElement("a",props,children)}:name==="@/components/Icon"?{Icon:()=>null}:name==="@/components/EstablishmentBadge"?{EstablishmentBadge}:name==="@/lib/i18n.mjs"?i18n:require(name)});
const base={id:256,name:"을지대학교",address:"경기도 성남시 수정구 산성대로 553",region:"경기도",establishmentType:"사립",universityType:"대학교"};
test("each campus retains its address and points to its own university detail, including from a sibling page",()=>{
 const campuses=[{key:"a",universityId:256,universityName:"을지대학교",label:"성남캠퍼스",address:base.address},{key:"b",universityId:444,universityName:"을지대학교 대전캠퍼스",label:"대전캠퍼스",address:"대전광역시 중구 계룡로771번길 77"},{key:"c",universityId:546,universityName:"을지대학교 의정부캠퍼스",label:"의정부캠퍼스",address:"경기도 의정부시 동일로 712"}];
 for(const id of [256,444,546]) {
  const html=renderToStaticMarkup(React.createElement(exports.UniversityLocations,{university:{...base,id,campuses}}));
  assert.match(html,/data-kind="private">사립</);
  for(const c of campuses){assert.ok(html.includes(`/universities/${c.universityId}/#${c.key}`));assert.ok(html.includes(c.address));}
  assert.match(html,/3개 소재지/);assert.equal((html.match(/현재 대학/g)||[]).length,1);
 }
});
test("older API responses retain the primary address and missing data gets an explicit empty state",()=>{
 const html=renderToStaticMarkup(React.createElement(exports.UniversityLocations,{university:base}));
 assert.ok(html.includes(base.address));assert.match(html,/1개 소재지/);
 const empty=renderToStaticMarkup(React.createElement(exports.UniversityLocations,{university:{...base,address:null}}));
 assert.match(empty,/등록된 주소 정보가 없습니다/);assert.doesNotMatch(empty,/undefined|null/);
});
test("multi-campus single university marks only the primary campus as current and others as belonging campuses",()=>{
 const kangwon={...base,id:14,name:"강원대학교",campuses:[
  {key:"k1",universityId:14,universityName:"강원대학교",label:"춘천캠퍼스",address:"강원특별자치도 춘천시 강원대학길 1"},
  {key:"k2",universityId:14,universityName:"강원대학교",label:"강릉캠퍼스",address:"강원특별자치도 강릉시 죽헌길 7"},
  {key:"k3",universityId:14,universityName:"강원대학교",label:"원주캠퍼스",address:"강원특별자치도 원주시 흥업면 남원로 150"},
 ]};
 const html=renderToStaticMarkup(React.createElement(exports.UniversityLocations,{university:kangwon}));
 assert.equal((html.match(/현재 대학/g)||[]).length,1);
 assert.equal((html.match(/소속 캠퍼스/g)||[]).length,2);
});
