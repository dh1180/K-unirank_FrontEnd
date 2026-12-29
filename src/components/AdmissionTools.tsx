import Link from "next/link";
import { ADMISSION_YEARS, toQuery } from "@/lib/query.mjs";
import { translateText } from "@/lib/i18n-phrases.mjs";
import type { SiteLocale } from "@/lib/i18n.mjs";
import { MetricToggle } from "./MetricToggle";
import { AdmissionSelect } from "./AdmissionSelect";
import { HomeGradeForm } from "./HomeGradeForm";
import { Icon } from "./Icon";

type Filters = { q: string; kind: string; phase: string; track: string; metrics: string; year: number };

const labels = {
  ko: ["전체 대학", "전체 전형", "입시결과", "초기화", "건"],
  en: ["All institutions", "All tracks", "Results", "Reset", ""],
  ja: ["全大学", "全選抜方式", "入試結果", "リセット", "件"],
  zh: ["全部院校", "全部类型", "录取结果", "重置", "条"],
};

export function AdmissionTools({ filters, total, locale = "ko", path = "/" }: {
  filters: Filters;
  total: number | undefined;
  locale?: SiteLocale;
  path?: string;
}) {
  const t = (s: string) => locale === "ko" ? s : translateText(s, locale);
  const [kinds, tracks, results, reset, unit] = labels[locale];
  const { q, phase, metrics } = filters;

  return (
    <>
      <div className="ku-filters">
        <nav className="ku-phases" aria-label={t("모집 구분")}>
          {[["", "전체"], ["SUSI", "수시"], ["JEONGSI", "정시"]].map(([value, title]) => (
            <Link
              key={value}
              href={path + "?" + toQuery({ ...filters, phase: value })}
              scroll={false}
              aria-current={phase === value ? "true" : undefined}
            >{t(title)}</Link>
          ))}
        </nav>
        <form method="get" action={path} className="ku-selects" data-async-scroll="false">
          {Object.entries({ q, phase, metrics }).map(([key, value]) =>
            <input key={key} type="hidden" name={key} value={value} />
          )}
          <AdmissionSelect name="year" label={t("입결 학년도")} value={String(filters.year)}
            options={ADMISSION_YEARS.map(year => [String(year), String(year)])} />
          <AdmissionSelect name="kind" label={t("대학 유형")} value={filters.kind}
            options={[["", kinds], ["four", t("4년제")], ["college", t("전문대")]]} />
          <AdmissionSelect name="track" label={t("전형 유형")} value={filters.track}
            options={[["", tracks], ["student", t("학생부교과")], ["holistic", t("학생부종합")],
              ["csat", t("수능")], ["essay", t("논술")], ["practical", t("실기")]]} />
          <noscript><button className="button">{t("검색")}</button></noscript>
        </form>
        {locale === "ko" && (
          <details className="ku-compare">
            <summary>
              <Icon name="chart" size={17} />내 점수와 비교
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </summary>
            <div className="ku-grade">
              <h3>내신으로 학과 찾기</h3>
              <p>2026학년도 4년제 수시 입결과 9등급제 내신을 비교해요.</p>
              <HomeGradeForm />
            </div>
          </details>
        )}
      </div>
      <div className="ku-results" id="results">
        <h2>{q && <span className="ku-query" title={q}>‘{q}’ </span>}
          {results} <strong>{total?.toLocaleString("ko-KR") ?? "—"}{unit}</strong>
        </h2>
        <MetricToggle href={path} params={filters} publicOnly={metrics !== "all"} locale={locale} />
        <Link scroll={false} href={path} className="ku-reset">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 10a8 8 0 1 1 .8 6M4 4v6h6"/>
          </svg>{reset}
        </Link>
      </div>
    </>
  );
}
