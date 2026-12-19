import { localizedPageMetadata, getRequestLocale, translateServerText } from "@/lib/seo-server";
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

export async function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata(
    {
      ko: {
        title: "2026 내신 등급으로 대학·학과 찾기 · 수시 입결 비교",
        description: "9등급제 내신 평균을 2026 수시 교과·종합 공개 50%·70% 컷과 비교해 지원 가능 학과를 찾으세요.",
        keywords: ["내신 등급으로 대학 찾기", "내신 2등급 대학", "내신 3등급 대학", "내신 4등급 대학", "2026 수시 입결 비교", "학생부교과 등급컷"],
      },
      en: {
        title: "2026 Match Korean Universities & Majors by GPA Grade",
        description: "Enter your 9-scale Korean high school GPA to compare against 2026 official Susi 50% and 70% admission cutoffs across universities.",
        keywords: ["Korean GPA university match", "Susi admission cutoff calculator", "Korean university grade comparison"],
      },
      ja: {
        title: "2026 内申等級で韓国の大学・学科を検索・随時入試比較",
        description: "9等級制の内申平均を2026年随時（教科・総合）公式50%・70%カットと比較し、出願可能な韓国の大学・学科を検索できます。",
        keywords: ["韓国大学 内申等級 検索", "随時 50% 70% カット比較", "韓国大学 学科検索"],
      },
      zh: {
        title: "2026 按内申等级匹配韩国大学与专业 · 随时录取线对比",
        description: "输入9等级制内申平均分，与2026年韩国随时（教科/综合）官方50%·70%录取线直观对比，快速筛选可申请院校与专业。",
        keywords: ["韩国大学内申匹配", "随时录取分数线对比", "韩国专业录取线查询"],
      },
    },
    "/admissions/compare/",
  );
}
type Search = {
  grade?: string;
  year?: string;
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
  "서울",
  "경기",
  "인천",
  "부산",
  "대구",
  "광주",
  "대전",
  "울산",
  "세종",
  "강원",
  "충북",
  "충남",
  "전북",
  "전남",
  "경북",
  "경남",
  "제주",
];
export default async function GradeComparisonPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const [raw, locale] = await Promise.all([searchParams, getRequestLocale()]);
  const compareBase = localizePath("/admissions/compare/", locale);
  const grade = typeof raw.grade === "string" ? raw.grade.trim() : "";
  const requestedYear = Number(raw.year);
  const year = Number.isInteger(requestedYear) && requestedYear >= 2000 && requestedYear <= 2100
    ? requestedYear : undefined;
  const track = raw.track === "holistic" ? "holistic" : "student";
  const special = raw.special === "all" ? "all" : "exclude",
    scope = raw.scope === "all" ? "all" : "near";
  const specialLabels = {
    exclude: translateServerText("특별전형 제외", locale),
    all: translateServerText("특별전형 포함", locale),
  };
  const chartMin = ["1", "2", "3", "5"].includes(raw.chart_min ?? "")
    ? raw.chart_min!
    : "2";
  const q = typeof raw.q === "string" ? raw.q.slice(0, 120) : "",
    region = typeof raw.region === "string" ? raw.region.slice(0, 60) : "";
  const university = typeof raw.university === "string" ? raw.university.slice(0, 160) : "";
  const page = positivePage(raw.page),
    attempted = grade.length > 0,
    valid = gradeIsValid(grade);
  const data =
    attempted && valid
      ? await compareGrades({
          grade,
          year,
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
          <h1>내 점수로 학과 찾기</h1>
          <p>공개된 입결과 내 등급을 나란히 비교해 보세요.</p>
        </div>
        {data && (
          <div className="my-grade-summary">
            <span>내 평균등급</span>
            <strong>
              {data.grade.toFixed(2)}
              <small>등급</small>
            </strong>
            <span>
              {data.track === "student" ? "학생부교과" : "학생부종합"} ·{" "}
              {data.selectedYear}학년도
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
        {year && <input type="hidden" name="year" value={year} />}
        <div className="compare-main-fields">
          <label htmlFor="grade">
            <span>내신 평균등급 <small>{locale === "en" ? "9-point scale" : locale === "ja" ? "9等級制" : locale === "zh" ? "9等级制" : "9등급제"}</small></span>
            <input
              key={grade}
              id="grade"
              inputMode="decimal"
              name="grade"
              type="number"
              min="1"
              max="9"
              step="0.01"
              defaultValue={grade}
              placeholder="예: 3.00"
              required
            />
          </label>
          <label htmlFor="track">
            전형 유형
            <select id="track" name="track" defaultValue={track}>
              <option value="student">학생부교과</option>
              <option value="holistic">학생부종합</option>
            </select>
          </label>
          <button className="button primary" type="submit">
            <Icon name="search" size={17} />
            학과 찾아보기
          </button>
        </div>
        <div className="compare-grade-presets" aria-label="빠른 등급 탐색">
          <span>빠른 선택</span>
          {["1.5", "2.0", "2.5", "3.0", "3.5", "4.0", "5.0"].map((g) => (
            <Link
              key={g}
              className={Number(grade) === Number(g) ? "active" : ""}
              aria-current={Number(grade) === Number(g) ? "true" : undefined}
              href={`${compareBase}?${toQuery({grade:g,year,track,special,scope,chart_min:chartMin,q,region,university})}#comparison-results`}
            >
              {`${g}등급`}
            </Link>
          ))}
        </div>
        <details className="compare-extra">
          <summary>
            검색 조건 더 설정하기{" "}
            <span>
              {scope === "all" ? "전체 등급" : "내 등급 ±0.5"}
              {" · "}{specialLabels[special]}
              {q ? ` · ${q}` : ""}
              {region ? ` · ${region}` : ""}
              {university ? ` · ${university}` : ""}
            </span>
          </summary>
          <div className="compare-extra-fields">
            <label htmlFor="scope">
              비교 범위
              <select id="scope" name="scope" defaultValue={scope}>
                <option value="near">내 등급 ±0.5</option>
                <option value="all">전체</option>
              </select>
            </label>
            <label htmlFor="special">
              전형 범위
              <select id="special" name="special" defaultValue={special} aria-describedby="special-help">
                <option value="exclude">{specialLabels.exclude}</option>
                <option value="all">{specialLabels.all}</option>
              </select>
            </label>
            <label htmlFor="q">
              학과 검색
              <input
                id="q"
                name="q"
                defaultValue={q}
                placeholder="컴퓨터, 간호 등"
              />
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
            <label htmlFor="university">대학 이름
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
          <div className="compare-filter-actions">
            <span id="special-help">
              {translateServerText("특별전형에는 특성화고·농어촌·지역인재·학교장추천 등이 포함돼요.", locale)}
            </span>
            <button className="button primary" type="submit">
              {translateServerText("필터 적용", locale)}
            </button>
          </div>
        </details>
      </form>
      <DisplayAd />
      {!attempted && (
        <Notice>
          평균등급을 입력하면 비슷한 입결의 학과를 확인할 수 있어요.
        </Notice>
      )}
      {attempted && !valid && (
        <Notice>내신 등급은 1.0~9.0 사이로 입력해 주세요.</Notice>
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
                  내 등급과 가까운 학과{" "}
                  <span>
                    {data.totalCount.toLocaleString(locale === "ko" ? "ko-KR" : "en-US")}
                    {locale === "en" ? " items" : "건"}
                  </span>
                </h2>
                <p>
                  {data.selectedYear}학년도 ·{" "}
                  {track === "student" ? "학생부교과" : "학생부종합"} ·{" "}
                  {scope === "all" ? "전체 등급" : "내 등급 ±0.5"}
                  {" · "}{specialLabels[special]}
                  {region ? ` · ${region}` : ""}
                  {university ? ` · ${university}` : ""}
                </p>
              </div>
              <span className="comparison-reference">
                70% 컷 우선 · 없으면 50% 컷
              </span>
            </div>
            <p className="comparison-disclaimer">
              합격 가능성 예측이 아닌 과거 공개 입결과의 단순 비교입니다.
            </p>
            {data.items.length > 0 && (() => {
              const ahead = data.items.filter((i) => i.positionTone === "ahead").length;
              const near = data.items.filter((i) => i.positionTone === "near").length;
              const behind = data.items.length - ahead - near;
              const total = data.items.length;
              return (
                <div className="compare-fit-summary" aria-label="현재 페이지 분포 요약">
                  <div className="compare-fit-counts">
                    <strong>{locale === "en" ? "This page" : locale === "ja" ? "このページ" : locale === "zh" ? "本页" : "현재 페이지"} · {total}{locale === "ko" ? "건" : ""}</strong>
                    <span className="fit-chip tone-ahead">컷보다 앞섬 <b>{ahead}</b>건</span>
                    <span className="fit-chip tone-near">컷과 비슷 <b>{near}</b>건</span>
                    <span className="fit-chip tone-behind">컷보다 뒤 <b>{behind}</b>건</span>
                  </div>
                  <div className="compare-fit-bar" aria-hidden="true">
                    {ahead > 0 && <span className="seg-ahead" style={{ width: `${(ahead / total) * 100}%` }} />}
                    {near > 0 && <span className="seg-near" style={{ width: `${(near / total) * 100}%` }} />}
                    {behind > 0 && <span className="seg-behind" style={{ width: `${(behind / total) * 100}%` }} />}
                  </div>
                </div>
              );
            })()}
            {!data.items.length ? (
              <Notice>
                조건에 맞는 학과가 없어요. 비교 범위를 넓혀 보세요.
              </Notice>
            ) : (
              <ol className="compare-result-list">
                {data.items.map((row) => (
                  <li className="compare-result-row" key={row.resultId}>
                    <UniversityLogo
                      id={row.universityId}
                      name={row.universityName}
                      size="small"
                    />
                    <div className="compare-result-copy">
                      <Link
                        className="compare-university-name"
                        href={localizePath(`/universities/${row.universityId}/`, locale)}
                      >
                        {row.universityName}
                      </Link>
                      <Link
                        className="compare-major-name"
                        href={localizePath(`/admissions/unit/${row.recruitmentUnitId}/`, locale)}
                      >
                        {row.recruitmentUnitName}
                      </Link>
                      <p>{row.selectionName}</p>
                    </div>
                    <div className="compare-result-score">
                      <div className="compare-score-values">
                        <div>
                          <span>내 등급</span>
                          <strong className="my-grade">
                            {data.grade.toFixed(2)}
                            <small>등급</small>
                          </strong>
                        </div>
                        <div>
                          <span>{row.referenceBasis}</span>
                          <strong>
                            {row.referenceCut.toFixed(2)}
                            <small>등급</small>
                          </strong>
                        </div>
                      </div>
                      <span className={`compare-position ${row.positionTone}`}>
                        {row.positionLabel}
                      </span>
                    </div>
                    <GradePositionBar
                      myGrade={data.grade}
                      cut50={row.cut50}
                      cut70={row.cut70}
                      fallbackCut={row.referenceCut}
                      tone={row.positionTone}
                      locale={locale}
                    />
                    <details className="compare-row-details">
                      <summary>전형 상세·출처</summary>
                      <div>
                        <p>
                          {row.selectionCategory} · {row.selectionName}
                        </p>
                        <dl>
                          <div>
                            <dt>50% 컷</dt>
                            <dd>
                              {row.cut50?.toFixed(2) ?? "미공개"}
                              {row.cut50 !== null ? "등급" : ""}
                            </dd>
                          </div>
                          <div>
                            <dt>70% 컷</dt>
                            <dd>
                              {row.cut70?.toFixed(2) ?? "미공개"}
                              {row.cut70 !== null ? "등급" : ""}
                            </dd>
                          </div>
                          <div>
                            <dt>출처</dt>
                            <dd>{row.sourceName}</dd>
                          </div>
                        </dl>
                        <Link
                          className="compare-source-link"
                          href={localizePath(`/admissions/unit/${row.recruitmentUnitId}/`, locale)}
                        >
                          학과별 입결·원문 출처 보기 →
                        </Link>
                      </div>
                    </details>
                  </li>
                ))}
              </ol>
            )}
            <Pagination
              anchor="comparison-results"
              href={compareBase}
              page={page}
              hasNext={data.hasNext}
              locale={locale}
              params={{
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
              <span>평균등급 보기</span>
            </summary>
            <p>
              최소 {data.chartMin}개 모집단위의 공개 등급컷 평균입니다. 학과마다
              입결이 다를 수 있어요.
            </p>
            {!data.charts.length ? (
              <Notice>
                조건에 맞는 대학 요약이 없어요. 최소 표본 수를 낮춰 보세요.
              </Notice>
            ) : (
              <ol className="compare-university-list">
                {data.charts.map((row) => (
                  <li key={row.universityId}>
                    <UniversityLogo
                      id={row.universityId}
                      name={row.universityName}
                      size="small"
                    />
                    <Link href={localizePath(`/admissions/university/${row.universityId}/`, locale)}>
                      {row.universityName}
                      <small>
                        {row.sampleCount}개 표본 · {row.referenceBasis}
                      </small>
                    </Link>
                    <strong>
                      {row.averageCut.toFixed(2)}
                      <small>등급</small>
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
