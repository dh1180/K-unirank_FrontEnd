import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
import { heldScore } from "../src/lib/admission-metrics.mjs";

const path = new URL("../src/lib/official-results.ts", import.meta.url);
const compiled = ts.transpileModule(readFileSync(path, "utf8"), {
  compilerOptions:{module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2020, esModuleInterop:true}
});
const api = {};
new Function("exports","require",compiled.outputText)(api,createRequire(path));

test("published tables keep all rounds, missing values, populations and source links",()=>{
  const all = api.selectOfficial(api.supplementIds,{metrics:"all"});
  assert.equal(all.length,633);
  assert.equal(new Set(all.map(row=>row.id)).size,633);
  assert.ok(all.every(r=>r.sourceUrl.startsWith("https://") && r.admissionYear===2026));
  assert.ok(all.every(r=>r.metrics.every(m=>Number.isFinite(m.value) && (m.unit!=="등급" || m.value>=1 && m.value<=9))));
  assert.equal(api.selectOfficial([121],{}).length,150);
  assert.equal(api.selectOfficial([239],{}).length,149);
  assert.equal(api.selectOfficial([10],{metrics:"all"}).length,316);
  assert.equal(api.selectOfficial([121],{q:"동양미래 기계공학과",phase:"JEONGSI"})[0].metrics[0].value,66.5);
  assert.equal(api.selectOfficial([10],{q:"간호학부 일반고 수시1차"})[0].competitionRate,11.7);
  assert.equal(api.selectOfficial([239],{year:2027}).length,0);
  assert.equal(api.selectOfficial([239],{kind:"four"}).length,0);
  assert.deepEqual(api.selectOfficial([121],{q:"기계공학과 일반고 수시2차"})[0].metrics.map(m=>m.value),[780]);
});

test("mixed upstream and supplement pages never skip or duplicate entries",()=>{
  const extra=api.selectOfficial([121],{metrics:"all"});
  for(const totalCount of [0,1,19,20,21,59,200]){
    const rows=Array.from({length:totalCount},(_,i)=>({id:i+1}));
    const result=[];
    for(let page=0;page<30;page++){
      const part=api.appendOfficial({items:rows.slice(20*page,20*(page+1)),totalCount},extra,page,20);
      assert.equal(part.totalCount,totalCount+extra.length);
      assert.ok(part.items.length<=20);
      result.push(...part.items);
      if(!part.hasNext)break;
    }
    assert.deepEqual(result,[...rows,...extra]);
  }
});

test("KBC minimum is gated on degree, round, rate and average",()=>{
  const sample={universityId:33,admissionYear:2026,phase:"SUSI",selectionName:"수시1차 일반전형",
    recruitmentUnitName:"군사학과",competitionRate:3.55,metrics:[{code:"STUDENT_GRADE_MEAN",value:7.3}]};
  const added=api.addKbcMinimum(sample);
  assert.equal(added.metrics[1].value,8.6);
  assert.equal(api.addKbcMinimum(added).metrics.length,2);
  for(const diff of [{competitionRate:3},{selectionName:"수시2차 일반전형"},{admissionYear:2025},{universityId:34}]){
    assert.equal(api.addKbcMinimum({...sample,...diff}).metrics.length,1);
  }
});

test("do not suppress valid grade 1 or a positive recruitment count",()=>{
  const suspect={universityId:39,admissionYear:2026,phase:"JEONGSI",
    metrics:[50,70].map(c=>({code:"CSAT_CONVERTED_SCORE_"+c+"_CUT",value:1}))};
  assert.ok(heldScore(suspect));
  assert.ok(!heldScore({...suspect,recruitmentCount:1}));
  assert.ok(!heldScore({...suspect,metrics:[{code:"STUDENT_GRADE_MEAN",value:1}]}));
  assert.ok(!heldScore({...suspect,metrics:[...suspect.metrics,{code:"CSAT_MATH_PERCENTILE_70_CUT",value:45}]}));
});

