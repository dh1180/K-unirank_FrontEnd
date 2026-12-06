import { localizedPageMetadata, getRequestLocale, translateServerText, translateServerUniversity } from "@/lib/seo-server";
import { localizePath } from "@/lib/i18n.mjs";
import { ExploreTabs } from "@/components/ExploreTabs";
import { DisplayAd } from "@/components/DisplayAd";
import { StructuredData } from "@/components/StructuredData";
import { SITE_ORIGIN } from "@/lib/site-policy.mjs";
import type { Metadata } from "next";
import Link from "next/link";
import { compareGrades } from "@/lib/api";
import { gradeIsValid, positivePage, toQuery } from "@/lib/query.mjs";
import { Notice } from "@/components/Notice";
import { Pagination } from "@/components/Pagination";
import { UniversityLogo } from "@/components/UniversityLogo";
import { Icon } from "@/components/Icon";
import { GradePositionBar } from "@/components/GradePositionBar";
import { CsatAvgCalculator } from "@/components/CsatAvgCalculator";
import { PortfolioAddButton } from "@/components/PortfolioAddButton";

export async function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata(
    {
      ko: {
        title: "2026 내 점수로 대학·학과 찾기 · 정시 백분위·수시 등급 비교",
        description: "수능 평균 백분위(가·나·다군)와 9등급제 내신 평균을 2026 공식 50%·70% 컷과 3초 만에 비교해 지원 가능 학과를 찾으세요.",
        keywords: ["내 점수로 대학 찾기", "정시 백분위 대학 찾기", "내신 등급으로 대학 찾기", "가나다군 배치", "2026 정시 수시 입결 비교"],
      },
      en: {
        title: "2026 Match Korean Universities & Majors by CSAT Percentile & GPA",
        description: "Compare your CSAT percentile or 9-scale GPA against 2026 official 50% and 70% admission cutoffs across 363 Korean universities.",
        keywords: ["Korean university score match", "CSAT percentile calculator", "Susi GPA cutoff comparison"],
      },
      ja: {
        title: "2026 修能百分位・内申等級で韓国の大学・学科を検索",
        description: "修能平均百分位または9等級制の内申平均を2026年公式50%・70%カットと比較し、出願可能な韓国の大学・学科を検索できます。",
        keywords: ["韓国大学 点数 検索", "定時 随時 50% 70% カット比較", "韓国大学 学科検索"],
      },
      zh: {
        title: "2026 按高考百分位·内申等级匹配韩国大学与专业",
        description: "输入修能平均百分位或9等级制内申成绩，与2026年韩国官方50%·70%录取线快速对比，一键加入志愿清单。",
        keywords: ["韩国大学分数匹配", "定时随时录取分数线对比", "韩国专业录取线查询"],
      },
    },
    "/admissions/compare/",
  );
}

type Search = {
  grade?: string;
  year?: string;
  mode?: string;
  school_type?: string;
  group?: string;
  track?: string;
  special?: string;
  scope?: string;
  chart_min?: string;
  q?: string;
  region?: string;
  university?: string;
  page?: string;
};

const regions = [
  "서울", "경기", "인천", "부산", "대구", "광주", "대전", "울산", "세종",
  "강원", "충북", "충남", "전북", "전남", "경북", "경남", "제주",
];

function percentileIsValid(raw: string): boolean {
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(raw)) return false;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 && n <= 100;
}

