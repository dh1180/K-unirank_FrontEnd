import { pageMetadata } from "@/lib/seo.mjs";
import { DisplayAd } from "@/components/DisplayAd";
import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getUniversity, universityOverview, universityCriteria } from "@/lib/api";
import { normalizeLocale } from "@/lib/i18n.mjs";
import { UniversityOverview } from "@/components/UniversityOverview";
import { AdmissionCriteriaCard } from "@/components/AdmissionCriteriaCard";
import { InternationalAdmissionsCard } from "@/components/InternationalAdmissionsCard";
import { Notice } from "@/components/Notice";
import { UniversityLogo } from "@/components/UniversityLogo";
import { Icon } from "@/components/Icon";
import { StructuredData } from "@/components/StructuredData";
import { SITE_ORIGIN } from "@/lib/site-policy.mjs";
import {FavoriteButton} from "@/components/FavoriteButton";
import { UniversityLocations } from "@/components/UniversityLocations";

type Props = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ cnPreview?: string }>;
};
function parseId(id: string) {
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) notFound();
  return Number(id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = parseId((await params).id);
  const data = await getUniversity(id);
  if (!data)
    return { title: "대학 상세", robots: { index: false } };
  return pageMetadata(
    `2026 ${data.name} 대학 정보 · 입결·취업률·등록금`,
    `2026 ${data.name} 수시·정시 입결 요약, 취업률·등록금·장학금 등 대학알리미 공시 지표와 공식 입학처를 확인하세요.`,
    `/universities/${id}/`,
    [
      `${data.name}`,
      `${data.name} 입결`,
      `${data.name} 취업률`,
      `${data.name} 등록금`,
      `${data.name} 장학금`,
    ],
  );
}

export default async function UniversityDetailPage({ params, searchParams }: Props) {
  const id = parseId((await params).id);
  const sp = searchParams ? await searchParams : {};
  const requestHeaders = await headers();
  const locale = (normalizeLocale(requestHeaders.get("x-site-locale")) ?? "ko") as "ko" | "en" | "ja" | "zh";
  const isMainlandChina =
    (requestHeaders.get("cf-ipcountry") || "").toUpperCase() === "CN" ||
    sp.cnPreview === "1";
  const [data, overview, criteria] = await Promise.all([
    getUniversity(id),
    universityOverview(id),
    universityCriteria(id),
  ]);
  if (!data)
    return (
      <Notice>대학 정보를 불러올 수 없거나 존재하지 않는 대학이야.</Notice>
    );
  return (
    <div
      className="university-profile"
      data-ga-view="university_view"
      data-ga-param-university={data.name}
      data-ga-param-region={data.region ?? ""}
    >
      <StructuredData
        data={{
          "@type": "CollegeOrUniversity",
          "@id": `${SITE_ORIGIN}/universities/${id}/#university`,
          name: data.name,
          url: `${SITE_ORIGIN}/universities/${id}/`,
          address: data.address || undefined,
          ...(data.homepageUrl?.startsWith("http")
            ? { sameAs: [data.homepageUrl] }
            : {}),
        }}
      />
      <StructuredData
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "홈", item: `${SITE_ORIGIN}/` },
            { "@type": "ListItem", position: 2, name: "전국 대학 찾기", item: `${SITE_ORIGIN}/universities/` },
            { "@type": "ListItem", position: 3, name: data.name, item: `${SITE_ORIGIN}/universities/${id}/` },
          ],
        }}
      />
      <p className="breadcrumb">
        <Link href="/universities/">대학 찾기</Link>
        <span>/</span>
        {data.name}
      </p>
      <section className="university-detail-hero">
        <UniversityLogo
          id={data.id}
          name={data.name}
          logoPath={data.logoPath}
          size="large"
        />
        <div>
          <p className="eyebrow">UNIVERSITY PROFILE</p>
          <h1>{data.name}</h1>
          <p>
            <Icon name="pin" size={16} />
            {data.region ?? "지역 미상"} ·{" "}
            {data.universityType ?? "대학 유형 정보 없음"}
          </p>
        </div>
        <div className="profile-hero-actions">
          <Link className="button primary admission-cta" data-ga-event="admission_open_from_university" data-ga-param-university={data.name} href={`/admissions/university/${id}/`}>
            입시결과 보기 <Icon name="arrow" size={18} />
          </Link>
          {data.homepageUrl?.startsWith("https://") ||
          data.homepageUrl?.startsWith("http://") ? (
            <a
              className="button"
              data-ga-event="official_site_click"
              data-ga-param-university={data.name}
              href={data.homepageUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              대학 공식 홈페이지 ↗
            </a>
          ) : null}
          {process.env.MEMBER_FRONTEND_ENABLED==="true"&&<FavoriteButton universityId={id}/>}
        </div>
      </section>
      <UniversityLocations university={data}/>
      <InternationalAdmissionsCard
        locale={locale}
        universityName={data.name}
        fallbackAdmissionsUrl={criteria?.admissionsUrl ?? data.homepageUrl}
        isMainlandChina={isMainlandChina}
      />
      <AdmissionCriteriaCard data={criteria} />
      <DisplayAd />
      <UniversityOverview id={id} name={data.name} data={overview} />
      <DisplayAd variant="multiplex" />
    </div>
  );
}
