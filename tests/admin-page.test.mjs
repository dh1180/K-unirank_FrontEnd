import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import ts from 'typescript';
const require=createRequire(import.meta.url);
const React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
import * as helpers from '../src/lib/dashboard.mjs';
import {toQuery} from '../src/lib/query.mjs';

const modules = {
  'next/link': {__esModule:true,default:({children,prefetch,scroll,...props})=>React.createElement('a',props,children)},
  'next/navigation': {useRouter:()=>({refresh(){}})},
  '@/lib/dashboard.mjs': helpers,
  '@/lib/query.mjs': {toQuery},
  '@/components/UniversityLogo': {UniversityLogo: ({name})=>React.createElement('span',null,name)},
  '../workspace.css': {},
};
function loadTsx(file, overrides={}) {
  const exports={};
  const code=ts.transpileModule(readFileSync(new URL('../src/'+file+'.tsx',import.meta.url),'utf8'),{
    fileName:file+'.tsx',
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX},
  }).outputText;
  vm.runInNewContext(code,{exports,URLSearchParams,require:name=>overrides[name]??modules[name]??require(name)});
  return exports;
}
for (const name of ['Icon','SearchBox','Pagination','WorkspaceGate','MyPageClient','ComparisonPicker']) {
  modules['@/components/'+name]=loadTsx('components/'+name);
}
modules['./AdminActivity']=loadTsx('components/AdminActivity');
const dashboard=modules['@/components/AdminDashboard']=loadTsx('components/AdminDashboard');
test('admin page checks current server identity before fetching any operational data',async()=>{
  let identity=null;const calls=[];const exports=loadTsx('app/admin/page',{
    '@/lib/admin-server': {adminServiceHealth:async()=>[{name:'조회 API',status:'UP'}]},
    '@/lib/member-server': {memberRead:async path=>{
      calls.push(path);
      return path.endsWith('/me')?new Response(JSON.stringify(identity),{status:identity?200:401}):new Response(JSON.stringify({operator:'test-admin',generatedAt:'2026-11-02T06:00:00Z',latestAdmissionYear:2026,stats:[{label:'전체 회원',value:31}],suspiciousPercentiles:1,shingyeongjuExcluded:2,votesToday:3,skipsToday:4}));
    }},
  });
  let html=renderToStaticMarkup(await exports.default());
  assert.match(html,/관리자 로그인/);assert.deepEqual(calls,['/api/v1/member/me']);
  identity={id:2,username:'ordinary',admin:false};calls.length=0;
  html=renderToStaticMarkup(await exports.default());
  assert.match(html,/관리자 권한이 필요/);assert.deepEqual(calls,['/api/v1/member/me']);
  assert.doesNotMatch(html,/전체 회원|최근 7일 대학 투표/);
  identity={id:1,username:'test-admin',admin:true};calls.length=0;
  html=renderToStaticMarkup(await exports.default());
  assert.match(html,/사이트 운영 현황/);assert.match(html,/최근 7일 대학 투표/);
  assert.deepEqual(calls,['/api/v1/member/me','/api/v1/admin/overview']);
});

