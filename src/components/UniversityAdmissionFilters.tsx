import { localizePath, type SiteLocale } from "@/lib/i18n.mjs";
import Link from "next/link";
import { SearchBox } from "@/components/SearchBox";
import { ADMISSION_YEARS, toQuery } from "@/lib/query.mjs";
import { translateText } from "@/lib/i18n-phrases.mjs";
import { MetricToggle } from "@/components/MetricToggle";

export function AdmissionYearFilter({ action, year, locale, params }: {
  action: string;
  year?: number;
  locale: SiteLocale;
  params: Record<string, string>;
}) {
  const t = (s: string) => locale === "ko" ? s : translateText(s, locale);
  const suffix = { ko: "학년도", en: "", ja: "年度", zh: "学年" }[locale];
  return (
    <form data-async-scroll="false" className="filter-chip-row admission-year-filter" action={action} method="get">
      <label htmlFor="admission-year">{t("입결 학년도")}</label>
      <div>
        {Object.entries(params).map(([key, value]) => (
          <input key={key} type="hidden" name={key} value={value} />
        ))}
        <select id="admission-year" name="year" key={year ?? "all"} defaultValue={year ?? "all"}>
          {ADMISSION_YEARS.map(y => <option key={y} value={y}>{y}{suffix}</option>)}
          <option value="all">{t("전체 학년도")}</option>
        </select>
        <button className="button" type="submit">{t("적용")}</button>
      </div>
    </form>
  );
}

export function UniversityAdmissionFilters({
  id,
  locale = "ko",
  q,
  phase,
  track,
  year,
  metrics,
  campus = "",
  campusOptions = [],
}: {
  id: string;
  locale?: SiteLocale;
  q: string;
  phase: string;
  track: string;
  year?: number;
  metrics: string;
  campus?: string;
  campusOptions?: Array<{ id: string; label: string }>;
}) {
  const t = (s: string) => locale === "ko" ? s : translateText(s, locale);
  const href = localizePath(`/admissions/university/${id}/`,locale);
  const filters = { q, phase, track, year: year ?? "all", metrics, campus };
  function chips(
    label: string,
    key: "phase" | "track" | "campus",
    options: [string, string][],
  ) {
    return (
      <div className="filter-chip-row">
        <span>{t(label)}</span>
        <div>
          {options.map(([value, text]) => (
            <Link
              key={value}
              scroll={false}
              className={`chip ${filters[key] === value ? "active" : ""}`}
              href={`${href}?${toQuery({ ...filters, [key]: value })}`}
              aria-current={filters[key] === value ? "true" : undefined}
            >
              {t(text)}
            </Link>
          ))}
        </div>
      </div>
    );
  }
  return (
    <section
      className="university-admission-search"
      id="admission-search"
      aria-label={t("대학별 입결 검색")}
    >
      <div className="explorer-panel">
        <form
          data-ga-submit="admission_detail_search"
          data-ga-search-field="q"
          data-async-scroll="false"
          role="search"
          action={`${href}#admission-search`}
          method="get"
        >
          <SearchBox submitLabel={t("검색")}>
            <input
              type="search"
              name="q"
              key={q}
              aria-label={t("학과·전형 검색")}
              placeholder={t("학과, 모집단위, 전형 검색")}
              defaultValue={q}
            />
          </SearchBox>
          {Object.entries({ phase, track, year: year ?? "all", metrics, campus }).map(
            ([key, value]) => (
              <input key={key} type="hidden" name={key} value={value ?? ""} />
            ),
          )}
        </form>
        <div className="filter-groups">
          {campusOptions.length > 0 &&
            chips("캠퍼스", "campus", [
              ["", "전체"],
              ...campusOptions.map((c) => [c.id, c.label] as [string, string]),
            ])}
          {chips("모집 구분", "phase", [
            ["", "전체"],
            ["SUSI", "수시"],
            ["JEONGSI", "정시"],
          ])}
          {chips("전형 유형", "track", [
            ["", "전체"],
            ["student", "학생부교과"],
            ["holistic", "학생부종합"],
            ["csat", "수능"],
            ["essay", "논술"],
            ["practical", "실기"],
          ])}
          <AdmissionYearFilter
            action={`${href}#admission-search`}
            locale={locale}
            year={year}
            params={{ q, phase, track, metrics, campus }}
          />
        </div>
      </div>
      <div className="admission-controls">
        <MetricToggle
          locale={locale}
          href={href}
          params={{ q, phase, track, year: year ?? "all", campus }}
          publicOnly={metrics !== "all"}
        />
        <Link className="reset-link" scroll={false} href={href}>
          {t("조건 초기화 ↻")}
        </Link>
      </div>
    </section>
  );
}
