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
  const rankingsHref = localizePath("/rankings/", locale);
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
                {
                  "@type": "ListItem",
                  position: 3,
                  name: translateServerText(admissions ? "2026 대학 입결 순위" : `${data.metric.label} 대학 순위`, locale),
                  item: SITE_ORIGIN + localizedPath,
                },
              ],
            }}
          />
        </>
      )}
      <p className="breadcrumb">
        <Link href={rankingsHref}>대학 순위</Link>
        <span>/</span>
        {admissions ? "입결 순위" : (data?.metric.label ?? "공시 지표")}
      </p>
      <section
        className="directory-heading"
        data-ga-view={
          admissions
            ? "admission_ranking_view"
            : "official_indicator_ranking_view"
        }
        data-ga-param-year={data?.selectedYear ?? ""}
        data-ga-param-kind={admissions ? kind : ""}
        data-ga-param-phase={admissions ? phase : ""}
        data-ga-param-indicator={data?.metric.code ?? ""}
      >
        <div>
          <p className="eyebrow">
            {admissions ? "ADMISSION RANKING" : "OFFICIAL DATA"}
          </p>
          <h1>
            {admissions
              ? "대학 입결 순위"
              : `${data?.metric.label ?? "공시 지표"} 대학 순위`}
          </h1>
          <p>
            {data?.metric.description ??
              "같은 기준과 연도의 공개 자료를 비교합니다."}
          </p>
        </div>
        {data && (
          <div className="ranking-method">
            <b>{data.metric.ascending ? "낮을수록 상위" : "높을수록 상위"}</b>
            <span>
              {data.selectedYear}년 · {data.metric.label}
            </span>
          </div>
        )}
      </section>
      <RankingSwitcherTabs activeKey={admissions ? "admissions" : slug} locale={locale} />
      {!data ? (
        <Notice>
          순위 데이터를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
        </Notice>
      ) : (
        <>
          <form className="ranking-controls" data-async-scroll="false" method="get" action={localizedPath}>
            {admissions && (
              <>
                <label>
                  대학 유형
                  <select name="kind" defaultValue={kind}>
                    <option value="four">4년제</option>
                    <option value="college">전문대</option>
                  </select>
                </label>
                <label>
                  모집 구분
                  <select name="phase" defaultValue={phase}>
                    <option value="SUSI">수시</option>
                    <option value="JEONGSI">정시</option>
                  </select>
                </label>
              </>
            )}
            <label>
              {admissions ? "입결 학년도" : "공시연도"}
              <select name="year" defaultValue={data.selectedYear ?? ""}>
                {data.availableYears.map((y) => (
                  <option key={y} value={y}>
                    {y}년
                  </option>
                ))}
              </select>
            </label>
            <label className="ranking-search">
              대학명
              <input
                type="search"
                name="q"
                placeholder="대학명으로 검색"
                defaultValue={q}
              />
            </label>
            <input type="hidden" name="region" value={region} />
            <button className="button primary">조회</button>
          </form>
          <div className="region-chips">
            <Link
              scroll={false}
              className={`chip ${!region ? "active" : ""}`}
              href={`${localizedPath}?${toQuery({ ...params, region: "" })}`}
            >
              전체 지역
            </Link>
            {data.regions.map((r) => (
              <Link
                key={r}
                scroll={false}
                className={`chip ${r === region ? "active" : ""}`}
                href={`${localizedPath}?${toQuery({ ...params, region: r })}`}
              >
                {regionLabel(r)}
              </Link>
            ))}
          </div>
          <DisplayAd />
          <div className="result-toolbar" id="results">
            <p>
              <b>{data.totalCount.toLocaleString("ko-KR")}</b>개 대학
            </p>
            <div className="toolbar-right-actions">
              <span>검색·지역 필터를 적용해도 전체 순위가 유지됩니다.</span>
              <RankingImageExport
                buttonLabel={`순위 이미지 저장 (${exportScope})`}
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
          {data.items.length ? (
            <div className="data-ranking-list">
              <div className="data-ranking-head">
                <span>순위</span>
                <span>대학</span>
                <span>{data.metric.label}</span>
                <span>{admissions ? "표본" : "공시연도"}</span>
              </div>
              {data.items.map((row) => {
                const [value, unit] = displayValue(row.value, data.metric.kind);
                return (
                  <div
                    className="data-ranking-row"
                    key={`${row.universityId}-${row.rank}`}
                  >
                    <b className={`rank-number ${row.rank != null && row.rank <= 3 ? `top rank-${row.rank}` : ""}`} aria-label={row.rank == null ? "순위 산정 보류" : `${row.rank}위`}>
                      {row.rank ?? "—"}
                    </b>
                    <Link
                      className="data-ranking-university"
                      href={localizePath(`/universities/${row.universityId}/`, locale)}
                    >
                      <UniversityLogo
                        id={row.universityId}
                        name={row.name}
                        logoPath={row.logoPath}
                      />
                      <span>
                        <strong>
                          {row.name}
                          {admissions && phase === "JEONGSI" && row.singleInquiry && (
                            <span
                              title="정시 일반학과 과반이 탐구 1과목만 반영"
                              style={{
                                marginLeft: "6px",
                                padding: "2px 6px",
                                borderRadius: "999px",
                                fontSize: "11px",
                                fontWeight: 600,
                                background: "#eef2ff",
                                color: "#3b5bdb",
                                verticalAlign: "middle",
                                whiteSpace: "nowrap",
                              }}
                            >
                              탐구 1과목
                            </span>
                          )}
                        </strong>
                        <small>{regionLabel(row.region)}</small>
                        {row.rankAssessment?.held && <small className="ranking-held-label">반영 기준 상이 · 순위 산정 보류</small>}
                      </span>
                    </Link>
                    <span className="data-ranking-value">
                      <b>{value}</b>
                      <small>{unit}</small>
                      {data.metric.kind === "money" && formatForeignReference(row.value, locale) && (
                        <small className="ranking-fx-sub">{formatForeignReference(row.value, locale)}</small>
                      )}
                    </span>
                    <span className="data-ranking-sample">
                      {admissions ? `${row.sampleCount}건` : `${row.year}년`}
                      {row.rankAssessment?.held && (
                        <details className="ranking-review">
                          <summary>보류 근거 보기</summary>
                          <p>{row.year}학년도 {phase === "SUSI" ? "수시 교과" : "정시 수능"} 공개 모집단위·전형 {row.rankAssessment.totalCount}개 중 선택 반영이 확인된 {row.rankAssessment.selectiveCount}개가 과반입니다. 의예·간호 등 일부 모집단위와 관계없이 대학 순위를 보류합니다.</p>
                          <ul>{row.rankAssessment.evidence.map(rule => <li key={rule.id}>{rule.scope}: {rule.reason} <a href={rule.sourceUrl} target="_blank" rel="noopener noreferrer">공식 근거 ↗</a></li>)}</ul>
                          <p>공개된 자료 범위의 판단이며 대학 전체 전형의 전수 검증을 뜻하지 않습니다.</p>
                        </details>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <Notice>
              조건에 맞는 공개 자료가 없어요. 연도나 검색 조건을 변경해 주세요.
            </Notice>
          )}
          <Pagination
            href={localizedPath}
            page={page}
            hasNext={data.hasNext}
            params={params}
            locale={locale}
          />
          {data.items.length >= 12 && <DisplayAd />}
          <div className="method-note">
            <strong>이 순위의 기준</strong>
            <p>
              {data.metric.description}.{" "}
              {admissions
                ? "4년제와 전문대, 등급과 백분위는 각각 분리해서 비교합니다. 모집인원 가중평균은 모집인원이 있는 표본을 사용합니다."
                : "대학알리미의 동일 공시연도, 0보다 큰 공개값을 기준으로 정렬합니다."}{" "}
              개별 대학이나 학과의 종합적인 우열을 뜻하지 않습니다.
            </p>
            {admissions && <p>공식 자료로 확인된 일부 영역·우수 과목 선택 반영이 공개 모집단위·전형 조합의 50%를 초과하면 해당 학년도·모집 구분의 대학 순위를 —로 표시합니다. 보류 대학도 입결과 상세 정보를 유지하며 숫자 순위 뒤에 이름순으로 표시합니다. 미확인 사례는 임의로 보류하지 않습니다.{phase === "JEONGSI" ? " 또한 정시 일반학과 공개 표본 중 과반이 탐구 1과목만 반영하는 대학에는 '탐구 1과목' 배지를 자동 표시합니다." : ""}</p>}
            <Link href={rankingsHref}>다른 순위 둘러보기 →</Link>
          </div>
        </>
      )}
    </>
  );
}