const markup=(Component, props)=>renderToStaticMarkup(React.createElement(Component,props));
test('AI filter renders only matching rows, including the requested sort',()=>{
  const rows=[['fast',500,10],['done',200,5],['slow',429,5050],['retry',422,0]]
    .map(([username,status_code,elapsed_ms])=>({username,status_code,elapsed_ms,created_at:'2026-11-02T06:00:00Z'}));
  const html=markup(dashboard.AdminDashboard,{
    data:{recentAiRequests:rows,aiUsage:{requests:4,successes:1,users:4,average_ms:1266}},
    status:'error',order:'slow',tab:'ai',page:0,
  });
  assert.match(html,/slow.*fast/s);
  assert.doesNotMatch(html,/>done<|>retry<|NaN/);
  assert.match(html,/25\.0%/);
});
test('member pagination preserves search and state, quality pagination preserves type',()=>{
  const props={data:{},listing:{page:1,items:[],total:41,hasNext:true},state:'active',kind:'range',q:'A&B'};
  const members=markup(dashboard.AdminDashboard,{...props,tab:'members'});
  assert.match(members, /class="ku-search-box"><svg.*?type="search".*?<button type="submit">검색<\/button>/s);
  assert.match(members,/q=A%26B&amp;state=active&amp;page=2/);
  const quality=markup(dashboard.AdminDashboard,{...props,tab:'quality'});
  assert.match(quality,/kind=range&amp;page=2/);
  assert.doesNotMatch(quality,/A%26B/);
  assert.doesNotMatch(members, /page=3#admin-results/);
  assert.match(quality, /page=3#admin-results/);
});
test('numbered links keep filters and anchors, with one-based labels and zero-based URLs',()=>{
  const {Pagination}=modules['@/components/Pagination'];
  const render=(page, totalCount, locale='ko')=>markup(Pagination,{
    href:'/admissions/compare/',anchor:'comparison-results',params:{q:'A&B',year:2025},
    page,pageSize:60,totalCount,locale,
  });
  const labels=html=>[...html.matchAll(/>([0-9]+|…)<[/]/g)].map(match=>match[1]);
  assert.equal(render(0,0),'');
  assert.equal(render(0,60),'');
  assert.deepEqual(labels(render(0,61)),['1','2']);
  const first=render(0,601);
  assert.deepEqual(labels(first),['1','2','3','4','5','…','11']);
  assert.match(first,/aria-label="이전" aria-disabled="true"/);
  assert.match(first,/q=A%26B&amp;year=2025&amp;page=10#comparison-results"[^>]*>11</);
  const middle=render(5,601,'en');
  assert.deepEqual(labels(middle),['1','…','4','5','6','7','8','…','11']);
  assert.match(middle,/aria-current="page" aria-label="Page 6">6</);
  assert.match(middle,/page=4#comparison-results" rel="prev"/);
  assert.match(middle,/page=6#comparison-results" rel="next"/);
  assert.match(render(1,360,'ja'),/aria-label="2ページ"/);
  const last=render(10,601,'zh');
  assert.deepEqual(labels(last),['1','…','7','8','9','10','11']);
  assert.match(last,/aria-label="下一页" aria-disabled="true"/);
  assert.doesNotMatch(last,/page=11#/);
});

test('vote history links use 20 rows per page and return to the list',async()=>{
  const history=loadTsx('app/mypage/history/page',{
    '../../workspace.css':{},
    '@/lib/member-server':{memberRead:async()=>Response.json({total:41,skipped:0,items:[],hasNext:true})},
  });
  const html=renderToStaticMarkup(await history.default({searchParams:Promise.resolve({page:'1'})}));
  assert.match(html,/\/mypage\/history\/\?page=2#history-results"[^>]*>3</);
  assert.doesNotMatch(html,/page=3#history-results/);
});

test('favorites render independently when a list fails, and signed-out visitors do not request lists',async()=>{
  const calls=[];
  let authorized=false;
  const page=loadTsx('app/mypage/page',{
    '@/lib/member-server':{memberRead:async path=>{
      calls.push(path);
      if (path.endsWith('/me')) return Response.json({id:3,username:'sample',admin:false},{status:authorized?200:401});
      return path.endsWith('units')?null:Response.json([{id:7,name:'예시대학교',region:'경남'}]);
    }},
  });
  const guest=renderToStaticMarkup(await page.default());
  assert.match(guest,/로그인하고 관심 목록 보기/);
  assert.deepEqual(calls,['/api/v1/member/me']);
  authorized=true;
  const signedIn=renderToStaticMarkup(await page.default());
  assert.match(signedIn,/예시대학교/);
  assert.match(signedIn,/학과 목록을 불러오지 못했어요/);
  assert.doesNotMatch(signedIn,/관리자 페이지/);
});
test('comparison rejects non-favorites before querying reference data',async()=>{
  const calls=[];
  const page=loadTsx('app/mypage/compare/page',{
    '../../workspace.css':{},
    '@/lib/member-server':{memberRead:async()=>Response.json([{id:1,name:'가대'},{id:2,name:'나대'}])},
    '@/lib/api':{apiGet:async path=>{calls.push(path);return {year:2026,cuts:[]}}},
  });
  const compare=async ids=>renderToStaticMarkup(await page.default({searchParams:Promise.resolve({university:ids})}));
  assert.match(await compare(['1','9']),/다시 선택/);
  assert.equal(calls.length,0);
  assert.match(await compare(['1','2']),/공개 입결 비교/);
  assert.equal(calls.length,2);
});
