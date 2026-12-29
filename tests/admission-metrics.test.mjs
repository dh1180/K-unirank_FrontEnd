import test from 'node:test';
import assert from 'node:assert/strict';
import {summaryMetrics,publicMetricValid,heldScore,confirmedShift} from '../src/lib/admission-metrics.mjs';
const metric=(code,value=3,unit='등급')=>({code,value,unit});
test('50 and 70 grade cuts take precedence over converted scores everywhere',()=>{
 const row={phase:'SUSI',metrics:[metric('CONVERTED_SCORE_70_CUT',991,'점'),metric('STUDENT_GRADE_70_CUT'),metric('STUDENT_GRADE_50_CUT',2.7)]};
 assert.deepEqual(summaryMetrics(row).map(m=>m.code),['STUDENT_GRADE_50_CUT','STUDENT_GRADE_70_CUT']);
 row.metrics.pop();assert.deepEqual(summaryMetrics(row).map(m=>m.code),['STUDENT_GRADE_70_CUT']);
});
test('percentile pair first, converted pair used only when comparable cuts are unavailable',()=>{
 const row={phase:'JEONGSI',metrics:[metric('CSAT_CONVERTED_SCORE_50_CUT',700,'점'),metric('CSAT_CONVERTED_SCORE_70_CUT',680,'점'),metric('CSAT_PERCENTILE_MEAN_50_CUT',92,'백분위'),metric('CSAT_PERCENTILE_MEAN_70_CUT',90,'백분위')]};
 assert.deepEqual(summaryMetrics(row).map(m=>m.value),[92,90]);
 row.metrics.splice(2);assert.deepEqual(summaryMetrics(row).map(m=>m.value),[700,680]);
});
test('quarantine suspicious mean sentinel and impossible values while retaining real high scores',()=>{
 for(const value of [99.99,99.989,1,0,-1,101]) assert.equal(publicMetricValid(metric('CSAT_PERCENTILE_MEAN_70_CUT',value,'백분위')),false);
 for(const value of [99.9,100]) assert.equal(publicMetricValid(metric('CSAT_PERCENTILE_MEAN_70_CUT',value,'백분위')),true);
 assert.equal(publicMetricValid(metric('CSAT_KOREAN_PERCENTILE_70_CUT',100,'백분위')),true);
 assert.equal(publicMetricValid(metric('STUDENT_GRADE_70_CUT',99.99)),false);
 assert.equal(publicMetricValid(metric('CONVERTED_SCORE_70_CUT',1003,'점')),true);
});

test('published wait list numbers and final ranks are never scores',()=>{
  const metrics=['ADMISSION_FINAL_RANK','ADMISSION_RESERVE_RANK'].map(c=>metric(c,4,'번'));
  assert.equal(summaryMetrics({phase:'SUSI',metrics}).length,0);
});
test('1-seat non-disclosed KIU tracks must not show paired placeholders',()=>{
  const metrics=[50,70].map(c=>metric('CSAT_CONVERTED_SCORE_'+c+'_CUT',1,'점'));
  const row={admissionYear:2026,universityId:39,phase:'JEONGSI',recruitmentCount:1,selectionName:'농어촌학생전형',metrics};
  assert.ok(heldScore(row));
  assert.equal(heldScore({...row,selectionName:'일반전형'}),false);
  assert.equal(heldScore({...row,metrics:[...metrics,metric('GRADE',2)]}),false);
});

test('an unconfirmed shift is neither evening nor daytime',()=>{
  assert.equal(confirmedShift('정시모집 · 주야간 확인 중'),'');
  assert.equal(confirmedShift('수시1차 · 주간 · 파주캠퍼스'),'주간');
  assert.equal(confirmedShift('정시모집 · 야간'),'야간');
});
test('official score pairs are independent of database ordering',()=>{
  const metrics=[metric('FINAL_CSAT_POINTS',400,'점'),metric('FINAL_SCHOOL'),metric('FINAL_TOTAL',693,'점'),metric('FINAL_TOP2_PERCENTILE',81,'백분위')];
  assert.deepEqual(summaryMetrics({phase:'JEONGSI',metrics}).map(x=>x.value),[81,693]);
});

test("keep initial-offer grade cutoffs together and preserve average-only disclosures", () => {
  const avg = metric("INITIAL_GRADE_AVG", 5.63);
  const cuts = [metric("INITIAL_GRADE_50_CUT", 6), metric("INITIAL_GRADE_70_CUT", 6.3)];
  assert.deepEqual(summaryMetrics({phase:"SUSI",metrics:[avg,...cuts]}), cuts);
  assert.deepEqual(summaryMetrics({phase:"SUSI",metrics:[avg]}), [avg]);
  assert.equal(publicMetricValid(metric("ENROLLED_CSAT_POINTS_AVG",393.13,"점")), true);
  assert.equal(publicMetricValid(metric("INITIAL_EXAM_AVG",204,"점")), true);
});

test('admitted school grades form a pair without overriding 50/70 cutoffs', () => {
  const avg=metric('ADMITTED_SCHOOL_AVERAGE',3.5), cut=metric('ADMITTED_SCHOOL_80_CUT',4.1);
  const metrics=[cut,metric('ADMITTED_SCHOOL_HIGH',2.7),avg];
  assert.deepEqual(summaryMetrics({phase:'SUSI',metrics}),[avg,cut]);
  const cuts=[metric('STUDENT_GRADE_50_CUT',3.6),metric('STUDENT_GRADE_70_CUT',4)];
  assert.deepEqual(summaryMetrics({phase:'SUSI',metrics:[...metrics,...cuts]}),cuts);
  const guide=[metric('GUIDE_AVERAGE',3),metric('GUIDE_LOW',5)];
  assert.deepEqual(summaryMetrics({phase:'SUSI',metrics:[metric('GUIDE_CSAT_LOW',4),...guide]}),guide);
});
