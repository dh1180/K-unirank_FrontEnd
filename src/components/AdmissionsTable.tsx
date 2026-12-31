import Link from "next/link";
import { previousMetricComparison, summaryMetrics, heldScore, publicMetricValid, confirmedShift } from "@/lib/admission-metrics.mjs";
import type { AdmissionMetric, AdmissionResult } from "@/lib/types";
import { UniversityLogo } from "@/components/UniversityLogo";
import { localizePath, type SiteLocale } from "@/lib/i18n.mjs";
import { translateServerText, translateServerUniversity } from "@/lib/seo-server";

const metricLabels: Record<string, string> = {
  STUDENT_GRADE_70_CUT: "학생부 70% 컷",
  STUDENT_GRADE_50_CUT: "학생부 50% 컷",
  CSAT_PERCENTILE_70_CUT: "수능 백분위 70% 컷",
  CSAT_SCORE_70_CUT: "수능 환산점수 70% 컷",
  STUDENT_GRADE_AVG: "학생부 평균",
  STUDENT_GRADE_MIN: "학생부 최저",
  CONVERTED_SCORE_50_CUT: "대학 환산점수 50% 컷",
  CONVERTED_SCORE_70_CUT: "대학 환산점수 70% 컷",
  CSAT_CONVERTED_SCORE_50_CUT: "수능 환산점수 50% 컷",
  CSAT_CONVERTED_SCORE_70_CUT: "수능 환산점수 70% 컷",
  CSAT_PERCENTILE_MEAN_50_CUT: "공식 평균 백분위 50% 컷",
  CSAT_PERCENTILE_MEAN_70_CUT: "공식 평균 백분위 70% 컷",
  CSAT_GRADE_50_CUT: "평균 수능등급 50% 컷",
  CSAT_GRADE_70_CUT: "평균 수능등급 70% 컷",
  ESSAY_SCORE_50_CUT: "논술 50% 컷",
  ESSAY_SCORE_70_CUT: "논술 70% 컷",
  CSAT_PERCENTILE_100_CUT: "수능 백분위 100% 컷",
  CSAT_CONVERTED_SCORE_100_CUT: "수능 환산점수 100% 컷",
  CSAT_ENGLISH_GRADE_100_CUT: "영어등급 100% 컷",
  COLLEGE_CSAT_AVERAGE: "수능 합격자 평균",
  COLLEGE_STUDENT_AVERAGE: "학생부 합격자 평균",
  COLLEGE_CSAT_MINIMUM: "수능 합격자 최저",
  COLLEGE_STUDENT_MINIMUM: "학생부 합격자 최저",
  STUDENT_GRADE_85_CUT: "학생부 85% 컷",
  STUDENT_GRADE_90_CUT: "학생부 90% 컷",
  STUDENT_GRADE_STDDEV: "학생부등급 표준편차",
  ESSAY_SCORE_90_CUT: "논술 90% 컷",
};
const subjectLabelsLocalized: Record<
  string,
  { ko: string; en: string; ja: string; zh: string; isGrade?: boolean }
