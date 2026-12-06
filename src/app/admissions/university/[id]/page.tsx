import { pageMetadata } from "@/lib/seo.mjs";
import { DisplayAd } from "@/components/DisplayAd";
import type { Metadata } from "next";
import Link from "next/link";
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
import { AdmissionCriteriaCard } from "@/components/AdmissionCriteriaCard";
import { InternationalAdmissionsCard } from "@/components/InternationalAdmissionsCard";
import { UniversityProfileTabs } from "@/components/UniversityProfileTabs";
import { regularDegreeBadge } from "@/lib/currency";
import { positivePage } from "@/lib/query.mjs";
import { Notice } from "@/components/Notice";
import { Pagination } from "@/components/Pagination";
import { AdmissionsTable } from "@/components/AdmissionsTable";
import { UniversityLogo } from "@/components/UniversityLogo";
import { UniversityAdmissionFilters } from "@/components/UniversityAdmissionFilters";
import { StructuredData } from "@/components/StructuredData";
import { SITE_ORIGIN } from "@/lib/site-policy.mjs";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) return { title: "2026 대학별 입시결과" };
  const [university, locale] = await Promise.all([getUniversity(Number(id)), getRequestLocale()]);
  if (!university) return { title: "2026 대학별 입시결과", robots: { index: false, follow: true } };
  const uName = translateServerUniversity(university.name, locale);
  if (locale === "en") {
    return pageMetadata(
      `2026 ${uName} Admission Cutoffs · Susi GPA & Jeongsi CSAT`,
      `Browse 2026 ${uName} (${university.name}) department-level 50%/70% admission cutoffs, competition rates, and official admission guides.`,
      `/admissions/university/${id}/`,
      [`${uName} cutoffs`, `2026 ${uName} admissions`, `${uName} CSAT`, university.name],
      "en",
    );
  }
  if (locale === "ja") {
    return pageMetadata(
      `2026 ${uName} 入試結果・随時等級カット・定時百分位`,
      `2026年 ${uName}（${university.name}）の学科・選考別50%・70%カット、競争率、公式募集要項を確認できます。`,
      `/admissions/university/${id}/`,
      [`${uName} 入試結果`, `2026 ${uName} カット`, `${uName} 競争率`, university.name],
      "ja",
    );
  }
  if (locale === "zh") {
    return pageMetadata(
      `2026 ${uName} 录取分数线 · 随时等级线·定时百分位`,
      `查询2026年${uName}（${university.name}）各专业与批次官方50%·70%录取分数线、报录比及官方招生简章。`,
      `/admissions/university/${id}/`,
      [`${uName}录取分数线`, `2026 ${uName}分数线`, `${uName}招生简章`, university.name],
      "zh",
    );
  }
  return pageMetadata(
    `2026 ${university.name} 입결 · 수시 등급·정시 백분위`,
    `2026 ${university.name} 학과·전형별 수시 내신 등급, 정시 백분위 50%·70% 컷, 경쟁률과 공식 모집요강을 확인하세요.`,
    `/admissions/university/${id}/`,
    [
      `${university.name} 입결`,
      `2026 ${university.name} 입결`,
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
  const year =
    query.year === "all"
      ? undefined
      : query.year && /^\d{4}$/.test(query.year)
        ? Number(query.year)
        : 2026;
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
    // Load up to 400 rows (pages 0..19) when campus filter is active, then filter & paginate cleanly.
    const extraPages = Math.min(10, Math.max(0, Math.ceil(data.totalCount / 20) - 1));
    let combined = [...data.items];
    if (extraPages > 0) {
      const rest = await Promise.all(
        Array.from({ length: extraPages }, (_, idx) =>
          universityAdmissions(Number(id), idx + 1, year, metrics, { q, phase, track }),
        ),
      );
      for (const r of rest) {
        if (r?.items) combined = combined.concat(r.items);
      }
    }
    const filtered = combined.filter(
      (item) => classifyCampus(university.name, item.recruitmentUnitName) === campus,
    );
    const size = 20;
    const start = page * size;
    data = {
      ...data,
      items: filtered.slice(start, start + size),
      page,
      size,
      totalCount: filtered.length,
      totalPages: Math.max(1, Math.ceil(filtered.length / size)),
      hasNext: start + size < filtered.length,
    };
  }
  const yearSet = new Set<number>([2026]);
  for (const item of data?.items ?? []) {
    if (typeof item.admissionYear === "number" && item.admissionYear >= 2000) {
      yearSet.add(item.admissionYear);
    }
  }
  if (year) yearSet.add(year);
  const availableYears = [...yearSet].sort((a, b) => b - a);
  const title = university?.name ?? data?.items[0]?.universityName ?? "대학";
  const localizedTitle = translateServerUniversity(title, locale);
  const admHref = localizePath(`/admissions/university/${id}/`, locale);
  const univHref = localizePath(`/universities/${id}/`, locale);
  const homeHref = localizePath("/", locale);
  return (
    <>
      <StructuredData
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: translateServerText("대학 입결 찾기", locale), item: `${SITE_ORIGIN}${homeHref}` },
            { "@type": "ListItem", position: 2, name: localizedTitle, item: `${SITE_ORIGIN}${univHref}` },
            { "@type": "ListItem", position: 3, name: `${localizedTitle} 2026 ${translateServerText("입시결과", locale)}`, item: `${SITE_ORIGIN}${admHref}` },
          ],
        }}
      />
      <StructuredData
        data={{
          "@type": "Dataset",
          name:
            locale === "en"
              ? `2026 ${localizedTitle} Susi & Jeongsi Admission Cutoffs`
              : locale === "ja"
                ? `2026年度 ${localizedTitle} 随時・定時入試結果`
                : locale === "zh"
                  ? `2026学年 ${localizedTitle} 随时·定时录取分数线`
                  : `2026학년도 ${title} 수시·정시 입시결과`,
          description:
            locale === "en"
              ? `Official 2026 admission results dataset for ${localizedTitle}, including department-level Susi and Jeongsi 50% and 70% cutoffs, competition rates, recruitment quotas, and verified university admissions office source links.`
              : locale === "ja"
                ? `${localizedTitle}の2026年度公式入試結果データセットです。学科・選考別の随時・定時50%・70%カット、募集人員、競争率、および大入情報ポータル(ADIGA)・大学入試処の公式出典データをまとめて提供します。`
                : locale === "zh"
                  ? `${localizedTitle}2026学年官方公开录取结果数据集，完整收录各专业与招生批次的随时·定时50%及70%录取分数线、招生名额、竞争率，以及韩国大入信息门户(ADIGA)与大学招生处官方来源链接。`
                  : `${title} 2026학년도 수시·정시 공식 공개 입시결과 데이터세트입니다. 학과 및 전형별 50%·70% 컷, 모집인원, 경쟁률과 대입정보포털 어디가(ADIGA)·대학 입학처 원문 출처 정보를 제공합니다.`,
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
      <p className="breadcrumb">
        <Link href={homeHref}>{translateServerText("입결 찾기", locale)}</Link>
        <span>/</span>
        <Link href={univHref}>{localizedTitle}</Link>
        <span>/</span>{translateServerText("입시결과", locale)}
      </p>
      <section
        className="university-detail-hero admissions-detail-heading"
        data-ga-view="admission_view"
        data-ga-param-university={title}
        data-ga-param-year={year ?? "all"}
        data-ga-param-phase={phase || "ALL"}
        data-ga-param-result-count={data?.totalCount ?? 0}
      >
        <UniversityLogo
          id={Number(id)}
          name={localizedTitle}
          logoPath={university?.logoPath}
          size="large"
        />
        <div>
          <p className="eyebrow">ADMISSION RESULTS</p>
          <h1>
            {localizedTitle}
            <span className="heading-subtitle">{translateServerText("입시결과", locale)}</span>
          </h1>
          <p>{translateServerText("모집단위별 모집인원·경쟁률·입결을 원문 출처와 함께 확인하세요.", locale)}</p>
          {regularDegreeBadge(university?.universityType, locale) && (
            <p className="intl-degree-badge">{regularDegreeBadge(university?.universityType, locale)}</p>
          )}
        </div>
        <Link className="button" href={univHref}>
          {translateServerText("대학 정보 보기 →", locale)}
        </Link>
      </section>
      <UniversityProfileTabs id={id} active="admissions" locale={locale} />
      <InternationalAdmissionsCard
        locale={locale}
        universityName={title}
        fallbackAdmissionsUrl={criteria?.admissionsUrl ?? university?.homepageUrl}
      />
      <AdmissionCriteriaCard data={criteria} />
      <DisplayAd />
      <UniversityAdmissionFilters
        id={id}
        {...filters}
        availableYears={availableYears}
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
            <AdmissionsTable items={data.items} detailed locale={locale} />
          ) : (
            <Notice>
              {translateServerText("조건에 맞는 결과가 없어요. 검색어·전형·학년도 조건을 변경하거나 입결 지표 필터를 해제해 보세요.", locale)}
            </Notice>
          )}
          <Pagination
            href={admHref}
            page={page}
            hasNext={data.hasNext}
            params={filters}
            locale={locale}
          />
          {data.items.length >= 6 && <DisplayAd variant="multiplex" />}
        </>
      )}
    </>
  );
}
