import { Fragment } from "react";
import { RankFilterForm } from "@/components/RankFilterForm";
import { Icon } from "@/components/Icon";
import { DisplayAd } from "@/components/DisplayAd";
import Link from "next/link";
import { dataRanking, type RankSearch } from "@/lib/rankings";
import { positivePage, toQuery } from "@/lib/query.mjs";
import { localizePath } from "@/lib/i18n.mjs";
import { regionLabel } from "@/lib/regions.mjs";
import { getRequestLocale, translateServerText, translateServerUniversity } from "@/lib/seo-server";
import { Pagination } from "@/components/Pagination";
import { UniversityLogo } from "@/components/UniversityLogo";
import { Notice } from "@/components/Notice";
import { StructuredData } from "@/components/StructuredData";
import { SITE_ORIGIN } from "@/lib/site-policy.mjs";
import { RankingSwitcherTabs } from "@/components/RankingSwitcherTabs";
import { RankingImageExport } from "@/components/RankingImageExport";
import { formatForeignReference } from "@/lib/currency";

function displayValue(value: number, kind: string): [string, string] {
  if (kind === "money")
    return value >= 10000
      ? [
          (value / 10000).toLocaleString("ko-KR", { maximumFractionDigits: 0 }),
          "만원",
        ]
      : [value.toLocaleString("ko-KR", { maximumFractionDigits: 0 }), "원"];
  return [
    value.toLocaleString("ko-KR", {
      minimumFractionDigits: kind === "percent" || kind === "person" ? 1 : 2,
      maximumFractionDigits: kind === "percent" || kind === "person" ? 1 : 2,
    }),
    kind === "percent" ? "%" : kind === "person" ? "명" : kind,
  ];
}
export async function DataRanking({
  slug,
  search,
}: {
  slug: string;
  search: RankSearch;
}) {
  const admissions = slug === "admissions",
    path = admissions
      ? "/admissions/ranking/"
      : `/universities/indicators/${slug}/`;
  const page = positivePage(search.page),
    q = typeof search.q === "string" ? search.q.slice(0, 100) : "",
    region =
      typeof search.region === "string" ? search.region.slice(0, 100) : "";
  // Previously shared sidebar links used school_type and admission_category.
  const kind = (search.kind ?? search.school_type) === "college" ? "college" : "four";
  const phase = String(search.phase ?? search.admission_category).toUpperCase() === "JEONGSI"
    ? "JEONGSI"
    : "SUSI";
  const year =
    search.year && /^\d{4}$/.test(search.year) ? search.year : undefined;
  const params = { year, q, region, ...(admissions ? { kind, phase } : {}) };
  const [data, locale] = await Promise.all([
    dataRanking(slug, { ...params, page, size: 40 }),
    getRequestLocale(),
  ]);
  const exportItems = data?.items.filter((row) => row.rank != null).slice(0, 20) ?? [];
  const showTop20 = !region && !q && page === 0 && exportItems.length === 20;
  const exportScope = showTop20
    ? "TOP 20"
    : `${region || q ? "필터 결과" : "현재 페이지"} ${exportItems.length}개교`;
  const localizedPath = localizePath(path, locale);
  const rankingsHref = localizePath("/admissions/ranking/", locale);
  const t = (text: string) => translateServerText(text, locale);
  const copy = {
    ko: { four: "4년제", college: "전문대", early: "수시", regular: "정시", entry: "학과별 입결", school: "대학 정보", guide: "산정 기준", save: "이미지 저장", year: admissions ? "학년도" : "년", total: "개 대학", sample: "건", clear: "초기화", area: "지역" },
    en: { four: "4-year", college: "College", early: "Early", regular: "Regular", entry: "Cutoffs", school: "Profile", guide: "Method", save: "Save", year: "", total: " schools", sample: "", clear: "Reset", area: "Region" },
    ja: { four: "4年制", college: "専門大", early: "随時", regular: "定時", entry: "入試結果", school: "大学情報", guide: "算出基準", save: "画像保存", year: "年", total: "校", sample: "件", clear: "リセット", area: "地域" },
    zh: { four: "四年制", college: "专科", early: "随时", regular: "定时", entry: "录取结果", school: "学校信息", guide: "排名依据", save: "保存图片", year: "年", total: "所大学", sample: "条", clear: "重置", area: "地区" },
  }[locale];
  const detailQuery = toQuery({ year: data?.selectedYear ?? year, phase });
  const direction = t(data?.metric.ascending ? "낮을수록 상위" : "높을수록 상위");
  const edition = data?.selectedYear ? `${data.selectedYear}${copy.year}` : undefined;
  const metric = t(data?.metric.label ?? "공시 지표");
  const baseSelection = admissions ? { kind, phase, year } : { year };
  const resetQuery = toQuery(baseSelection);
  const clearHref = resetQuery ? `${localizedPath}?${resetQuery}` : localizedPath;

  return (
    <>
      {data && (
        <>
          <StructuredData
            data={{
              "@type": "CollectionPage",
              name: translateServerText(
                admissions ? "2026 대학 입결 순위" : `${data.metric.label} 대학 순위`,
                locale,
              ),
              url: SITE_ORIGIN + localizedPath,
              mainEntity: {
                "@type": "ItemList",
                itemListElement: data.items.filter((row) => row.rank != null).map((row) => ({
                  "@type": "ListItem",
                  position: row.rank,
                  item: {
                    "@type": "CollegeOrUniversity",
                    name: translateServerUniversity(row.name, locale),
                    url: `${SITE_ORIGIN}${localizePath(`/universities/${row.universityId}/`, locale)}`,
                  },
                })),
              },
            }}
          />
          <StructuredData
            data={{
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: translateServerText("홈", locale), item: `${SITE_ORIGIN}${localizePath("/", locale)}` },
                { "@type": "ListItem", position: 2, name: translateServerText("대학 순위", locale), item: `${SITE_ORIGIN}${rankingsHref}` },
                ...(!admissions ? [{
                  "@type": "ListItem", position: 3, name: metric, item: SITE_ORIGIN + localizedPath,
                }] : []),
              ],
            }}
          />
        </>
      )}
      <section
        className="rank-page-header"
        data-ga-view={admissions ? "admission_ranking_view" : "official_indicator_ranking_view"}
        data-ga-param-year={data?.selectedYear ?? ""}
        data-ga-param-kind={admissions ? kind : ""}
        data-ga-param-phase={admissions ? phase : ""}
        data-ga-param-indicator={data?.metric.code ?? ""}
      >
        <RankingSwitcherTabs activeKey={admissions ? "admissions" : slug} locale={locale} edition={edition} />
      </section>
      {!data ? (
        <Notice>순위 데이터를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</Notice>
      ) : (
        <>
          <RankFilterForm action={localizedPath}>
            {admissions && (
              <div className="rank-choices" key={`${kind}-${phase}`}>
                <fieldset>
                  <legend className="sr-only">{t("대학 유형")}</legend>
                  {([["four", copy.four], ["college", copy.college]] as const).map(([key, text]) => (
                    <label key={key}>
                      <input type="radio" className="sr-only" name="kind" value={key} defaultChecked={key === kind} />
                      <span>{text}</span>
                    </label>
                  ))}
                </fieldset>
                <fieldset>
                  <legend className="sr-only">{t("모집 구분")}</legend>
                  {([["SUSI", copy.early], ["JEONGSI", copy.regular]] as const).map(([key, text]) => (
                    <label key={key}>
                      <input type="radio" className="sr-only" name="phase" value={key} defaultChecked={key === phase} />
                      <span>{text}</span>
                    </label>
                  ))}
                </fieldset>
              </div>
            )}
            <div className="rank-queries">
              {data.availableYears.length > 1 && (
                <select name="year" aria-label={t(admissions ? "입결 학년도" : "공시연도")}
                  key={data.selectedYear} defaultValue={data.selectedYear ?? ""}>
                  {data.availableYears.map((y) => <option value={y} key={y}>{y}{copy.year}</option>)}
                </select>
              )}
              <select name="region" aria-label={copy.area} defaultValue={region} key={region}>
                <option value="">{t("전체 지역")}</option>
                {data.regions.map((r) => <option key={r} value={r}>{t(regionLabel(r))}</option>)}
              </select>
              <div className="rank-query">
                <input key={q} type="search" name="q" maxLength={100} defaultValue={q}
                  aria-label={t("대학명으로 검색")} placeholder={t("대학명으로 검색")} />
                <button type="submit" aria-label={t("검색")}><Icon name="search" size={19} /></button>
              </div>
            </div>
          </RankFilterForm>

          <div id="results" className="rank-summary">
            <div className="rank-count">
              <span aria-live="polite"><b>{data.totalCount.toLocaleString("ko-KR")}</b>{copy.total}</span>
              {q || region ? <Link scroll={false} href={clearHref}>{copy.clear}</Link> : null}
              <span className="rank-caption">{metric} · {direction}</span>
            </div>
            <div className="rank-tools">
              <button type="button" popoverTarget="rank-guide" className="rank-help">
                <svg width="16" height="16" viewBox="0 0 20 20" stroke="currentColor" fill="none" strokeWidth="1.6" aria-hidden="true">
                  <circle cx="10" cy="10" r="8" /><path d="M10 9v5m0-9v2" />
                </svg>
                {copy.guide}
              </button>
              <RankingImageExport
                buttonLabel={showTop20 ? `TOP 20 ${copy.save}` : copy.save}
                title={
                  admissions
                    ? `${data.selectedYear ?? 2026} ${kind === "college" ? "전문대" : "4년제"} ${phase === "JEONGSI" ? "정시" : "수시"} 입결 순위${showTop20 ? " TOP 20" : ""}`
                    : `${data.selectedYear ?? 2026} 대학 ${data.metric.label} 순위${showTop20 ? " TOP 20" : ""}`
                }
                subtitle={`${showTop20 ? "" : `${exportScope} · 전체 순위 기준 · `}${data.metric.label} (${data.metric.ascending ? "낮을수록 상위" : "높을수록 상위"}) · 공식 공개 자료 집계`}
                rows={exportItems.map((r) => {
                  const [val, u] = displayValue(r.value, data.metric.kind);
                  return {
                    rank: r.rank,
                    name: r.name,
                    subLabel: regionLabel(r.region),
                    valueText: `${val}${u}`,
                  };
                })}
              />
            </div>
          </div>
          <section id="rank-guide" className="rank-guide" popover="auto" aria-labelledby="rank-guide-title">
            <header>
              <h2 id="rank-guide-title">{copy.guide}</h2>
              <button type="button" popoverTarget="rank-guide" popoverTargetAction="hide" aria-label={t("닫기")}>×</button>
            </header>
            <strong>{[edition, metric, direction].filter(Boolean).join(" · ")}</strong>
            <p>검색·지역 필터를 적용해도 전체 순위가 유지됩니다.</p>
            <p>
              {data.metric.description && data.metric.description !== "기존 대학 단위 입결 집계값"
                ? data.metric.description.replace(/[.。]$/, "") + ". " : ""}
              {admissions
                ? "4년제와 전문대는 수시와 정시를 나눠 비교합니다. 표본은 대학별 집계에 사용한 공개 입결 건수입니다."
                : "대학알리미의 동일 공시연도, 0보다 큰 공개값을 기준으로 정렬합니다."}{" "}
              개별 대학이나 학과의 종합적인 우열을 뜻하지 않습니다.
            </p>
            {admissions && <p>공식 자료로 확인된 일부 영역·우수 과목 선택 반영이 공개 모집단위·전형 조합의 50%를 초과하면 해당 학년도·모집 구분의 대학 순위를 —로 표시합니다. 보류 대학도 입결과 상세 정보를 유지하며 숫자 순위 뒤에 이름순으로 표시합니다. 미확인 사례는 임의로 보류하지 않습니다.{phase === "JEONGSI" ? " 또한 정시 일반학과 공개 표본 중 과반이 탐구 1과목만 반영하는 대학에는 '탐구 1과목' 배지를 자동 표시합니다." : ""}</p>}
          </section>
          {(region || q) && <p className="rank-filter-note">{t("검색·지역 필터를 적용해도 전체 순위가 유지됩니다.")}</p>}
          {data.items.length ? (
            <div className="rank-sheet">
              <table>
                <caption className="sr-only">{edition} {metric} · {direction}</caption>
                <thead>
                  <tr>
                    <th scope="col" className="rank-order">{t("순위")}</th>
                    <th scope="col">{t("대학명")}</th>
                    <th scope="col" className="rank-area">{copy.area}</th>
                    <th scope="col" className="rank-score">{metric}</th>
                    <th scope="col" className="rank-sample">{t(admissions ? "표본" : "공시연도")}</th>
                    <th scope="col" className="rank-visit"><span>{admissions ? copy.entry : copy.school}</span></th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((row) => {
                    const [value, unit] = displayValue(row.value, data.metric.kind);
                    const name = translateServerUniversity(row.name, locale);
                    const area = t(regionLabel(row.region));
                    const sample = admissions ? `${row.sampleCount}${copy.sample}` : `${row.year}${copy.year}`;
                    const fx = data.metric.kind === "money" && formatForeignReference(row.value, locale);
                    const school = localizePath(`/universities/${row.universityId}/`, locale);
                    const detail = admissions
                      ? localizePath(`/admissions/university/${row.universityId}/`, locale) + "?" + detailQuery
                      : school;
                    // Use the fixed grade/percentile scale. Filtering never stretches the bars.
                    const extent = unit === "등급" ? (9 - row.value) / 8
                      : unit === "백분위" || unit === "%" ? row.value / 100 : null;
                    const held = row.rankAssessment?.held;
                    return (
                      <Fragment key={row.universityId}>
                        <tr className={held ? "rank-held" : undefined}>
                          <td className="rank-order">
                            <b data-rank={row.rank} aria-label={row.rank == null ? "순위 산정 보류" : `${row.rank}위`}>
                              {row.rank ?? "—"}
                            </b>
                          </td>
                          <th scope="row">
                            <Link className="rank-school" href={school}>
                              <UniversityLogo id={row.universityId} name={name} logoPath={row.logoPath} />
                              <span>
                                <strong>{name}</strong>
                                {admissions && phase === "JEONGSI" && row.singleInquiry && (
                                  <span className="rank-badge" title="정시 일반학과 과반이 탐구 1과목만 반영">탐구 1과목</span>
                                )}
                                <small className="rank-mobile-info">{area} · {admissions ? t("표본") + " " : ""}{sample}</small>
                                {held && <small className="rank-warning">반영 기준 상이 · 순위 산정 보류</small>}
                              </span>
                            </Link>
                          </th>
                          <td className="rank-area">{area}</td>
                          <td className="rank-score">
                            <strong>{value}</strong> <span>{t(unit)}</span>
                            {fx && <small>{fx}</small>}
                            {extent !== null && !held && (
                              <span className="rank-scale" aria-hidden="true">
                                <span style={{ width: Math.min(100, Math.max(0, extent * 100)) + "%" }} />
                              </span>
                            )}
                          </td>
                          <td className="rank-sample">{sample}</td>
                          <td className="rank-visit">
                            <Link href={detail} aria-label={name + " " + (admissions ? copy.entry : copy.school)}>
                              <span>{admissions ? copy.entry : copy.school}</span><Icon name="arrow" size={16} />
                            </Link>
                          </td>
                        </tr>
                        {row.rankAssessment?.held && (
                          <tr className="rank-note">
                            <td colSpan={6}>
                              <details className="ranking-review">
                                <summary>보류 근거 보기</summary>
                                <p>{row.year}학년도 {phase === "SUSI" ? "수시 교과" : "정시 수능"} 공개 모집단위·전형 {row.rankAssessment.totalCount}개 중 선택 반영이 확인된 {row.rankAssessment.selectiveCount}개가 과반입니다. 의예·간호 등 일부 모집단위와 관계없이 대학 순위를 보류합니다.</p>
                                <ul>{row.rankAssessment.evidence.map(rule => <li key={rule.id}>{rule.scope}: {rule.reason} <a href={rule.sourceUrl} target="_blank" rel="noopener noreferrer">공식 근거 ↗</a></li>)}</ul>
                                <p>공개된 자료 범위의 판단이며 대학 전체 전형의 전수 검증을 뜻하지 않습니다.</p>
                              </details>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <Notice>조건에 맞는 공개 자료가 없어요. 연도나 검색 조건을 변경해 주세요.</Notice>
          )}
          <Pagination href={localizedPath} page={page} hasNext={data.hasNext} params={params} locale={locale} />
          <DisplayAd />
        </>
      )}
    </>
  );
}
