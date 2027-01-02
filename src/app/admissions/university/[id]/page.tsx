import { pageMetadata } from "@/lib/seo.mjs";
import { DisplayAd } from "@/components/DisplayAd";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { universityAdmissions, getUniversity, universityCriteria } from "@/lib/api";
import { localizePath, normalizeLocale } from "@/lib/i18n.mjs";
import {
  getRequestLocale,
  translateServerText,
  translateServerUniversity,
} from "@/lib/seo-server";
import { classifyCampus, getCampusOptions } from "@/lib/campus-filter.mjs";
import { paginateCampus } from "@/lib/campus-pagination.mjs";
import { AdmissionCriteriaCard } from "@/components/AdmissionCriteriaCard";
import { InternationalAdmissionsCard } from "@/components/InternationalAdmissionsCard";
import { UniversityHeroCard } from "@/components/UniversityHeroCard";
import { ResultHelp, UniversityContext } from "@/components/ResultHelp";
import { admissionYear, positivePage, toQuery } from "@/lib/query.mjs";
import { Notice } from "@/components/Notice";
import { Pagination } from "@/components/Pagination";
import { AdmissionsTable } from "@/components/AdmissionsTable";
import { UniversityAdmissionFilters } from "@/components/UniversityAdmissionFilters";
import { StructuredData } from "@/components/StructuredData";
import { SITE_ORIGIN } from "@/lib/site-policy.mjs";

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { id } = await params;
  const { year } = await searchParams;
  const edition = year === "all" ? "2025–2026" : admissionYear(year);
  if (!/^[1-9]\d*$/.test(id)) return { title: `${edition} 대학별 입시결과` };
  const [university, locale] = await Promise.all([getUniversity(Number(id)), getRequestLocale()]);
  if (!university) return { title: `${edition} 대학별 입시결과`, robots: { index: false, follow: true } };
  const uName = translateServerUniversity(university.name, locale);
  if (locale === "en") {
    return pageMetadata(
      `${edition} ${uName} Admission Cutoffs · Susi GPA & Jeongsi CSAT`,
      `Browse ${edition} ${uName} (${university.name}) department-level 50%/70% admission cutoffs, competition rates, and official admission guides.`,
      `/admissions/university/${id}/`,
      [`${uName} cutoffs`, `${edition} ${uName} admissions`, `${uName} CSAT`, university.name],
      "en",
    );
  }
  if (locale === "ja") {
    return pageMetadata(
      `${edition} ${uName} 入試結果・随時等級カット・定時百分位`,
      `${edition}年 ${uName}（${university.name}）の学科・選考別50%・70%カット、競争率、公式募集要項を確認できます。`,
      `/admissions/university/${id}/`,
      [`${uName} 入試結果`, `${edition} ${uName} カット`, `${uName} 競争率`, university.name],
      "ja",
    );
  }
  if (locale === "zh") {
    return pageMetadata(
      `${edition} ${uName} 录取分数线 · 随时等级线·定时百分位`,
      `查询${edition}年${uName}（${university.name}）各专业与批次官方50%·70%录取分数线、报录比及官方招生简章。`,
      `/admissions/university/${id}/`,
      [`${uName}录取分数线`, `${edition} ${uName}分数线`, `${uName}招生简章`, university.name],
      "zh",
    );
  }
  return pageMetadata(
    `${edition} ${university.name} 입결 · 수시 등급·정시 백분위`,
    `${edition} ${university.name} 학과·전형별 수시 내신 등급, 정시 백분위 50%·70% 컷, 경쟁률과 공식 모집요강을 확인하세요.`,
    `/admissions/university/${id}/`,
    [
      `${university.name} 입결`,
      `${edition} ${university.name} 입결`,
      `${university.name} 수시 등급`,
      `${university.name} 정시 백분위`,
      `${university.name} 경쟁률`,
      `${university.name} 모집요강`,
    ],
    "ko",
  );
}
type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    page?: string;
    year?: string;
    metrics?: string;
    q?: string;
    phase?: string;
    track?: string;
    campus?: string;
  }>;
};
export default async function UniversityAdmissionsPage({
  params,
  searchParams,
}: Props) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) notFound();
  const requestHeaders = await headers();
  const locale = (normalizeLocale(requestHeaders.get("x-site-locale")) ?? "ko") as "ko" | "en" | "ja" | "zh";
  const query = await searchParams,
    page = positivePage(query.page);
  const year = query.year === "all" ? undefined : admissionYear(query.year);
  const edition = year ?? "2025–2026";
  const metrics = query.metrics === "all" ? "all" : "public";
  const q = typeof query.q === "string" ? query.q.slice(0, 100) : "";
  const phase = ["SUSI", "JEONGSI"].includes(query.phase ?? "")
    ? query.phase!
    : "";
  const track = ["student", "holistic", "csat", "essay", "practical"].includes(
    query.track ?? "",
  )
    ? query.track!
    : "";
  const rawCampus = typeof query.campus === "string" ? query.campus.slice(0, 30) : "";
  const [university, criteria] = await Promise.all([
    getUniversity(Number(id)),
    universityCriteria(Number(id)),
  ]);
  const campusOptions = getCampusOptions(university?.name ?? "");
  const campus = campusOptions.some((c) => c.id === rawCampus) ? rawCampus : "";
  const filters = { q, phase, track, year, metrics, campus };

  let data = await universityAdmissions(
    Number(id),
    campus ? 0 : page,
    year,
    metrics,
    { q, phase, track },
  );
  if (campus && data && university?.name) {
    const universityName = university.name;
    data = await paginateCampus(
      data,
      (nextPage) => universityAdmissions(Number(id), nextPage, year, metrics, { q, phase, track }),
      (item) => classifyCampus(universityName, item.recruitmentUnitName) === campus,
      page,
    );
  }
  const unscored = data?.totalCount===0 && metrics==="public" && !campus
    ? await universityAdmissions(Number(id),0,year,"all",{q,phase,track}) : null;
  const title = university?.name ?? data?.items[0]?.universityName ?? "대학";
  const localizedTitle = translateServerUniversity(title, locale);
  const admHref = localizePath(`/admissions/university/${id}/`, locale);
  const univHref = localizePath(`/universities/${id}/`, locale);
  const homeHref = localizePath("/", locale);
  const hasHoldNotice = Boolean(criteria?.susiSelectiveHold) || Boolean(criteria?.jeongsiSelectiveHold);
  return (
    <div className="university-profile">
      <StructuredData
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: translateServerText("대학 입결 찾기", locale), item: `${SITE_ORIGIN}${homeHref}` },
            { "@type": "ListItem", position: 2, name: localizedTitle, item: `${SITE_ORIGIN}${univHref}` },
            { "@type": "ListItem", position: 3, name: `${localizedTitle} ${edition} ${translateServerText("입시결과", locale)}`, item: `${SITE_ORIGIN}${admHref}` },
          ],
        }}
      />
      <StructuredData
        data={{
          "@type": "Dataset",
          name:
            locale === "en"
              ? `${edition} ${localizedTitle} Susi & Jeongsi Admission Cutoffs`
              : locale === "ja"
                ? `${edition}年度 ${localizedTitle} 随時・定時入試結果`
                : locale === "zh"
                  ? `${edition}学年 ${localizedTitle} 随时·定时录取分数线`
                  : `${edition}학년도 ${title} 수시·정시 입시결과`,
          description:
            locale === "en"
              ? `Official ${edition} admission results dataset for ${localizedTitle}, including department-level Susi and Jeongsi 50% and 70% cutoffs, competition rates, recruitment quotas, and verified university admissions office source links.`
              : locale === "ja"
                ? `${localizedTitle}の${edition}年度公式入試結果データセットです。学科・選考別の随時・定時50%・70%カット、募集人員、競争率、および大入情報ポータル(ADIGA)・大学入試処の公式出典データをまとめて提供します。`
                : locale === "zh"
                  ? `${localizedTitle}${edition}学年官方公开录取结果数据集，完整收录各专业与招生批次的随时·定时50%及70%录取分数线、招生名额、竞争率，以及韩国大入信息门户(ADIGA)与大学招生处官方来源链接。`
                  : `${title} ${edition}학년도 수시·정시 공식 공개 입시결과 데이터세트입니다. 학과 및 전형별 50%·70% 컷, 모집인원, 경쟁률과 대입정보포털 어디가(ADIGA)·대학 입학처 원문 출처 정보를 제공합니다.`,
          url: `${SITE_ORIGIN}${admHref}`,
          license: `${SITE_ORIGIN}${localizePath("/terms/", locale)}`,
          creator: { "@type": "Organization", name: "K-unirank", url: SITE_ORIGIN },
          variableMeasured: [
            "학생부교과 50%·70% 컷(등급)",
            "수능 평균 백분위 50%·70% 컷",
            "경쟁률",
            "모집인원",
          ],
        }}
      />
      <UniversityHeroCard
        id={Number(id)}
        rawUniversityName={title}
        localizedName={localizedTitle}
        logoPath={university?.logoPath}
        region={university?.region}
        establishmentType={university?.establishmentType}
        universityType={university?.universityType}
        homepageUrl={university?.homepageUrl}
        admissionsUrl={criteria?.admissionsUrl}
        activeTab="admissions"
        totalAdmissionsCount={data?.totalCount}
        locale={locale}
        memberEnabled={process.env.MEMBER_FRONTEND_ENABLED === "true"}
        gaView="admission_view"
        gaYear={year ?? "all"}
        gaPhase={phase || "ALL"}
      />
      <UniversityContext id={Number(id)} locale={locale} year={year} />
      <InternationalAdmissionsCard
        locale={locale}
        universityName={title}
        fallbackAdmissionsUrl={criteria?.admissionsUrl ?? university?.homepageUrl}
      />
      {hasHoldNotice && criteria && (
        <div className="criteria-hold-banner" role="note">
          {criteria.susiSelectiveHold ? (
            <p className="criteria-hold-reason">
              <span className="criteria-hold-pill">수시 선택 반영 · 순위 보류</span>
              <span className="criteria-hold-text">
                {criteria.susiHoldReason || "학생부교과 일부 과목 선택 반영 방식으로 대학 전체 순위에서 보류되었습니다."}
              </span>
            </p>
          ) : null}
          {criteria.jeongsiSelectiveHold ? (
            <p className="criteria-hold-reason">
              <span className="criteria-hold-pill">정시 선택 반영 · 순위 보류</span>
              <span className="criteria-hold-text">
                {criteria.jeongsiHoldReason || "수능 일부 영역 선택 반영 방식으로 대학 전체 순위에서 보류되었습니다."}
              </span>
            </p>
          ) : null}
        </div>
      )}
      <UniversityAdmissionFilters
        locale={locale}
        id={id}
        {...filters}
        campusOptions={campusOptions}
      />
      {!data ? (
        <Notice>
          {translateServerText("입시결과를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.", locale)}
        </Notice>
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
            <span>{translateServerText("모집인원·경쟁률은 해당 전형의 공개값입니다.", locale)}</span>
          </div>
          {data.items.length ? (
            <AdmissionsTable items={data.items} showAll={metrics==="all"} detailed locale={locale} />
          ) : (
            <ResultHelp locale={locale}
              source={criteria?.resultsPageUrl || criteria?.admissionsUrl}
              count={unscored?.totalCount}
              href={metrics==="public" && (campus || unscored?.totalCount)
                ? admHref+"?"+toQuery({...filters,year:year??"all",metrics:"all"})+"#results" : undefined}
            />
          )}
          <Pagination
            href={admHref}
            page={page}
            totalCount={data.totalCount}
            pageSize={data.size}
            params={{...filters,year:year??"all"}}
            locale={locale}
          />
        </>
      )}
      <DisplayAd />
      <AdmissionCriteriaCard data={criteria} locale={locale} showHold={false} />
      {data && data.items.length >= 6 && <DisplayAd variant="multiplex" />}
    </div>
  );
}