export default async function GradeComparisonPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const [raw, locale] = await Promise.all([searchParams, getRequestLocale()]);
  const compareBase = localizePath("/admissions/compare/", locale);
  const portfolioHref = localizePath("/portfolio/", locale);

  // Default to Jeongsi during December-January admissions season, while preserving legacy Susi links that pass ?track=... without ?mode=...
  const mode: "jeongsi" | "susi" =
    raw.mode === "susi" ? "susi" : raw.mode === "jeongsi" ? "jeongsi" : raw.track ? "susi" : "jeongsi";
  const isJeongsi = mode === "jeongsi";
  const schoolType: "university" | "college" = raw.school_type === "college" ? "college" : "university";
  const group: "all" | "가" | "나" | "다" =
    raw.group === "가" || raw.group === "나" || raw.group === "다" ? raw.group : "all";

  const grade = typeof raw.grade === "string" ? raw.grade.trim() : "";
  const requestedYear = Number(raw.year);
  const year =
    Number.isInteger(requestedYear) && requestedYear >= 2000 && requestedYear <= 2100
      ? requestedYear
      : undefined;
  const track = raw.track === "holistic" ? "holistic" : "student";
  const special = raw.special === "all" ? "all" : "exclude";
  const scope = raw.scope === "all" ? "all" : "near";
  const chartMin = ["1", "2", "3", "5"].includes(raw.chart_min ?? "") ? raw.chart_min! : "2";
  const q = typeof raw.q === "string" ? raw.q.slice(0, 120) : "";
  const region = typeof raw.region === "string" ? raw.region.slice(0, 60) : "";
  const university = typeof raw.university === "string" ? raw.university.slice(0, 160) : "";
  const page = positivePage(raw.page);

  const attempted = grade.length > 0;
  const valid = isJeongsi ? percentileIsValid(grade) : gradeIsValid(grade);
  const data =
    attempted && valid
      ? await compareGrades({
          grade,
          year,
          mode,
          school_type: schoolType,
          group,
          track,
          special,
          scope,
          chart_min: chartMin,
          q,
          region,
          university,
          page,
          size: 60,
        })
      : null;

  const unitLabel = isJeongsi ? "백분위" : "등급";
  const nearLabel = isJeongsi ? "내 점수 ±6점" : schoolType === "college" ? "내 등급 ±0.8" : "내 등급 ±0.5";

  return (
    <div className="comparison-page">
      <StructuredData
        data={{
          "@type": "WebApplication",
          name: translateServerText("내 점수로 학과 찾기", locale),
          url: `${SITE_ORIGIN}${compareBase}`,
          applicationCategory: "EducationalApplication",
          operatingSystem: "All",
          offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
        }}
      />
      <StructuredData
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: translateServerText("홈", locale), item: `${SITE_ORIGIN}${localizePath("/", locale)}` },
            { "@type": "ListItem", position: 2, name: translateServerText("내 점수로 학과 찾기", locale), item: `${SITE_ORIGIN}${compareBase}` },
          ],
        }}
      />
      <ExploreTabs active="compare" />
      <section
        data-ga-view="admission_compare_view"
        data-ga-param-year={data?.selectedYear ?? ""}
        className="comparison-intro"
      >
        <div>
          <p className="eyebrow">3-SECOND SCORE MATCH</p>
          <h1>내 점수로 학과 찾기</h1>
          <p>
            {isJeongsi
              ? "수능 평균 백분위를 가·나·다군 공개 50%·70% 컷과 3초 만에 비교하고 내 원서함에 바로 담아보세요."
              : "내신 평균등급을 수시 공개 50%·70% 컷과 나란히 비교하고 수시 6장 원서함에 바로 담아보세요."}
          </p>
        </div>
        {data && (
          <div className="my-grade-summary">
            <span>{isJeongsi ? "내 평균 백분위" : "내 평균등급"}</span>
            <strong>
              {data.grade.toFixed(2)}
              <small>{unitLabel}</small>
            </strong>
            <span>
              {schoolType === "college" ? "전문대" : "4년제"} ·{" "}
              {isJeongsi
                ? `정시 수능${group !== "all" ? ` (${group}군)` : ""}`
                : track === "student"
                  ? "학생부교과"
                  : "학생부종합"}{" "}
              · {data.selectedYear}학년도
            </span>
          </div>
        )}
      </section>

      <form
        method="get"
        action={`${compareBase}#comparison-results`}
        data-ga-submit="admission_compare_search"
        data-ga-search-field="q"
        className="comparison-builder"
      >
        <div className="compare-builder-head">
          <div className="compare-mode-seg" role="tablist" aria-label="모집 시기 선택">
            <Link
              href={`${compareBase}?${toQuery({ mode: "jeongsi", school_type: schoolType, q, region })}`}
              className={`compare-mode-pill ${isJeongsi ? "active" : ""}`}
              aria-current={isJeongsi ? "page" : undefined}
            >
              <strong>정시 수능 매칭</strong>
              <span>백분위 · 가/나/다군</span>
            </Link>
            <Link
              href={`${compareBase}?${toQuery({ mode: "susi", school_type: schoolType, track, q, region })}`}
              className={`compare-mode-pill ${!isJeongsi ? "active" : ""}`}
              aria-current={!isJeongsi ? "page" : undefined}
            >
              <strong>수시 내신 매칭</strong>
              <span>9등급제 교과·종합</span>
            </Link>
          </div>
          <div className="compare-school-seg" aria-label="대학 유형 선택">
            <Link
              href={`${compareBase}?${toQuery({ mode, school_type: "university", grade: valid ? grade : undefined, q, region })}`}
              className={`compare-school-pill ${schoolType === "university" ? "active" : ""}`}
              aria-current={schoolType === "university" ? "true" : undefined}
            >
              4년제 대학
            </Link>
            <Link
              href={`${compareBase}?${toQuery({ mode, school_type: "college", grade: valid ? grade : undefined, q, region })}`}
              className={`compare-school-pill ${schoolType === "college" ? "active" : ""}`}
              aria-current={schoolType === "college" ? "true" : undefined}
            >
              전문대
            </Link>
          </div>
        </div>

        <input type="hidden" name="mode" value={mode} />
        <input type="hidden" name="school_type" value={schoolType} />
        {year && <input type="hidden" name="year" value={year} />}
        {!isJeongsi && schoolType === "college" && (
          <input type="hidden" name="track" value="student" />
        )}
        <div className={`compare-main-fields ${!isJeongsi && schoolType === "college" ? "two-col" : ""}`}>
          <label htmlFor="grade">
            {isJeongsi ? "수능 평균 백분위 (0~100)" : "내신 평균등급 (1.0~9.0)"}
            <input
              id="grade"
              name="grade"
              type="number"
              min={isJeongsi ? "0" : "1"}
              max={isJeongsi ? "100" : "9"}
              step="0.01"
              defaultValue={grade}
              placeholder={isJeongsi ? "예: 85.50" : "예: 2.80"}
              required
            />
          </label>
          {isJeongsi ? (
            <label htmlFor="group">
              모집군
              <select id="group" name="group" defaultValue={group}>
                <option value="all">전체 군 (가·나·다)</option>
                <option value="가">가군</option>
                <option value="나">나군</option>
                <option value="다">다군</option>
              </select>
            </label>
          ) : schoolType === "university" ? (
            <label htmlFor="track">
              전형 유형
              <select id="track" name="track" defaultValue={track}>
                <option value="student">학생부교과</option>
                <option value="holistic">학생부종합</option>
              </select>
            </label>
          ) : null}
          <button className="button primary" type="submit">
            <Icon name="search" size={17} />
            학과 찾아보기
          </button>
        </div>

        {isJeongsi && <CsatAvgCalculator inputId="grade" />}

        <div className="compare-grade-presets" aria-label="빠른 점수 탐색">
          <span>빠른 선택</span>
          {isJeongsi
            ? ["95", "90", "85", "80", "75", "70", "60"].map((p) => (
                <Link
                  key={p}
                  className={Number(grade) === Number(p) && grade !== "" ? "active" : ""}
                  href={`${compareBase}?${toQuery({ mode: "jeongsi", school_type: schoolType, group, grade: p })}#comparison-results`}
                >
                  {`백분위 ${p}`}
                </Link>
              ))
            : ["1.5", "2.0", "2.5", "3.0", "3.5", "4.0", "5.0"].map((g) => (
                <Link
                  key={g}
                  className={grade === g || grade === `${g}0` ? "active" : ""}
                  href={`${compareBase}?${toQuery({ mode: "susi", school_type: schoolType, grade: g, track })}#comparison-results`}
                >
                  {`${g}등급`}
                </Link>
              ))}
        </div>

        <details className="compare-extra">
          <summary>
            검색 조건 더 설정하기{" "}
            <span>
              {scope === "all" ? "전체 범위" : nearLabel}
              {q ? ` · ${q}` : ""}
              {region ? ` · ${region}` : ""}
              {university ? ` · ${university}` : ""}
            </span>
          </summary>
          <div className="compare-extra-fields">
            <label htmlFor="scope">
              비교 범위
              <select id="scope" name="scope" defaultValue={scope}>
                <option value="near">{nearLabel}</option>
                <option value="all">전체 학과 보기</option>
              </select>
            </label>
            <label htmlFor="special">
              전형 범위
              <select id="special" name="special" defaultValue={special}>
                <option value="exclude">일반전형 중심</option>
                <option value="all">특별전형 포함</option>
              </select>
            </label>
            <label htmlFor="q">
              학과 검색
              <input id="q" name="q" defaultValue={q} placeholder="컴퓨터, 간호, 경영 등" />
            </label>
            <label htmlFor="region">
              지역
              <select id="region" name="region" defaultValue={region}>
                <option value="">전국</option>
                {region.includes(",") && <option value={region}>{region.split(",").join(" · ")}</option>}
                {regions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <label htmlFor="university">
              대학 이름
              <input id="university" name="university" defaultValue={university} placeholder="대학명 (쉼표로 구분)" maxLength={160} />
            </label>
            <label htmlFor="chart_min">
              대학 요약 최소 표본
              <select id="chart_min" name="chart_min" defaultValue={chartMin}>
                {[1, 2, 3, 5].map((n) => (
                  <option key={n} value={n}>
                    {`${n}건 이상`}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </details>
      </form>

      <DisplayAd />

      {!attempted && (
        <Notice>
          {isJeongsi
            ? "수능 평균 백분위(0~100)를 입력하면 가·나·다군 지원 가능 학과를 바로 비교할 수 있어요."
            : "내신 평균등급(1.0~9.0)을 입력하면 비슷한 입결의 학과를 확인할 수 있어요."}
        </Notice>
      )}
      {attempted && !valid && (
        <Notice>
          {isJeongsi
            ? "수능 백분위는 0~100 사이 숫자로 입력해 주세요."
            : "내신 등급은 1.0~9.0 사이 숫자로 입력해 주세요."}
        </Notice>
      )}
      {attempted && valid && !data && (
        <Notice>잠시 결과를 불러오지 못했어요. 다시 조회해 주세요.</Notice>
      )}

      {data && (
        <>
          <section className="comparison-results" id="comparison-results">
            <div className="comparison-result-heading">
              <div>
                <h2>
                  내 점수와 가까운 학과{" "}
                  <span>
                    {data.totalCount.toLocaleString(locale === "ko" ? "ko-KR" : "en-US")}
                    {locale === "en" ? " items" : "건"}
                  </span>
                </h2>
                <p>
                  {data.selectedYear}학년도 · {schoolType === "college" ? "전문대" : "4년제"} ·{" "}
                  {isJeongsi ? `정시 수능${group !== "all" ? ` · ${group}군` : ""}` : track === "student" ? "학생부교과" : "학생부종합"} ·{" "}
                  {scope === "all" ? "전체 범위" : nearLabel}
                  {region ? ` · ${region}` : ""}
                  {university ? ` · ${university}` : ""}
                </p>
              </div>
              <Link className="button portfolio-jump-btn" href={portfolioHref}>
                내 원서함에서 비교하기 →
              </Link>
            </div>

            {isJeongsi && (
              <div className="compare-group-pills" aria-label="모집군 빠른 필터">
                {(
                  [
                    { key: "all", label: "전체 군" },
                    { key: "가", label: "가군" },
                    { key: "나", label: "나군" },
                    { key: "다", label: "다군" },
                  ] as const
                ).map((g) => (
                  <Link
                    key={g.key}
                    scroll={false}
                    className={`chip ${group === g.key ? "active" : ""}`}
                    href={`${compareBase}?${toQuery({
                      mode,
                      school_type: schoolType,
                      grade,
                      group: g.key,
                      special,
                      scope,
                      chart_min: chartMin,
                      q,
                      region,
                      university,
                    })}#comparison-results`}
                  >
                    {g.label}
                  </Link>
                ))}
              </div>
            )}

            <p className="comparison-disclaimer">
              공식 공개 50%·70% 컷 기준 단순 비교이며, 실제 원서 접수 전 각 대학의 영역별 반영비율과 변환표준점수를 꼭 확인하세요.
            </p>

            {data.items.length > 0 && (() => {
              const safeCnt = data.items.filter((i) => i.fitTier === "SAFE").length;
              const fitCnt = data.items.filter((i) => i.fitTier === "FIT").length;
              const reachCnt = data.items.filter((i) => i.fitTier === "REACH").length;
              const upCnt = data.items.length - safeCnt - fitCnt - reachCnt;
              const total = data.items.length;
              return (
                <div className="compare-fit-summary" aria-label="현재 페이지 분포 요약">
                  <div className="compare-fit-counts">
                    <span className="fit-chip tone-ahead">안정 <b>{safeCnt}</b>건</span>
                    <span className="fit-chip tone-fit">적정 <b>{fitCnt}</b>건</span>
                    <span className="fit-chip tone-near">소신 <b>{reachCnt}</b>건</span>
                    <span className="fit-chip tone-behind">상향 <b>{upCnt}</b>건</span>
                  </div>
                  <div className="compare-fit-bar" aria-hidden="true">
                    {safeCnt > 0 && <span className="seg-ahead" style={{ width: `${(safeCnt / total) * 100}%` }} />}
                    {fitCnt > 0 && <span className="seg-fit" style={{ width: `${(fitCnt / total) * 100}%` }} />}
                    {reachCnt > 0 && <span className="seg-near" style={{ width: `${(reachCnt / total) * 100}%` }} />}
                    {upCnt > 0 && <span className="seg-behind" style={{ width: `${(upCnt / total) * 100}%` }} />}
                  </div>
                </div>
              );
            })()}

            {!data.items.length ? (
              <Notice>조건에 맞는 학과가 없어요. 비교 범위를 ‘전체 학과 보기’로 넓혀 보세요.</Notice>
            ) : (
              <ol className="compare-result-list">
                {data.items.map((row) => {
                  const uName = translateServerUniversity(row.universityName, locale);
                  const fitTier = row.fitTier ?? "INFO";
                  const fitLabel = row.fitLabel ?? row.positionLabel;
                  return (
                    <li className="compare-result-row" key={row.resultId}>
                      <UniversityLogo id={row.universityId} name={uName} size="small" />
                      <div className="compare-result-copy">
                        <div className="compare-title-badges">
                          <Link
                            className="compare-university-name"
                            href={localizePath(`/universities/${row.universityId}/`, locale)}
                          >
                            {uName}
                          </Link>
                          {row.recruitmentGroup && (
                            <span className="compare-group-badge">{row.recruitmentGroup}</span>
                          )}
                          {row.singleInquiry && (
                            <span className="compare-caution-badge" title="탐구 1과목 반영 대학">
                              탐구 1과목
                            </span>
                          )}
                          {row.selectiveTrack && (
                            <span className="compare-caution-badge warn" title="일부 영역 선택 반영 확인 필요">
                              선택반영 확인
                            </span>
                          )}
                        </div>
                        <Link
                          className="compare-major-name"
                          href={localizePath(`/admissions/unit/${row.recruitmentUnitId}/`, locale)}
                        >
                          {translateServerText(row.recruitmentUnitName, locale)}
                        </Link>
                        <p>
                          {row.selectionName}
                          {row.recruitmentCount != null ? ` · 모집 ${row.recruitmentCount}명` : ""}
                          {row.competitionRate != null ? ` · 경쟁률 ${Number(row.competitionRate).toFixed(2)}:1` : ""}
                        </p>
                      </div>
                      <div className="compare-result-score">
                        <div className="compare-score-values">
                          <div>
                            <span>{isJeongsi ? "내 백분위" : "내 등급"}</span>
                            <strong className="my-grade">
                              {data.grade.toFixed(2)}
                              <small>{unitLabel}</small>
                            </strong>
                          </div>
                          <div>
                            <span>{row.referenceBasis}</span>
                            <strong>
                              {row.referenceCut.toFixed(2)}
                              <small>{unitLabel}</small>
                            </strong>
                          </div>
                        </div>
                        <div className="compare-action-cluster">
                          <span className={`fit-pill tier-${fitTier.toLowerCase()}`}>{fitLabel}</span>
                          <PortfolioAddButton
                            item={{
                              resultId: row.resultId,
                              unitId: row.recruitmentUnitId,
                              universityId: row.universityId,
                              universityName: row.universityName,
                              unitName: row.recruitmentUnitName,
                              phase: isJeongsi ? "JEONGSI" : "SUSI",
                              group: row.recruitmentGroup ?? "",
                              selectionName: row.selectionName,
                              cut50: row.cut50,
                              cut70: row.cut70,
                              unit: unitLabel,
                            }}
                          />
                        </div>
                      </div>
                      <GradePositionBar
                        myGrade={data.grade}
                        cut50={row.cut50}
                        cut70={row.cut70}
                        fallbackCut={row.referenceCut}
                        tone={row.positionTone}
                        locale={locale}
                        mode={mode}
                      />
                      <details className="compare-row-details">
                        <summary>전형 상세 보기</summary>
                        <div>
                          <p>
                            {row.selectionCategory} · {row.selectionName} ({row.positionLabel})
                          </p>
                          <dl>
                            <div>
                              <dt>50% 컷</dt>
                              <dd>
                                {row.cut50?.toFixed(2) ?? "미공개"}
                                {row.cut50 !== null ? unitLabel : ""}
                              </dd>
                            </div>
                            <div>
                              <dt>70% 컷 / 평균</dt>
                              <dd>
                                {row.cut70?.toFixed(2) ?? "미공개"}
                                {row.cut70 !== null ? unitLabel : ""}
                              </dd>
                            </div>
                            <div>
                              <dt>수집 기준</dt>
                              <dd>{row.sourceName}</dd>
                            </div>
                          </dl>
                          <Link
                            className="compare-source-link"
                            href={localizePath(`/admissions/unit/${row.recruitmentUnitId}/`, locale)}
                          >
                            학과별 전체 전형 입결 보기 →
                          </Link>
                        </div>
                      </details>
                    </li>
                  );
                })}
              </ol>
            )}
            <Pagination
              anchor="comparison-results"
              href={compareBase}
              page={page}
              hasNext={data.hasNext}
              locale={locale}
              params={{
                mode,
                school_type: schoolType,
                group,
                grade,
                year,
                track,
                special,
                scope,
                chart_min: chartMin,
                q,
                region,
                university,
              }}
            />
          </section>

          <details className="compare-universities">
            <summary>
              <span>
                대학별 입결 요약 <b>{data.chartUniversityCount}개 대학</b>
              </span>
              <span>평균 {unitLabel} 보기</span>
            </summary>
            <p>
              최소 {data.chartMin}개 모집단위의 공개 {unitLabel} 평균입니다. 학과마다 입결이 다를 수 있어요.
            </p>
            {!data.charts.length ? (
              <Notice>조건에 맞는 대학 요약이 없어요. 최소 표본 수를 낮춰 보세요.</Notice>
            ) : (
              <ol className="compare-university-list">
                {data.charts.map((row) => (
                  <li key={row.universityId}>
                    <UniversityLogo id={row.universityId} name={row.universityName} size="small" />
                    <Link href={localizePath(`/admissions/university/${row.universityId}/`, locale)}>
                      {translateServerUniversity(row.universityName, locale)}
                      <small>
                        {row.sampleCount}개 표본 · {row.referenceBasis}
                      </small>
                    </Link>
                    <strong>
                      {row.averageCut.toFixed(2)}
                      <small>{unitLabel}</small>
                    </strong>
                  </li>
                ))}
              </ol>
            )}
          </details>
        </>
      )}
    </div>
  );
}
