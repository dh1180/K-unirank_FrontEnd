import { pageMetadata } from "@/lib/seo.mjs";
import { DisplayAd } from "@/components/DisplayAd";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { unitAdmissions, getUniversity, universityCriteria } from "@/lib/api";
import { positivePage } from "@/lib/query.mjs";
import { localizePath } from "@/lib/i18n.mjs";
import {
  getRequestLocale,
  translateServerText,
  translateServerUniversity,
} from "@/lib/seo-server";
import { ResultHelp } from "@/components/ResultHelp";
import { Notice } from "@/components/Notice";
import { Pagination } from "@/components/Pagination";
import { AdmissionsTable } from "@/components/AdmissionsTable";
import { UniversityHeroCard } from "@/components/UniversityHeroCard";
import { MetricToggle } from "@/components/MetricToggle";
import { StructuredData } from "@/components/StructuredData";
import { SITE_ORIGIN } from "@/lib/site-policy.mjs";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) return { title: "학과별 입시결과" };
  const [unitRes, locale] = await Promise.all([
    unitAdmissions(Number(id), 0, undefined, "all"),
    getRequestLocale(),
  ]);
  const row = unitRes?.items[0];
  if (!row) return { title: "학과별 입시결과", robots: { index: false, follow: true } };
  const uName = translateServerUniversity(row.universityName, locale);
  const mName = translateServerText(row.recruitmentUnitName, locale);
  if (locale === "en") {
    return pageMetadata(
      `2026 ${uName} ${mName} Admission Cutoffs & Competition Rate`,
      `Check 2026 ${uName} ${mName} official 50%/70% admission cutoffs, competition rates, and original sources for Susi & Jeongsi.`,
      `/admissions/unit/${id}/`,
      [`${uName} ${mName}`, `${uName} admission`, `${mName} cutoff`, row.universityName, row.recruitmentUnitName],
      "en",
    );
  }
  if (locale === "ja") {
    return pageMetadata(
      `2026 ${uName} ${mName} 入試結果・50%/70%カット・競争率`,
      `2026年 ${uName} ${mName}の随時・定時公式50%・70%カット、募集人員、競争率と公式出典を確認できます。`,
      `/admissions/unit/${id}/`,
      [`${uName} ${mName}`, `${uName} 入試結果`, `${mName} カット`, row.universityName, row.recruitmentUnitName],
      "ja",
    );
  }
  if (locale === "zh") {
    return pageMetadata(
      `2026 ${uName} ${mName} 录取分数线·50%/70% Cut·报录比`,
      `查询2026年${uName}${mName}随时与定时官方50%·70%录取分数线、招生人数、竞争率及官方来源。`,
      `/admissions/unit/${id}/`,
      [`${uName}${mName}`, `${uName}录取分数线`, `${mName}分数线`, row.universityName, row.recruitmentUnitName],
      "zh",
    );
  }
  return pageMetadata(
    `2026 ${row.universityName} ${row.recruitmentUnitName} 입결 · 등급컷·백분위`,
    `2026 ${row.universityName} ${row.recruitmentUnitName} 수시·정시 전형별 50%·70% 컷, 경쟁률과 공식 출처를 확인하세요.`,
    `/admissions/unit/${id}/`,
    [
      `${row.universityName} ${row.recruitmentUnitName} 입결`,
      `2026 ${row.universityName} ${row.recruitmentUnitName}`,
      `${row.recruitmentUnitName} 등급컷`,
      `${row.recruitmentUnitName} 정시 백분위`,
    ],
    "ko",
  );
}
export default async function AdmissionUnitPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string; year?: string; metrics?: string }>;
}) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) notFound();
  const [query, locale] = await Promise.all([searchParams, getRequestLocale()]);
  const page = positivePage(query.page);
  const year =
    query.year && /^\d{4}$/.test(query.year) ? Number(query.year) : undefined;
  const metrics = query.metrics === "all" ? "all" : "public";
  const data = await unitAdmissions(Number(id), page, year, metrics);
  const row =
    data?.items[0] ??
    (await unitAdmissions(Number(id), 0, undefined, "all"))?.items[0];
  const [university, criteria] = row
    ? await Promise.all([
        getUniversity(row.universityId),
        universityCriteria(row.universityId),
      ])
    : [null, null];
  const uName = row ? translateServerUniversity(row.universityName, locale) : "";
  const mName = row ? translateServerText(row.recruitmentUnitName, locale) : translateServerText("모집단위 입시결과", locale);
  const unitHref = localizePath(`/admissions/unit/${id}/`, locale);
  return (
    <div className="university-profile">
      {row && (
        <>
          <StructuredData
            data={{
              "@type": "BreadcrumbList",
              itemListElement: [
                { name: translateServerText("대학 입결 찾기", locale), item: `${SITE_ORIGIN}${localizePath("/", locale)}` },
                {
                  name: uName,
                  item: `${SITE_ORIGIN}${localizePath(`/universities/${row.universityId}/`, locale)}`,
                },
                {
                  name: mName,
                  item: `${SITE_ORIGIN}${unitHref}`,
                },
              ].map((item, index) => ({
                "@type": "ListItem",
                position: index + 1,
                ...item,
              })),
            }}
          />
          <StructuredData
            data={{
              "@type": "Dataset",
              name:
                locale === "en"
                  ? `2026 ${uName} ${mName} Admission Cutoffs & Competition Rates`
                  : locale === "ja"
                    ? `2026年度 ${uName} ${mName} 随時・定時入試結果データ`
                    : locale === "zh"
                      ? `2026学年 ${uName} ${mName} 随时·定时官方录取分数线数据`
                      : `2026학년도 ${row.universityName} ${row.recruitmentUnitName} 수시·정시 입시결과`,
              description:
                locale === "en"
                  ? `Official 2026 admission cutoff dataset for ${mName} at ${uName}, covering Susi GPA and Jeongsi CSAT 50% and 70% cutoffs, recruitment quotas, competition rates, and official admissions office sources.`
                  : locale === "ja"
                    ? `${uName} ${mName}の2026年度公式入試結果データセットです。随時・定時の50%・70%カット、募集人員、競争率、および大入情報ポータル(ADIGA)・大学入試処の公式出典を提供します。`
                    : locale === "zh"
                      ? `${uName}${mName}2026学年官方公开录取分数线数据集，包含随时与定时50%及70%录取线、招生人数、报录比以及韩国官方招生来源链接。`
                      : `${row.universityName} ${row.recruitmentUnitName} 모집단위의 2026학년도 수시·정시 공식 공개 입시결과 데이터세트입니다. 전형별 50%·70% 등급컷 및 백분위, 모집인원, 경쟁률과 원문 출처를 제공합니다.`,
              url: `${SITE_ORIGIN}${unitHref}`,
              license: `${SITE_ORIGIN}${localizePath("/terms/", locale)}`,
              creator: { "@type": "Organization", name: "K-unirank", url: SITE_ORIGIN },
              isPartOf: `${SITE_ORIGIN}${localizePath(`/admissions/university/${row.universityId}/`, locale)}`,
            }}
          />
        </>
      )}
      {row ? (
        <UniversityHeroCard
          id={row.universityId}
          rawUniversityName={row.universityName}
          localizedName={uName}
          logoPath={university?.logoPath}
          region={university?.region}
          establishmentType={university?.establishmentType}
          universityType={university?.universityType}
          homepageUrl={university?.homepageUrl}
          admissionsUrl={criteria?.admissionsUrl}
          activeTab="unit"
          unitId={Number(id)}
          unitTitle={mName}
          locale={locale}
          memberEnabled={process.env.MEMBER_FRONTEND_ENABLED === "true"}
          gaView="admission_view"
          gaYear={year ?? "all"}
        />
      ) : null}
      <div className="panel unit-filter-panel">
        <div className="admission-controls">
          <MetricToggle
            href={unitHref}
            params={{ year }}
            publicOnly={metrics !== "all"}
            locale={locale}
          />
          <form method="get" className="admission-year-filter">
            <input type="hidden" name="metrics" value={metrics} />
            <label>
              {translateServerText("입결 학년도", locale)}
              <input
                name="year"
                type="number"
                min="2000"
                max="2100"
                placeholder={translateServerText("전체", locale)}
                aria-label="입결 학년도"
                defaultValue={year ?? ""}
              />
            </label>
            <button className="button" type="submit">
              {translateServerText("적용", locale)}
            </button>
          </form>
        </div>
      </div>
      {!data ? (
        <Notice>입시결과를 불러오지 못했어요.</Notice>
      ) : (
        <>
          <div className="result-toolbar" id="results">
            <p>
              <b>{data.totalCount.toLocaleString(locale === "ko" ? "ko-KR" : "en-US")}</b>{locale === "ko" ? "건 " : " "}
              <span>
                {metrics === "all"
                  ? translateServerText("전체 입시결과", locale)
                  : translateServerText("입결 지표 공개 결과", locale)}
              </span>
            </p>
          </div>
          {data.items.length ? (
            <AdmissionsTable items={data.items} showAll={metrics==="all"} detailed locale={locale} />
          ) : (
            <ResultHelp locale={locale} href={metrics==="public" ? unitHref+"?metrics=all"+(year?"&year="+year:"")+"#results" : undefined} />
          )}
          <Pagination
            href={unitHref}
            page={page}
            hasNext={data.hasNext}
            params={{ year, metrics }}
            locale={locale}
          />
          {data.items.length >= 6 && <DisplayAd variant="multiplex" />}
        </>
      )}
      <DisplayAd />
    </div>
  );
}
