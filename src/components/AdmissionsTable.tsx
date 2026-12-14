import Link from "next/link";
import { summaryMetrics, publicMetricValid } from "@/lib/admission-metrics.mjs";
import type { AdmissionResult } from "@/lib/types";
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
export function metricLabel(code: string, locale: SiteLocale = "ko") {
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

export function AdmissionsTable({
  items,
  detailed = false,
  locale = "ko",
}: {
  items: AdmissionResult[];
  detailed?: boolean;
  locale?: SiteLocale;
}) {
  const t = (text: string) => translateServerText(text, locale);
  const tUnit = (unit: string) => {
    const normalized = unit === "GRADE" ? "등급" : unit === "PERCENTILE" ? "백분위" : unit;
    return t(normalized);
  };
  const countUnit = locale === "en" ? "" : locale === "ja" ? "名" : locale === "zh" ? "人" : "명";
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
    const g = (rawGroup ?? "").trim();
    if (g.includes("야간")) {
      return locale === "en" ? "Evening" : locale === "ja" ? "夜間" : locale === "zh" ? "夜间" : "야간";
    }
    if (g.includes("주간")) {
      return locale === "en" ? "Day" : locale === "ja" ? "昼間" : locale === "zh" ? "日间" : "주간";
    }
    return "";
  };
  return (
    <div className="table-scroll">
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
            const univName = translateServerUniversity(row.universityName, locale);
            const majorName = t(row.recruitmentUnitName);
            const selCategory = row.selectionCategory ? t(row.selectionCategory) : "";
            const selName = row.selectionName ? t(row.selectionName) : "";
            const shiftLabel = dayNightLabel(row.recruitmentGroup);
            const pInfo = phaseInfo(row.phase, row.recruitmentGroup);
            const subMeta = [selCategory, selName, shiftLabel].filter(Boolean).join(" · ");
            return (
              <tr key={row.id}>
                <td className="university-cell" data-label={t("대학")}>
                  <Link
                    className="table-university"
                    data-ga-event="admission_university_open"
                    data-ga-param-university={row.universityName}
                    data-ga-param-phase={row.phase}
                    data-ga-param-year={row.admissionYear}
                    href={localizePath(`/admissions/university/${row.universityId}/`, locale)}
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
                    href={localizePath(`/admissions/unit/${row.recruitmentUnitId}/`, locale)}
                  >
                    {majorName}
                  </Link>
                  {subMeta && <small>{subMeta}</small>}
                </td>
                <td className="count-cell" data-label={t("모집인원")}>
                  <span className="stat-value">
                    {row.recruitmentCount?.toLocaleString(locale === "ko" ? "ko-KR" : "en-US") ?? "—"}
                    {countUnit ? <small>{countUnit}</small> : null}
                  </span>
                </td>
                <td className="numeric competition-cell" data-label={t("경쟁률")}>
                  <span className="stat-value">
                    {row.competitionRate?.toFixed(2) ?? "—"}
                    <small>: 1</small>
                  </span>
                </td>
                <td className="metrics-cell" data-label={t("공개 입결 지표")}>
                  {summaryMetrics(row).map((metric) => (
                    <div className="table-metric" key={metric.code}>
                      <small>{metricLabel(metric.code, locale)}</small>
                      <b>{metric.value.toFixed(2)}</b>
                      <span>{tUnit(metric.unit)}</span>
                    </div>
                  ))}
                  {!summaryMetrics(row).length && (
                    <span className="muted">{t("입결 지표 미공개")}</span>
                  )}
                  {detailed &&
                    row.metrics.filter(publicMetricValid)
                      .length > 2 && (
                      <details className="all-metrics">
                        <summary>{t("전체 입결 지표 보기")}</summary>
                        <dl>
                          {row.metrics
                            .filter(publicMetricValid)
                            .map((metric) => (
                              <div key={metric.code}>
                                <dt>{metricLabel(metric.code, locale)}</dt>
                                <dd>
                                  {metric.value.toFixed(2)} {tUnit(metric.unit)}
                                </dd>
                              </div>
                            ))}
                        </dl>
                      </details>
                    )}
                  <details className="mobile-admission-details">
                    <summary>{t("상세 보기")}</summary>
                    <div>
                      <p>
                        {[formatYear(row.admissionYear), pInfo.label, subMeta].filter(Boolean).join(" · ")}
                      </p>
                      <dl>
                        {row.metrics
                          .filter(publicMetricValid)
                          .map((metric) => (
                            <div key={metric.code}>
                              <dt>{metricLabel(metric.code, locale)}</dt>
                              <dd>
                                {metric.value.toFixed(2)} {tUnit(metric.unit)}
                              </dd>
                            </div>
                          ))}
                      </dl>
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
