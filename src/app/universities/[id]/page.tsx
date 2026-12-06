import { pageMetadata } from "@/lib/seo.mjs";
import { DisplayAd } from "@/components/DisplayAd";
import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getUniversity, universityOverview, universityCriteria } from "@/lib/api";
import { localizePath, normalizeLocale } from "@/lib/i18n.mjs";
import {
  getRequestLocale,
  translateServerText,
  translateServerUniversity,
} from "@/lib/seo-server";
import { UniversityOverview } from "@/components/UniversityOverview";
import { AdmissionCriteriaCard } from "@/components/AdmissionCriteriaCard";
import { InternationalAdmissionsCard } from "@/components/InternationalAdmissionsCard";
import { UniversityProfileTabs } from "@/components/UniversityProfileTabs";
import { regularDegreeBadge } from "@/lib/currency";
import { Notice } from "@/components/Notice";
import { UniversityLogo } from "@/components/UniversityLogo";
import { Icon } from "@/components/Icon";
import { StructuredData } from "@/components/StructuredData";
import { SITE_ORIGIN } from "@/lib/site-policy.mjs";
import {FavoriteButton} from "@/components/FavoriteButton";
import { UniversityLocations } from "@/components/UniversityLocations";

type Props = {
  params: Promise<{ id: string }>;
};
function parseId(id: string) {
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) notFound();
  return Number(id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = parseId((await params).id);
  const [data, locale] = await Promise.all([getUniversity(id), getRequestLocale()]);
  if (!data)
    return { title: "대학 상세", robots: { index: false } };
  const localizedName = translateServerUniversity(data.name, locale);
  if (locale === "en") {
    return pageMetadata(
      `2026 ${localizedName} Cutoffs, Tuition & Rankings`,
      `Explore ${localizedName} (${data.name}) 2026 official admission cutoffs, tuition, scholarships, employment rate, campuses, and international admissions.`,
      `/universities/${id}/`,
      [localizedName, `${localizedName} admission`, `${localizedName} tuition`, `${localizedName} ranking`, data.name, "Korea university"],
      "en",
    );
  }
  if (locale === "ja") {
    return pageMetadata(
      `2026 ${localizedName} 入試結果・学費・就職率・大学情報`,
      `${localizedName}（${data.name}）の2026年公式入試結果（随時・定時）、学費、奨学金、就職率、外国人特別選考ガイドをまとめて確認できます。`,
      `/universities/${id}/`,
      [localizedName, `${localizedName} 入試`, `${localizedName} 学費`, `${localizedName} 留学`, data.name, "韓国大学"],
      "ja",
    );
  }
  if (locale === "zh") {
    return pageMetadata(
      `2026 ${localizedName} 录取分数线·学费·就业率·留学指南`,
      `查询${localizedName}（${data.name}）2026年官方录取分数线、平均学费、奖学金、就业率、校区位置及中国留学生申请指南。`,
      `/universities/${id}/`,
      [localizedName, `${localizedName}录取分数线`, `${localizedName}学费`, `${localizedName}留学`, data.name, "韩国大学"],
      "zh",
    );
  }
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
    "ko",
  );
}

export default async function UniversityDetailPage({ params }: Props) {
  const id = parseId((await params).id);
  const requestHeaders = await headers();
  const locale = (normalizeLocale(requestHeaders.get("x-site-locale")) ?? "ko") as "ko" | "en" | "ja" | "zh";
  const [data, overview, criteria] = await Promise.all([
    getUniversity(id),
    universityOverview(id),
    universityCriteria(id),
  ]);
  if (!data)
    return (
      <Notice>대학 정보를 불러올 수 없거나 존재하지 않는 대학이야.</Notice>
    );
  const localizedName = translateServerUniversity(data.name, locale);
  const localizedUrl = `${SITE_ORIGIN}${localizePath(`/universities/${id}/`, locale)}`;
  const localizedListUrl = `${SITE_ORIGIN}${localizePath("/universities/", locale)}`;
  const localizedHomeUrl = `${SITE_ORIGIN}${localizePath("/", locale)}`;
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
          name: localizedName,
          ...(locale !== "ko" ? { alternateName: data.name } : {}),
          url: localizedUrl,
          ...(data.logoPath
            ? {
                logo: `${SITE_ORIGIN}/${data.logoPath.replace(/^\/?static\//, "").replace(/^\//, "")}`,
              }
            : {}),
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
            { "@type": "ListItem", position: 1, name: translateServerText("홈", locale), item: localizedHomeUrl },
            { "@type": "ListItem", position: 2, name: translateServerText("전국 대학 찾기", locale), item: localizedListUrl },
            { "@type": "ListItem", position: 3, name: localizedName, item: localizedUrl },
          ],
        }}
      />
      <p className="breadcrumb">
        <Link href={localizePath("/universities/", locale)}>{translateServerText("대학 찾기", locale)}</Link>
        <span>/</span>
        {localizedName}
      </p>
      <section className="university-detail-hero">
        <UniversityLogo
          id={data.id}
          name={localizedName}
          logoPath={data.logoPath}
          size="large"
        />
        <div>
          <p className="eyebrow">UNIVERSITY PROFILE</p>
          <h1>{localizedName}</h1>
          <p>
            <Icon name="pin" size={16} />
            {translateServerText(data.region ?? "지역 미상", locale)} ·{" "}
            {translateServerText(data.universityType ?? "대학 유형 정보 없음", locale)}
          </p>
          {regularDegreeBadge(data.universityType, locale) && (
            <p className="intl-degree-badge">{regularDegreeBadge(data.universityType, locale)}</p>
          )}
        </div>
        <div className="profile-hero-actions">
          <Link className="button primary admission-cta" data-ga-event="admission_open_from_university" data-ga-param-university={data.name} href={localizePath(`/admissions/university/${id}/`, locale)}>
            {translateServerText("입시결과 보기", locale)} <Icon name="arrow" size={18} />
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
      <UniversityProfileTabs id={id} active="overview" locale={locale} />
      <UniversityLocations university={data} locale={locale} />
      <InternationalAdmissionsCard
        locale={locale}
        universityName={data.name}
        fallbackAdmissionsUrl={criteria?.admissionsUrl ?? data.homepageUrl}
      />
      <AdmissionCriteriaCard data={criteria} />
      <DisplayAd />
      <UniversityOverview id={id} name={data.name} data={overview} locale={locale} />
      <DisplayAd variant="multiplex" />
    </div>
  );
}
