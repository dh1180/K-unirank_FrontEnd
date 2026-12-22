import { localizePath, type SiteLocale } from "@/lib/i18n.mjs";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { toQuery } from "@/lib/query.mjs";
import { MetricToggle } from "@/components/MetricToggle";

export function UniversityAdmissionFilters({
  id,
  locale = "ko",
  q,
  phase,
  track,
  year,
  metrics,
  availableYears = [2026],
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
  availableYears?: number[];
  campus?: string;
  campusOptions?: Array<{ id: string; label: string }>;
}) {
  const href = localizePath(`/admissions/university/${id}/`,locale);
  const filters = { q, phase, track, year: year ?? "all", metrics, campus };
  function chips(
    label: string,
    key: "phase" | "track" | "campus",
    options: [string, string][],
  ) {
    return (
      <div className="filter-chip-row">
        <span>{label}</span>
        <div>
          {options.map(([value, text]) => (
            <Link
              prefetch={false}
              key={value}
              scroll={false}
              className={`chip ${filters[key] === value ? "active" : ""}`}
              href={`${href}?${toQuery({ ...filters, [key]: value })}`}
              aria-current={filters[key] === value ? "true" : undefined}
            >
              {text}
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
      aria-label="대학별 입결 검색"
    >
      <div className="explorer-panel">
        <form
          data-ga-submit="admission_detail_search"
          data-ga-search-field="q"
          data-async-scroll="false"
          className="explorer-search"
          action={`${href}#admission-search`}
          method="get"
        >
          <Icon name="search" />
          <input
            name="q"
            aria-label="학과·전형 검색"
            placeholder="학과, 모집단위, 전형 검색"
            defaultValue={q}
          />
          {Object.entries({ phase, track, year: year ?? "all", metrics, campus }).map(
            ([key, value]) => (
              <input key={key} type="hidden" name={key} value={value ?? ""} />
            ),
          )}
          <button className="button primary">검색</button>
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
          <form
            data-async-scroll="false"
            className="filter-chip-row admission-year-filter"
            action={`${href}#admission-search`}
            method="get"
          >
            <label htmlFor="admission-year">입결 학년도</label>
            <div>
              {Object.entries({ q, phase, track, metrics, campus }).map(
                ([key, value]) => (
                  <input key={key} type="hidden" name={key} value={value} />
                ),
              )}
              <select
                id="admission-year"
                name="year"
                aria-label="입결 학년도"
                defaultValue={year ? String(year) : "all"}
              >
                {availableYears.map((y) => (
                  <option key={y} value={String(y)}>
                    {y}학년도
                  </option>
                ))}
                {(availableYears.length > 1 || !year) && (
                  <option value="all">전체 학년도</option>
                )}
              </select>
              <button className="button">적용</button>
            </div>
          </form>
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
          조건 초기화 ↻
        </Link>
      </div>
    </section>
  );
}
