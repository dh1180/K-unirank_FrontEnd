import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import * as runtime from 'react/jsx-runtime';
import ts from 'typescript';
import * as metrics from '../src/lib/admission-metrics.mjs';
import * as localeTools from '../src/lib/i18n.mjs';
import { translateText } from '../src/lib/i18n-phrases.mjs';

const filename = new URL('../src/components/AdmissionsTable.tsx',import.meta.url);
const compiled = ts.transpileModule(readFileSync(filename,'utf8'),{
  compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}
});
const modules={
  'react/jsx-runtime':runtime,'next/link':{default:'a'},
  '@/lib/admission-metrics.mjs':metrics,'@/lib/i18n.mjs':localeTools,
  '@/components/UniversityLogo':{UniversityLogo:()=>null},
  '@/lib/seo-server':{translateServerUniversity:s=>s,translateServerText:translateText}
};
const api={};
new Function('exports','require',compiled.outputText)(api,k=>modules[k]);
const row={id:1,admissionYear:2026,universityId:29,universityName:'KBU',recruitmentUnitId:9209,
  recruitmentUnitName:'Social work',phase:'JEONGSI',selectionName:'General',sourceType:'PORTAL',
  competitionRate:34.67,recruitmentCount:4,metrics:[]};
const render=(overrides,locale='ko')=>renderToStaticMarkup(api.AdmissionsTable({items:[{...row,...overrides}],locale}));

test('combined and per-track rates appear together, with source links inside desktop and mobile details',()=>{
  const values={csatCompetitionRate:39.5,schoolCompetitionRate:25,supplementalSourceUrl:'https://example.org/report.pdf'};
  for(const lang of ['ko','en','ja','zh']){
    const html=render(values,lang);
    const before=html.split('<details')[0];
    for(const n of ['34.67','39.50','25.00']) assert.ok(before.includes(n));
    assert.ok(!before.includes('report.pdf'));
    assert.equal(html.split('<details').filter(s=>s.includes('report.pdf')).length,2);
    for (const code of ['ADMITTED_SCHOOL_AVERAGE','ADMITTED_SCHOOL_80_CUT']) {
      assert.equal(/[가-힣]/.test(api.metricLabel(code,lang)),lang==='ko');
    }
  }
  assert.doesNotMatch(render({...values,phase:'SUSI'}),/39\.50|25\.00/);
  assert.doesNotMatch(render({supplementalSourceUrl:'javascript:alert(0)'}),/javascript:/);
  assert.doesNotMatch(render({}),/통합|supplemental-source/);
});

test('a shared quota is distinct from an individual seat count and zero applicants stay visible',()=>{
  const item={universityId:68,phase:'SUSI',sharedQuota:true,recruitmentCount:null,applicantCount:0,competitionRate:null};
  const html=render(item);
  assert.match(html,/공동 모집/);
  assert.match(html,/지원인원 0/);
  assert.doesNotMatch(render({...item,sharedQuota:false}),/공동 모집/);
  for (const universityId of [543,544]) assert.match(render({universityId,phase:'SUSI',applicantCount:37}),/지원인원 37/);
});

test('portal grades link to the portal and do not imply a campus admissions office source',()=>{
  const html=render({universityId:30,sourceType:'PROCOLLEGE',supplementalSourceUrl:'https://dreamgo1.procollege.kr/file.pdf#page=100'});
  assert.match(html,/전문대학포털 원문/);
  assert.doesNotMatch(html,/입학처 원문/);
});
