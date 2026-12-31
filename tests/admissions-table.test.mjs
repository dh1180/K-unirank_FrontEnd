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

test('2025 labels keep stage, final offers and school-specific totals distinct',()=>{
  const items=[
    ['INITIAL_CSAT_PERCENTILE_AVG','최초합격자 수능 평균 백분위'],
    ['ENROLLED_CSAT_PERCENTILE_AVG','등록자 수능 평균 백분위'],
    ['INITIAL_CSAT_GRADE_AVG','최초합격자 수능 평균등급'],
    ['ENROLLED_CSAT_GRADE_AVG','등록자 수능 평균등급'],
    ['GENERAL_HS_STUDENT_GRADE_AVG','일반고 입학생 학생부 평균등급'],
    ['GENERAL_HS_STUDENT_GRADE_70_CUT','일반고 입학생 학생부 70% 컷'],
    ['ADMITTED_CSAT_SCORE_80_CUT','최종합격자 수능 환산점수 80% 컷'],
    ['ADMITTED_CSAT_SCORE_AVG','합격자 수능 환산점수 평균'],
    ['COLLEGE_FINAL_TOP2_GRADE','최종합격자 수능 상위 2영역 평균등급'],
    ['COLLEGE_FINAL_TOP2_PERCENTILE','최종합격자 수능 상위 2영역 평균 백분위'],
    ['COLLEGE_FINAL_SCHOOL_GRADE','최종합격자 학생부 등급'],
    ['COLLEGE_FINAL_TOTAL_SCORE','최종합격자 환산총점'],
    ['COLLEGE_FINAL_CSAT_SCORE','최종합격자 수능 환산점수'],
    ['COLLEGE_ADMITTED_CSAT_GRADE_80_CUT','합격자 수능등급 80% 컷'],
    ['COLLEGE_ADMITTED_STUDENT_GRADE_80_CUT','합격자 학생부 80% 컷'],
    ['COLLEGE_CSAT_SCORE_GUIDE_AVERAGE','수능 환산점수 평균'],
    ['STUDENT_GRADE_STAGE1_AVG','1단계 합격자 학생부 평균'],
    ['STUDENT_GRADE_STAGE1_80_CUT','1단계 합격자 학생부 80% 컷'],
    ['ADMITTED_GRADE_70_CUT','최종합격 학생부 70% 컷'],
    ['COLLEGE_STUDENT_GUIDE_AVERAGE','학생부 평균등급'],
    ['COLLEGE_CSAT_GRADE_GUIDE_MINIMUM','수능 최저등급'],
    ['COLLEGE_CSAT_PERCENTILE_GUIDE_MINIMUM','수능 최저 백분위'],
    ['CSAT_SUM_SCORE_300_AVG','수능 백분위 합 평균(300점 만점)'],
  ];
  for(const [code,ko] of items) {
    assert.equal(api.metricLabel(code),ko);
    for(const lang of ['en','ja','zh']) {
      const label=api.metricLabel(code,lang);
      assert.ok(label && label!==ko && label!==code.replaceAll('_',' '));
    }
  }
  const scores=['AVG','70_CUT','50_CUT'].map((suffix,i)=>({
    code:'CSAT_SUM_SCORE_400_'+suffix,value:[392.52,392,392.6][i],unit:'점'
  }));
  assert.deepEqual(metrics.summaryMetrics({phase:'JEONGSI',metrics:scores}),[scores[2],scores[1]]);
  const html=render({admissionYear:2025,metrics:scores});
  assert.match(html,/수능 백분위 합 70% 컷\(400점 만점\)/);
  assert.ok(html.includes('392.60') && !html.includes('CSAT SUM SCORE'));
});

test('2025 vocational college summaries preserve offer groups and distinguish averages from cutoffs',()=>{
  for(const pair of [
    ['COLLEGE_FINAL_TOP2_PERCENTILE','COLLEGE_FINAL_TOP2_GRADE'],
    ['COLLEGE_CSAT_AVERAGE','COLLEGE_ADMITTED_CSAT_GRADE_80_CUT'],
    ['COLLEGE_STUDENT_AVERAGE','COLLEGE_ADMITTED_STUDENT_GRADE_80_CUT'],
  ]) {
    const values=pair.map(code=>({code,value:code.includes('PERCENTILE')?66:4,unit:code.includes('PERCENTILE')?'백분위':'등급'}));
    assert.deepEqual(metrics.summaryMetrics({phase:'JEONGSI',metrics:[...values].reverse()}),values);
  }
});