test("current names are kept once, in Korean order, with former search aliases",()=>{
  const schools=["홍익대학교","인천재능대학교","재능대학교","가톨릭대학교","강원관광대학교"].map((name,id)=>({id,name}));
  assert.deepEqual(api.currentDirectory(schools).map(s=>s.name),["가톨릭대학교","재능대학교","홍익대학교"]);
  assert.equal(api.currentQuery("인천재능대 간호"),"재능대학교 간호");
});

test("school detail and search both consume the same edition, without doubling API rows",async()=>{
  const {toQuery}=await import("../src/lib/query.mjs");
  const code=ts.transpileModule(readFileSync(new URL("../src/lib/api.ts",import.meta.url),"utf8"),{
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}
  }).outputText;
  const list=api.selectOfficial([33],{phase:"JEONGSI"}).map((item,i)=>({
    ...item,id:800+i,recruitmentUnitId:100+i,officialSupplement:false
  }));
  function client(rows) {
    const exports={}, calls=[], requests=[];
    const modules={"server-only":{},"next/navigation":{},"@/lib/query.mjs":{toQuery},
      "@/lib/i18n-search.mjs":{hasNonKoreanQuery:()=>false},"./official-results":api};
    const fakeFetch=async url=>{
      calls.push(url.pathname);
      requests.push(url);
      return {ok:true,status:200,json:async()=>url.pathname.endsWith("/overview")
        ? {admissions:{year:2026,resultCount:50+rows.length,susiCount:50,jeongsiCount:rows.length,ranges:[]}}
        : {items:rows,selectedYear:2026,totalCount:rows.length,
            totalPages:rows.length?1:0,page:0,size:20,hasNext:false}};
    };
    new Function("exports","require","process","fetch",code)(exports,k=>modules[k],{env:{API_INTERNAL_URL:"https://example.invalid"}},fakeFetch);
    return { ...exports,calls,requests };
  }
  const kbc=client(list);
  const regular=await kbc.universityAdmissions(33,0,2026,"public",{phase:"JEONGSI"});
  assert.deepEqual(regular.items.map(r=>[r.recruitmentUnitName,r.competitionRate,...r.metrics.map(m=>m.value),r.reserveRank]),
    [["간호학과(4년)",2.69,5,6.5,58],["물리치료학과(3년)",7.5,5.8,5.8,13]]);
  assert.deepEqual((await kbc.universityOverview(33)).admissions,{year:2026,resultCount:52,susiCount:50,jeongsiCount:2,ranges:[]});
  assert.deepEqual((await kbc.searchAdmissions({q:"경북전문대",phase:"JEONGSI"})).items,regular.items);
  assert.equal(kbc.calls.length,3);
  const archive=client([]);
  const filters={q:"경영",phase:"SUSI",track:"student"};
  for (const page of [0,1]) {
    await archive.searchAdmissions({...filters,year:2025,page,size:20,metrics:"public"});
    await archive.universityAdmissions(1,page,2025,"public",filters);
    await archive.unitAdmissions(10,page,2025,"public");
    for (const url of archive.requests.slice(page*3)) {
      assert.equal(url.searchParams.get("year"),"2025");
      assert.equal(url.searchParams.get("page"),String(page));
      if (!url.pathname.includes("/units/")) {
        for (const [name,value] of Object.entries(filters)) assert.equal(url.searchParams.get(name),value);
      }
    }
  }
  assert.equal(archive.requests.length,6);
  await archive.unitAdmissions(10,1,undefined,"all");
  await archive.universityAdmissions(1,1,undefined,"all");
  assert.ok(archive.requests.slice(6).every(url=>!url.searchParams.has("year")));
  for (const [id,q] of [[10,"강동대"],[121,"동양미래"],[239,"오산대"],[33,"경북전문대"]]) {
    const empty=client([]);
    assert.equal((await empty.universityAdmissions(id,0,2026,"all")).totalCount,0);
    assert.deepEqual((await empty.searchAdmissions({q,metrics:"all",size:20})).items,[]);
    assert.equal(empty.calls.length,2);
  }
  assert.equal(api.currentQuery("고구려대 간호"),"나주대학교 간호");
});