> = {
  KOREAN: { ko: "국어 백분위", en: "Korean Percentile", ja: "国語百分位", zh: "国语百分位" },
  MATH: { ko: "수학 백분위", en: "Math Percentile", ja: "数学百分位", zh: "数学百分位" },
  INQUIRY: { ko: "탐구 백분위", en: "Inquiry Percentile", ja: "探究百分位", zh: "探究百分位" },
  INQUIRY1: { ko: "탐구1 백분위", en: "Inquiry 1 Percentile", ja: "探究1百分位", zh: "探究1百分位" },
  INQUIRY2: { ko: "탐구2 백분위", en: "Inquiry 2 Percentile", ja: "探究2百分位", zh: "探究2百分位" },
  ENGLISH: { ko: "영어등급", en: "English Grade", ja: "英語等級", zh: "英语等级", isGrade: true },
  KOREAN_HISTORY: { ko: "한국사등급", en: "Korean History Grade", ja: "韓国史等級", zh: "韩国史等级", isGrade: true },
};
for (const [subject, entry] of Object.entries(subjectLabelsLocalized)) {
  for (const cut of [50, 70])
    metricLabels[
      `CSAT_${subject}_${entry.isGrade ? "GRADE" : "PERCENTILE"}_${cut}_CUT`
    ] = `${entry.ko} ${cut}% 컷`;
}
const officialLabels: Record<string,string[]> = {
  INITIAL_CSAT_PERCENTILE_AVG: ["최초합격자 수능 평균 백분위", "Initial offers · mean CSAT percentile", "当初合格者の修能平均百分位", "初次录取者高考平均百分位"],
  ENROLLED_CSAT_PERCENTILE_AVG: ["등록자 수능 평균 백분위", "Enrolled · mean CSAT percentile", "登録者の修能平均百分位", "报到者高考平均百分位"],
  INITIAL_CSAT_GRADE_AVG: ["최초합격자 수능 평균등급", "Initial offers · mean CSAT grade", "当初合格者の修能平均等級", "初次录取者高考平均等级"],
  ENROLLED_CSAT_GRADE_AVG: ["등록자 수능 평균등급", "Enrolled · mean CSAT grade", "登録者の修能平均等級", "报到者高考平均等级"],
  GENERAL_HS_STUDENT_GRADE_AVG: ["일반고 입학생 학생부 평균등급", "General high school entrants · mean school grade", "一般高校出身の入学者の内申平均等級", "普通高中入学者校内成绩平均等级"],
  GENERAL_HS_STUDENT_GRADE_70_CUT: ["일반고 입학생 학생부 70% 컷", "General high school entrants · school grade 70% cutoff", "一般高校出身の入学者の内申70%ライン", "普通高中入学者校内成绩70%线"],
  ADMITTED_CSAT_SCORE_80_CUT: ["최종합격자 수능 환산점수 80% 컷", "Final offers · converted CSAT 80% cutoff", "最終合格者の修能換算点80%ライン", "最终录取者高考换算分80%线"],
  ADMITTED_CSAT_SCORE_AVG: ["합격자 수능 환산점수 평균", "Admits · mean converted CSAT score", "合格者の修能換算点平均", "录取者高考换算分平均值"],
  COLLEGE_FINAL_TOP2_GRADE: ["최종합격자 수능 상위 2영역 평균등급", "Final offers · mean grade of best 2 CSAT areas", "最終合格者の修能上位2領域平均等級", "最终录取者高考最佳两科平均等级"],
  COLLEGE_FINAL_TOP2_PERCENTILE: ["최종합격자 수능 상위 2영역 평균 백분위", "Final offers · mean percentile of best 2 CSAT areas", "最終合格者の修能上位2領域平均百分位", "最终录取者高考最佳两科平均百分位"],
  COLLEGE_FINAL_SCHOOL_GRADE: ["최종합격자 학생부 등급", "Final offers · school grade", "最終合格者の内申等級", "最终录取者校内成绩等级"],
  COLLEGE_FINAL_TOTAL_SCORE: ["최종합격자 환산총점", "Final offers · converted total", "最終合格者の換算総点", "最终录取者换算总分"],
  COLLEGE_FINAL_CSAT_SCORE: ["최종합격자 수능 환산점수", "Final offers · converted CSAT score", "最終合格者の修能換算点", "最终录取者高考换算分"],
  COLLEGE_ADMITTED_CSAT_GRADE_80_CUT: ["합격자 수능등급 80% 컷", "Admits · CSAT grade 80% cutoff", "合格者の修能等級80%ライン", "录取者高考等级80%线"],
  COLLEGE_ADMITTED_STUDENT_GRADE_80_CUT: ["합격자 학생부 80% 컷", "Admits · school grade 80% cutoff", "合格者の内申80%ライン", "录取者校内成绩80%线"],
  COLLEGE_CSAT_SCORE_GUIDE_AVERAGE: ["수능 환산점수 평균", "Mean converted CSAT score", "修能換算点平均", "高考换算分平均值"],
  STUDENT_GRADE_STAGE1_AVG: ["1단계 합격자 학생부 평균", "Stage 1 qualifiers · school mean", "1次通過者・内申平均", "初审通过者·平均等级"],
  STUDENT_GRADE_STAGE1_80_CUT: ["1단계 합격자 학생부 80% 컷", "Stage 1 qualifiers · school 80% cut", "1次通過者・内申80%ライン", "初审通过者·学生档案80%线"],
  ESSAY_SCORE_AVG: ["논술 원점수 평균", "Mean raw essay score", "論述素点の平均", "论述原始平均分"],
  CONVERTED_SCORE_85_CUT: ["대학 환산점수 85% 컷", "Converted score · 85% cut", "大学換算点85%ライン", "大学换算分85%线"],
  CSAT_CONVERTED_SCORE_85_CUT: ["수능 환산점수 85% 컷", "Converted CSAT · 85% cut", "修能換算点85%ライン", "高考换算分85%线"],
  CSAT_ENGLISH_GRADE_AVG: ["수능 영어 평균등급", "Mean CSAT English grade", "修能英語の平均等級", "高考英语平均等级"],
  INITIAL_SCORE_AVG: ["최초합격 환산점수 평균", "Initial offers · mean converted score", "当初合格・換算点平均", "初次录取·换算平均分"],
  INITIAL_CSAT_SCORE_AVG: ["최초합격 수능 환산 평균", "Initial offers · mean converted CSAT", "当初合格・修能換算平均", "初次录取·高考换算平均分"],
  COLLEGE_STUDENT_GUIDE_AVERAGE: ["학생부 평균등급", "Mean school grade", "内申平均等級", "学生档案平均等级"],
  COLLEGE_STUDENT_GUIDE_MINIMUM: ["학생부 최저등급", "Lowest school grade", "内申最低等級", "学生档案最低等级"],
  COLLEGE_CSAT_GRADE_GUIDE_AVERAGE: ["수능 평균등급", "Mean CSAT grade", "修能平均等級", "高考平均等级"],
  COLLEGE_CSAT_GRADE_GUIDE_MINIMUM: ["수능 최저등급", "Lowest CSAT grade", "修能最低等級", "高考最低等级"],
  COLLEGE_CSAT_PERCENTILE_GUIDE_AVERAGE: ["수능 평균 백분위", "Mean CSAT percentile", "修能平均百分位", "高考平均百分位"],
  COLLEGE_CSAT_PERCENTILE_GUIDE_MINIMUM: ["수능 최저 백분위", "Lowest CSAT percentile", "修能最低百分位", "高考最低百分位"],
  CONVERTED_SCORE_AVG: ["대학 환산점수 평균", "Mean converted score", "大学換算点の平均", "大学换算平均分"],
  CSAT_CONVERTED_SCORE_AVG: ["수능 환산점수 평균", "Mean converted CSAT score", "修能換算点の平均", "韩国高考换算平均分"],
  STUDENT_GRADE_80_CUT: ["학생부 80% 컷", "School grade · 80% cutoff", "内申80%ライン", "内申80%线"],
  CONVERTED_SCORE_80_CUT: ["대학 환산점수 80% 컷", "Converted score · 80% cutoff", "大学換算点80%ライン", "大学换算分80%线"],
  INITIAL_GRADE_50_CUT: ["최초합격 내신 50% 컷", "Initial offers · grade 50% cut", "当初合格・内申50%ライン", "初次录取内申50%线"],
  INITIAL_GRADE_70_CUT: ["최초합격 내신 70% 컷", "Initial offers · grade 70% cut", "当初合格・内申70%ライン", "初次录取内申70%线"],
  ENROLLED_CSAT_POINTS_AVG: ["등록자 수능 환산 평균", "Enrolled · mean converted CSAT", "登録者・修能換算平均", "报到生高考换算平均分"],
  INITIAL_EXAM_AVG: ["최초합격 입학고사 평균(300점)", "Initial offers · mean exam score / 300", "当初合格・入試平均（300点満点）", "初次录取考试平均分（满分300）"],
  INITIAL_SCHOOL_AVERAGE: ["최초합격 내신 평균","Initial offers · school mean","当初合格・内申平均","初次录取内申平均"],
  INITIAL_CSAT_AVERAGE: ["최초합격 수능 평균","Initial offers · CSAT mean","当初合格・修能平均","初次录取高考平均"],
  INITIAL_GRADE_HIGH: ["최초합격 최고등급","Initial offers · best grade","当初合格・最高等級","初次录取最高等级"],
  INITIAL_GRADE_LOW: ["최초합격 최저등급","Initial offers · lowest grade","当初合格・最低等級","初次录取最低等级"],
  INITIAL_GRADE_AVG: ["최초합격 평균등급","Initial offers · mean grade","当初合格・平均等級","初次录取平均等级"],
  ADMITTED_GRADE_LOW: ["최종합격 최저등급","Final offers · lowest grade","最終合格・最低等級","最终录取最低等级"],
  ADMITTED_SCHOOL_HIGH: ["합격자 학생부 최고","Admits · best school grade","合格者・内申最高","录取内申最高"],
  ADMITTED_SCHOOL_AVERAGE: ["합격자 학생부 평균","Admits · mean school grade","合格者・内申平均","录取学生档案平均等级"],
  ADMITTED_SCHOOL_80_CUT: ["합격자 학생부 80% 컷","Admits · school grade 80% cutoff","合格者・内申80%ライン","录取学生档案80%线"],
  GUIDE_HIGH: ["최고등급","Best grade","最高等級","最高等级"],
  TTC_MEAN: ["입학처 발표 평균","Published mean","公表平均","公布平均"],
  TTC_LOW: ["입학처 발표 최저","Published minimum","公表最低","公布最低"],
 "STUDENT_GRADE_MEAN": ["학생부 평균등급", "Mean school grade", "学生簿平均等級", "学生档案平均等级"],
 "CSAT_CONVERTED_SCORE_80_CUT": ["수능 환산점수 80% 컷", "CSAT converted score · 80% cutoff", "修能換算点 80%カット", "韩国高考换算分 80%线"],
 "OFFICE_CSAT_POINTS_AVG": ["입학처 수능 평균점수", "Mean CSAT points · Admissions office", "入試課発表の修能平均点", "招生办公布的高考平均分"],
 "OFFICE_CSAT_POINTS_LOW": ["입학처 수능 커트라인", "CSAT cutoff · Admissions office", "入試課発表の修能最低点", "招生办公布的高考分数线"],
 "GUIDE_FIRST": ["최초등급", "Initial grade", "初回等級", "初次等级"],
 "GUIDE_LOW": ["최저등급", "Lowest grade", "最低等級", "最低等级"],
 "GUIDE_AVERAGE": ["평균등급", "Average grade", "平均等級", "平均等级"],
 "KBC_ENROLLED_CSAT_AVG": ["등록자 수능 평균등급", "Enrolled students · Mean CSAT grade", "登録者の修能平均等級", "注册者韩国高考平均等级"],
 "KBC_ENROLLED_CSAT_LOW": ["등록자 수능 최저등급", "Enrolled students · Lowest CSAT grade", "登録者の修能最低等級", "注册者韩国高考最低等级"],
 "GUIDE_CSAT_AVG": ["수능 평균등급", "Mean CSAT grade", "修能平均等級", "韩国高考平均等级"],
 "GUIDE_CSAT_LOW": ["수능 최저등급", "Lowest CSAT grade", "修能最低等級", "韩国高考最低等级"],
 "GRAD_AVERAGE": ["대졸자 평균", "Graduate average", "大卒平均", "大学毕业生平均"],
 "GRAD_FIRST": ["대졸자 최초", "Graduate initial", "大卒初回", "大学毕业生初次"],
 "GRAD_LOW": ["대졸자 최저", "Graduate minimum", "大卒最低", "大学毕业生最低"],
 "FINAL_TOP2_PERCENTILE": ["최종합격자 상위 2영역 평균", "Final admit · best 2 mean", "最終合格者 上位2領域平均", "最终录取者前两项平均"],
 "FINAL_TOP2_GRADE": ["수능 상위 2영역 평균", "CSAT best 2 mean", "修能上位2領域平均", "韩国高考前两项平均"],
 "FINAL_SCHOOL": ["최종합격자 학생부", "Final admit · school grade", "最終合格者 学生簿", "最终录取者学生档案"],
 "FINAL_TOTAL": ["최종합격자 환산총점", "Final admit · total", "最終合格者 換算総点", "最终录取者换算总分"],
 "FINAL_CSAT_POINTS": ["수능 환산", "CSAT points", "修能換算", "高考换算分"],
 "FINAL_SCHOOL_POINTS": ["학생부 환산", "School points", "学生簿換算", "学生档案换算分"]
};
// An offer, an enrollment and a first-stage pass refer to different populations.
const finalOfferLabels: Record<string, string[]> = {
  GRADE: ["학생부", "school grade", "内申", "学生档案等级"],
  SCORE: ["환산점수", "converted score", "換算点", "换算分"],
  CSAT_SCORE: ["수능 총점", "CSAT total", "修能総点", "高考总分"],
  CSAT_AREA1_PERCENTILE: ["영역1 백분위", "area 1 percentile", "領域1百分位", "科目1百分位"],
  CSAT_AREA2_PERCENTILE: ["영역2 백분위", "area 2 percentile", "領域2百分位", "科目2百分位"],
  CSAT_ENGLISH_GRADE: ["영어등급", "English grade", "英語等級", "英语等级"],
};
for (const [subject, labels] of Object.entries(finalOfferLabels)) {
  for (const cut of [50, 70, 100]) {
    officialLabels[`ADMITTED_${subject}_${cut}_CUT`] = [
      `최종합격 ${labels[0]} ${cut}% 컷`, `Final offers · ${labels[1]} ${cut}% cut`,
      `最終合格・${labels[2]}${cut}%ライン`, `最终录取·${labels[3]}${cut}%线`,
    ];
  }
}
// These are totals on the school's scale, never percentiles on a 0–100 scale.
for (const max of [200, 300, 400]) {
  const terms = ["수능 백분위 합", "CSAT percentile sum", "修能百分位合計", "高考百分位总和"];
  for (const cut of [50, 70]) {
    officialLabels[`CSAT_SUM_SCORE_${max}_${cut}_CUT`] = [
      `${terms[0]} ${cut}% 컷(${max}점 만점)`, `${terms[1]} · ${cut}% cut (/${max})`,
      `${terms[2]}${cut}%ライン（${max}点満点）`, `${terms[3]}${cut}%线（满分${max}）`,
    ];
  }
  officialLabels[`CSAT_SUM_SCORE_${max}_AVG`] = [
    `${terms[0]} 평균(${max}점 만점)`, `Mean ${terms[1]} (/${max})`,
    `${terms[2]}の平均（${max}点満点）`, `${terms[3]}平均值（满分${max}）`,
  ];
}
export function metricLabel(code: string, locale: SiteLocale = "ko") {
  if (officialLabels[code]) return officialLabels[code][{ko:0,en:1,ja:2,zh:3}[locale]];
  if (locale !== "ko") {
    const m = code.match(/^CSAT_(KOREAN|MATH|INQUIRY1|INQUIRY2|INQUIRY|ENGLISH|KOREAN_HISTORY)_(GRADE|PERCENTILE)_(50|70)_CUT$/);
    if (m) {
      const entry = subjectLabelsLocalized[m[1]];
      if (entry) {
        const cut = m[3];
        if (locale === "en") return `${entry.en} ${cut}% Cut`;
        if (locale === "ja") return `${entry.ja} ${cut}%カット`;
        if (locale === "zh") return `${entry.zh} ${cut}%线`;
      }
    }
  }
  const ko = metricLabels[code] ?? code.replaceAll("_", " ");
  return locale === "ko" ? ko : translateServerText(ko, locale);
}

