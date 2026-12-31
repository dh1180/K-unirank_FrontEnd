export function publicMetricValid({code,unit,value}) {
  if (code==="ADMISSION_FINAL_RANK" || code==="ADMISSION_RESERVE_RANK") return false;
  if (!Number.isFinite(value) || code.includes('REFERENCE_MEAN')) return false;
  if ((code.includes('PERCENTILE') || unit==='백분위') && (value<=0 || value>100)) return false;
  if ((code.includes('GRADE') || unit==='등급') && !code.includes('STDDEV') && (value<1 || value>9)) return false;
  if (code.startsWith('CSAT_PERCENTILE_MEAN') && (value<=1 || (value>=99.985 && value<99.995))) return false;
  return true;
}
export function previousMetricComparison(metric) {
  const value = metric.previousValue;
  if (!publicMetricValid(metric) || !publicMetricValid({ ...metric, value })) return null;
  // Use displayed precision so the reported change matches the two visible scores.
  const previous = value.toFixed(2);
  const difference = Number(metric.value.toFixed(2)) - Number(previous);
  return { previous, delta: (difference > 0 ? "+" : "") + difference.toFixed(2) };
}

export function summaryMetrics(row) {
  const metrics=row.metrics.filter(publicMetricValid);
  const families=row.phase==='JEONGSI'
    ? ['CSAT_PERCENTILE_MEAN','CSAT_PERCENTILE','CSAT_GRADE','CSAT_CONVERTED_SCORE','CSAT_SCORE','ADMITTED_CSAT_SCORE',
       'CSAT_SUM_SCORE_200','CSAT_SUM_SCORE_300','CSAT_SUM_SCORE_400']
    : ['STUDENT_GRADE','CONVERTED_SCORE','ESSAY_SCORE','ADMITTED_GRADE'];
  for (const family of families) {
    const cuts=family==='ADMITTED_CSAT_SCORE' ? [70,100] : [50,70];
    const pair=cuts.flatMap(cut=>metrics.filter(m=>m.code===`${family}_${cut}_CUT`));
    if (pair.length) return pair;
  }
  // The DB returns metrics by code. Keep related pairs and the basis of each score together.
  for (const pair of [
    ['STUDENT_GRADE_80_CUT','STUDENT_GRADE_STAGE1_80_CUT'],
    ['CSAT_CONVERTED_SCORE_AVG','CSAT_CONVERTED_SCORE_100_CUT'],
    ['COLLEGE_FINAL_TOP2_PERCENTILE','COLLEGE_FINAL_TOP2_GRADE'],
    ['COLLEGE_CSAT_AVERAGE','COLLEGE_ADMITTED_CSAT_GRADE_80_CUT'],
    ['COLLEGE_STUDENT_AVERAGE','COLLEGE_ADMITTED_STUDENT_GRADE_80_CUT'],
    ['GENERAL_HS_STUDENT_GRADE_AVG','GENERAL_HS_STUDENT_GRADE_70_CUT'],
    ['COLLEGE_CSAT_GRADE_GUIDE_AVERAGE','COLLEGE_CSAT_GRADE_GUIDE_MINIMUM'],
    ['COLLEGE_CSAT_PERCENTILE_GUIDE_AVERAGE','COLLEGE_CSAT_PERCENTILE_GUIDE_MINIMUM'],
    ['COLLEGE_STUDENT_GUIDE_AVERAGE','COLLEGE_STUDENT_GUIDE_MINIMUM'],
    ['INITIAL_GRADE_50_CUT','INITIAL_GRADE_70_CUT'],
    ['ADMITTED_SCHOOL_AVERAGE','ADMITTED_SCHOOL_80_CUT'],
    ['FINAL_TOP2_PERCENTILE','FINAL_TOTAL'], ['FINAL_SCHOOL','FINAL_TOTAL'],
    ['GUIDE_AVERAGE','GUIDE_LOW'], ['GRAD_AVERAGE','GRAD_LOW'],
    ['TTC_MEAN','TTC_LOW'], ['INITIAL_GRADE_AVG','ADMITTED_GRADE_LOW'],
  ]) {
    const matched=pair.map(code=>metrics.find(m=>m.code===code));
    if(matched.every(Boolean))return matched;
  }
  const fallback=row.phase==='JEONGSI'?['COLLEGE_CSAT_AVERAGE','COLLEGE_CSAT_MINIMUM']:['COLLEGE_STUDENT_AVERAGE','COLLEGE_STUDENT_MINIMUM'];
  const chosen=fallback.flatMap(code=>metrics.filter(m=>m.code===code));
  return (chosen.length?chosen:metrics).slice(0,2);
}

// A single valid grade of 1 is common. Only quarantine this specific all-ones
// score vector for missing volumes or explicit non-disclosure by the university.
export function heldScore(row) {
  return row.admissionYear === 2026 && [36,39].includes(row.universityId)
    && row.phase === "JEONGSI" && !(row.competitionRate > 0)
    && (!(row.recruitmentCount > 0) || (row.universityId===39 &&
        ['기회균형선발전형','농어촌학생전형','특성화고교졸업자전형'].includes(row.selectionName)))
    && row.metrics.every(m=>m.value===1)
    && [50,70].every(cut=>row.metrics.some(m=>m.code==="CSAT_CONVERTED_SCORE_"+cut+"_CUT"));
}

export function confirmedShift(rawGroup) {
  const group = String(rawGroup ?? '');
  if (group.includes('주야간')) return '';
  return group.includes('야간') ? '야간' : group.includes('주간') ? '주간' : '';
}
