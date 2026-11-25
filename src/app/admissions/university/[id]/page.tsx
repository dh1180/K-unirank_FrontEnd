import { pageMetadata } from "@/lib/seo.mjs";
import { DisplayAd } from "@/components/DisplayAd";
import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { universityAdmissions, getUniversity, universityCriteria } from "@/lib/api";
import { normalizeLocale } from "@/lib/i18n.mjs";
import { classifyCampus, getCampusOptions } from "@/lib/campus-filter.mjs";
import { AdmissionCriteriaCard } from "@/components/AdmissionCriteriaCard";
import { InternationalAdmissionsCard } from "@/components/InternationalAdmissionsCard";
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
  const university = await getUniversity(Number(id));
  if (!university) return { title: "2026 대학별 입시결과", robots: { index: false, follow: true } };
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
    cnPreview?: string;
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
  const isMainlandChina =
    (requestHeaders.get("cf-ipcountry") || "").toUpperCase() === "CN" ||
    query.cnPreview === "1";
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
  return (
    <>
      <StructuredData
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "대학 입결 찾기", item: `${SITE_ORIGIN}/` },
            { "@type": "ListItem", position: 2, name: title, item: `${SITE_ORIGIN}/universities/${id}/` },
            { "@type": "ListItem", position: 3, name: `${title} 2026 입시결과`, item: `${SITE_ORIGIN}/admissions/university/${id}/` },
          ],
        }}
      />
      <StructuredData
        data={{
          "@type": "Dataset",
          name: `2026학년도 ${title} 수시·정시 입시결과`,
          description: `${title} 학과·전형별 공개 50%·70% 컷, 경쟁률, 모집인원 및 공식 입학처 출처 데이터`,
          url: `${SITE_ORIGIN}/admissions/university/${id}/`,
          license: `${SITE_ORIGIN}/terms/`,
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
        <Link href="/">입결 찾기</Link>
        <span>/</span>
        <Link href={`/universities/${id}/`}>{title}</Link>
        <span>/</span>입시결과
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
          name={title}
          logoPath={university?.logoPath}
          size="large"
        />
        <div>
          <p className="eyebrow">ADMISSION RESULTS</p>
          <h1>
            {title}
            <span className="heading-subtitle">입시결과</span>
          </h1>
          <p>모집단위별 모집인원·경쟁률·입결을 원문 출처와 함께 확인하세요.</p>
        </div>
        <Link className="button" href={`/universities/${id}/`}>
          대학 정보 보기 →
        </Link>
      </section>
      <InternationalAdmissionsCard
        locale={locale}
        universityName={title}
        fallbackAdmissionsUrl={criteria?.admissionsUrl ?? university?.homepageUrl}
        isMainlandChina={isMainlandChina}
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
          입시결과를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
        </Notice>
      ) : (
        <>
          <div className="result-toolbar" id="results">
            <p>
              <b>{data.totalCount.toLocaleString("ko-KR")}</b>건{" "}
              <span>
                {metrics === "all" ? "전체 입시결과" : "입결 지표 공개 결과"}
              </span>
            </p>
            <span>모집인원·경쟁률은 해당 전형의 공개값입니다.</span>
          </div>
          {data.items.length ? (
            <AdmissionsTable items={data.items} detailed />
          ) : (
            <Notice>
              조건에 맞는 결과가 없어요. 검색어·전형·학년도 조건을 변경하거나
              입결 지표 필터를 해제해 보세요.
            </Notice>
          )}
          <Pagination
            href={`/admissions/university/${id}/`}
            page={page}
            hasNext={data.hasNext}
            params={filters}
          />
          {data.items.length >= 6 && <DisplayAd variant="multiplex" />}
        </>
      )}
    </>
  );
}