const comparisonNote = {
  ko: "전년 비교 · 같은 모집단위·전형의 2025학년도 값과 차이(2026 − 2025)를 표시합니다. 비교 자료가 없으면 —로 표시합니다.",
  en: "Each 2025 value is for the same program and track. Parentheses show the change (2026 − 2025). A dash means no match.",
  ja: "同じ募集単位・選考方式の2025年度の値と差（2026年度 − 2025年度）を表示します。比較データがない場合は「—」と表示します。",
  zh: "下方列出相同专业及招生方式的2025学年数据，括号内为差值（2026 − 2025）。“—”表示无可比数据。",
};

function PreviousMetric({ metric }: { metric: AdmissionMetric }) {
  const comparison = previousMetricComparison(metric);
  return (
    <span className="ku-previous">
      2025 · {comparison ? `${comparison.previous} (${comparison.delta})` : "—"}
    </span>
  );
}

export function AdmissionsTable({
  items,
  detailed = false,
  showAll = false,
  locale = "ko",
}: {
  items: AdmissionResult[];
  detailed?: boolean;
  showAll?: boolean;
  locale?: SiteLocale;
}) {
  const t = (text: string) => translateServerText(text, locale);
  const tUnit = (unit: string) => {
    const normalized = unit === "GRADE" ? "등급" : unit === "PERCENTILE" ? "백분위" : unit;
    return t(normalized);
  };
  const countUnit = locale === "en" ? "" : locale === "ja" ? "名" : locale === "zh" ? "人" : "명";
  const competitionLabels = {
    ko: { overall: "통합", csat: "수능", school: "학생부", shared: "공동 모집" },
    en: { overall: "Overall", csat: "CSAT", school: "School record", shared: "Shared quota" },
    ja: { overall: "全体", csat: "修能", school: "内申", shared: "共同募集" },
    zh: { overall: "合计", csat: "修能", school: "学生档案", shared: "共享名额" },
  }[locale];
  const formatYear = (y: number) =>
    locale === "en" ? `AY ${y}` : locale === "ja" ? `${y}年度` : locale === "zh" ? `${y}学年` : `${y}학년도`;
  const phaseInfo = (phase: string, rawGroup?: string | null) => {
    const g = (rawGroup ?? "").trim();
    if (g.includes("수시1차") || g.includes("수시 1차")) {
      return {
        label: locale === "en" ? "Susi 1st" : locale === "ja" ? "随時1次" : locale === "zh" ? "随时1批" : "수시 1차",
        tone: "purple",
      };
    }
    if (g.includes("수시2차") || g.includes("수시 2차")) {
      return {
        label: locale === "en" ? "Susi 2nd" : locale === "ja" ? "随時2次" : locale === "zh" ? "随时2批" : "수시 2차",
        tone: "susi2",
      };
    }
    // Outside the common Susi/Jeongsi calendar, retain the published round.
    if (phase === "SPECIAL" && g) {
      const labels: Record<string, string[]> = {
        "우선선발": ["우선선발", "Priority", "優先選抜", "优先选拔"],
        "외국고": ["외국고", "Late", "外国高校", "海外高中"],
        "8월입시": ["8월 입시", "August", "8月入試", "8月招生"],
        "10월입시": ["10월 입시", "October", "10月入試", "10月招生"],
        "11월입시": ["11월 입시", "November", "11月入試", "11月招生"],
      };
      return { label: labels[g]?.[{ ko: 0, en: 1, ja: 2, zh: 3 }[locale]] ?? g, tone: "neutral" };
    }
    if (phase === "SUSI") {
      return {
        label: locale === "en" ? "Susi" : locale === "ja" ? "随時" : locale === "zh" ? "随时" : "수시",
        tone: "purple",
      };
    }
    if (phase === "JEONGSI") {
      const gun = g.includes("가군") ? "가군" : g.includes("나군") ? "나군" : g.includes("다군") ? "다군" : "";
      if (gun) {
        return {
          label:
            locale === "ko"
              ? `정시 ${gun}`
              : `${locale === "en" ? "Jeongsi" : locale === "ja" ? "定時" : "定时"} ${t(gun)}`,
          tone: "neutral",
        };
      }
      return {
        label: locale === "en" ? "Jeongsi" : locale === "ja" ? "定時" : locale === "zh" ? "定时" : "정시",
        tone: "neutral",
      };
    }
    return { label: phase, tone: "neutral" };
  };
  const dayNightLabel = (rawGroup?: string | null) => {
    const g = confirmedShift(rawGroup);
    if (g === "야간") {
      return locale === "en" ? "Evening" : locale === "ja" ? "夜間" : locale === "zh" ? "夜间" : "야간";
    }
    if (g === "주간") {
      return locale === "en" ? "Day" : locale === "ja" ? "昼間" : locale === "zh" ? "日间" : "주간";
    }
    return "";
  };
  return (
    <div className="table-scroll ku-records">
      {items.some(row => row.admissionYear === 2026 && !heldScore(row) && row.metrics.some(publicMetricValid)) && (
        <p className="ku-comparison-note">{comparisonNote[locale]}</p>
      )}
      <table className="admissions-table">
        <caption className="sr-only">
          {t("대학·학과별 모집인원, 경쟁률과 공개 입시결과")}
        </caption>
        <colgroup>
          <col className="col-university" />
          <col className="col-phase" />
          <col className="col-major" />
          <col className="col-count" />
          <col className="col-competition" />
          <col className="col-metrics" />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">{t("대학")}</th>
            <th scope="col">{t("모집 구분")}</th>
            <th scope="col">{t("모집단위 · 전형")}</th>
            <th scope="col">{t("모집인원")}</th>
            <th scope="col">{t("경쟁률")}</th>
            <th scope="col">{t("공개 입결 지표")}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((row) => {
            const held = heldScore(row);
            const visible = held ? [] : row.metrics.filter(publicMetricValid);
            const summary = held ? [] : summaryMetrics(row);
            const hasExtraMetrics = visible.length > summary.length;
            const mode = showAll || !visible.length ? "&metrics=all" : "";
            const query = "?year=" + row.admissionYear + mode;
            const majorPath = localizePath(`/admissions/unit/${row.recruitmentUnitId}/`,locale) + query;
            const year26 = row.admissionYear === 2026;
            const ok = year26 && row.universityId === 309;
            const arts = ok && ["실용음악과", "실용댄스과"].includes(row.recruitmentUnitName)
              && row.selectionCategory === "일반전형";
            const sw = year26 && row.universityId === 179 && row.phase === "JEONGSI";
            const showTrackRates = year26 && row.universityId === 29 && row.phase === "JEONGSI"
              && (row.csatCompetitionRate != null || row.schoolCompetitionRate != null);
            const source = row.supplementalSourceUrl;
            const supplementalLink = source && source.startsWith("https://") && (
              <a className="supplemental-source" href={source} target="_blank" rel="noopener noreferrer">
                {row.sourceType === "PROCOLLEGE"
                  ? {ko:"전문대학포털 원문",en:"College portal source",ja:"専門大学ポータル原文",zh:"专科大学门户原文"}[locale]
                  : t("입학처 원문")} ↗
              </a>
            );
            const showApplicants = row.sourceType === "UNIVERSITY"
              || sw || ok || row.universityId === 69 || (year26 && [68, 543, 544].includes(row.universityId));
            const shared = sw && ["다군 농어촌전형", "다군 기회균등전형"].includes(row.selectionName)
              && row.applicantCount != null;
            const closingQuota = sw && row.selectionName === "나군 일반전형"
              ? ({ "건축학과": 2, "미디어콘텐츠학부": 1 } as Record<string, number>)[row.recruitmentUnitName]
              : year26 && row.universityId === 34 && row.phase === "JEONGSI" && row.selectionName === "일반전형"
                ? ({ "민속예술무용학과": 1, "스마트유통물류학과": 2 } as Record<string, number>)[row.recruitmentUnitName]
                : undefined;
            const ratioLink = sw ? "https://addon.jinhakapply.com/RatioV1/RatioH/Ratio10880541.html"
              : closingQuota ? "https://addon.jinhakapply.com/RatioV1/RatioH/Ratio10170861.html" : null;
            const univName = translateServerUniversity(row.universityName, locale);
            const majorName = t(row.recruitmentUnitName);
            const selCategory = row.selectionCategory ? t(row.selectionCategory) : "";
            const selName = row.selectionName ? t(row.selectionName) : "";
            const shiftLabel = dayNightLabel(row.recruitmentGroup);
            const labelFor = (code:string) => {
              if (row.admissionYear === 2025 && row.universityId === 211 &&
                  (row.phase === "SUSI" || row.selectionName === "기초수급자 및 차상위전형")) {
                if (code === "COLLEGE_STUDENT_AVERAGE") return {ko:"최종등록자 학생부 평균",en:"Enrolled · mean school grade",ja:"最終登録者・内申平均",zh:"最终报到学生·平均等级"}[locale];
                if (code === "COLLEGE_STUDENT_MINIMUM") return {ko:"최종등록자 학생부 최저",en:"Enrolled · lowest school grade",ja:"最終登録者・内申最低",zh:"最终报到学生·最低等级"}[locale];
              }
              if (year26 && row.universityId === 33 && row.phase === "SUSI") {
                if (code === "STUDENT_GRADE_MEAN") return {ko:"등록자 학생부 평균",en:"Enrolled · mean school grade",ja:"登録者・内申平均",zh:"报到生内申平均"}[locale];
                if (code === "STUDENT_GRADE_MIN") return {ko:"등록자 학생부 최저",en:"Enrolled · lowest school grade",ja:"登録者・内申最低",zh:"报到生内申最低"}[locale];
              }
              return metricLabel(code,locale);
            };
            const pInfo = phaseInfo(row.phase, row.recruitmentGroup);
            const campus = row.recruitmentGroup?.match(/(파주캠퍼스|광주캠퍼스|캠퍼스 확인 중|주야간 확인 중)/)?.[0];
            const subMeta = [campus && t(campus), selCategory, selName, shiftLabel].filter(Boolean).join(" · ");
            return (
              <tr key={row.id}>
                <td className="university-cell" data-label={t("대학")}>
                  <Link
                    className="table-university"
                    data-ga-event="admission_university_open"
                    data-ga-param-university={row.universityName}
                    data-ga-param-phase={row.phase}
                    data-ga-param-year={row.admissionYear}
                    href={localizePath(`/admissions/university/${row.universityId}/`, locale) + query}
                  >
                    <UniversityLogo
                      id={row.universityId}
                      name={univName}
                      size="small"
                    />
                    <strong>{univName}</strong>
                  </Link>
                </td>
                <td className="phase-cell" data-label={t("모집 구분")}>
                  <span className={`badge ${pInfo.tone}`}>
                    {pInfo.label}
                  </span>
                  <small>{formatYear(row.admissionYear)}</small>
                </td>
                <td className="major-cell" data-label={t("모집단위 · 전형")}>
                  <Link
                    className="major-link"
                    data-ga-event="admission_unit_open"
                    data-ga-param-university={row.universityName}
                    data-ga-param-unit={row.recruitmentUnitName}
                    href={majorPath}
                  >
                    {majorName}
                  </Link>
                  {subMeta && <small>{subMeta}</small>}
                </td>
                <td className="count-cell" data-label={t("모집인원")}>
                  {row.sharedQuota ? <span className="shared-quota">{competitionLabels.shared}</span> : <span className="stat-value">
                    {row.recruitmentCount?.toLocaleString(locale === "ko" ? "ko-KR" : "en-US") ?? "—"}
                    {countUnit && row.recruitmentCount != null ? <small>{countUnit}</small> : null}
                    {year26 && row.universityId === 317 && row.recruitmentCount != null && (
                      <small> {{ko:"내외", en:"approx.", ja:"前後", zh:"左右"}[locale]}</small>
                    )}
                  </span>}
                </td>
                <td className="numeric competition-cell" data-label={t("경쟁률")}>
                  <span className={showTrackRates ? "stat-value overall-rate" : "stat-value"}>
                    {showTrackRates && row.competitionRate != null && <small>{competitionLabels.overall}</small>}
                    {row.competitionRate?.toFixed(2) ?? "—"}
                    {row.competitionRate != null && <small>: 1</small>}
                  </span>
                  {showTrackRates && row.csatCompetitionRate != null && (
                    <small className="rate-label">{competitionLabels.csat} <span>{row.csatCompetitionRate.toFixed(2)} : 1</span></small>
                  )}
                  {showTrackRates && row.schoolCompetitionRate != null && (
                    <small className="rate-label">{competitionLabels.school} <span>{row.schoolCompetitionRate.toFixed(2)} : 1</span></small>
                  )}
                  {row.applicantCount != null && (showApplicants || closingQuota != null) && (
                    <small style={{display:"block"}}>{t("지원인원")} {row.applicantCount.toLocaleString()}</small>
                  )}
                  {shared && <small style={{display:"block"}}>{{ko:"공동 모집 · 학과별 경쟁률 미발표",en:"Shared quota · no major-specific rate",ja:"共同募集・学科別倍率非公表",zh:"共享名额 · 未公布专业竞争率"}[locale]}</small>}
                  {ratioLink && (row.competitionRate != null || shared) && (
                    <small style={{display:"block"}}><a href={ratioLink} target="_blank" rel="noopener noreferrer">
                      {{ko:"접수 마감 기준",en:"At closing",ja:"締切時点",zh:"报名截止时"}[locale]}
                      {closingQuota && closingQuota !== row.recruitmentCount ? " · " + closingQuota + countUnit : ""} ↗
                    </a></small>
                  )}
                </td>
                <td className="metrics-cell" data-label={t("공개 입결 지표")}>
                  {summary.length > 0 && (
                    <div className="ku-measures">
                      {summary.map((metric) => (
                        <div className="table-metric" key={metric.code}>
                          <small>{labelFor(metric.code)}</small>
                          <div>
                            <b>{metric.value.toFixed(2)}</b> <span>{tUnit(metric.unit)}</span>
                            {year26 && <PreviousMetric metric={metric} />}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {arts && summary.length > 0 && (
                    <small className="muted" style={{display:"block",marginTop:6}}>
                      <a href="https://www.ok.ac.kr/DATA/contents/main/20260814.pdf#page=26" target="_blank" rel="noopener noreferrer">
                        {{ko:"실기 100% 선발 · 학생부 1~2학년 참고 등급",en:"Performance only · grades from years 1–2 for reference",ja:"実技100%・1～2年の成績は参考値",zh:"实技占100% · 高一高二成绩仅供参考"}[locale]} ↗
                      </a>
                    </small>
                  )}
                  {!summary.length && (
                    <span className="muted">{(held || (year26 && row.id === 175922)) ? {ko:"점수 확인 중",en:"Score under review",ja:"点数確認中",zh:"分数核实中"}[locale] : row.universityId === 39 && year26 && row.phase === "JEONGSI" ? t("입결 지표 미공개") : {ko:"공개 점수 없음",en:"No score listed",ja:"点数掲載なし",zh:"暂无公布分数"}[locale]}</span>
                  )}
                  {(row.finalRank != null || row.reserveRank != null) && (
                    <small style={{ display:"block", marginTop:4 }}>
                      {[

                        row.finalRank != null && t("최종등수")+" "+row.finalRank,
                        row.reserveRank != null && (year26 && row.universityId === 31 && row.phase === "JEONGSI"
                          ? {ko:"추합 최종번호",en:"Last waitlist no.",ja:"補欠合格最終番号",zh:"补录最后序号"}[locale]
                          : t("예비순위"))+" "+row.reserveRank
                      ].filter(Boolean).join(" · ")}
                    </small>
                  )}
                  {(supplementalLink || (hasExtraMetrics && (detailed || row.sourceType === "UNIVERSITY" || ok))) && (
                      <details className="all-metrics">
                        <summary>{t(hasExtraMetrics ? "전체 입결 지표 보기" : "상세 보기")}</summary>
                        {hasExtraMetrics && <dl>
                          {visible.map((metric) => (
                              <div key={metric.code}>
                                <dt>{labelFor(metric.code)}</dt>
                                <dd>
                                  {metric.value.toFixed(2)} {tUnit(metric.unit)}
                                  {year26 && <PreviousMetric metric={metric} />}
                                </dd>
                              </div>
                            ))}
                        </dl>}
                        {supplementalLink}
                      </details>
                    )}
                  <details className="mobile-admission-details">
                    <summary>{t("상세 보기")}</summary>
                    <div>
                      <p>
                        {[formatYear(row.admissionYear), pInfo.label, subMeta].filter(Boolean).join(" · ")}
                      </p>
                      <dl>
                        {visible.map((metric) => (
                            <div key={metric.code}>
                              <dt>{labelFor(metric.code)}</dt>
                              <dd>
                                {metric.value.toFixed(2)} {tUnit(metric.unit)}
                                {year26 && <PreviousMetric metric={metric} />}
                              </dd>
                            </div>
                          ))}
                      </dl>
                      {supplementalLink}
                    </div>
                  </details>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
