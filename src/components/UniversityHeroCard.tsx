import Link from "next/link";
import { localizePath, type SiteLocale } from "@/lib/i18n.mjs";
import { translateServerText } from "@/lib/seo-server";
import { regularDegreeBadge } from "@/lib/currency";
import { findFoundationByUniversityId } from "@/lib/foundations";
import { UniversityLogo } from "@/components/UniversityLogo";
import { FavoriteButton } from "@/components/FavoriteButton";
import { EstablishmentBadge } from "@/components/EstablishmentBadge";
import { Icon } from "@/components/Icon";

const TAB_LABELS: Record<
  SiteLocale,
  {
    overview: string;
    admissions: string;
    compactOverview: string;
    compactAdmissions: string;
    countUnit: string;
    unitSuffix: string;
    officialSite: string;
    admissionsOffice: string;
  }
> = {
  ko: {
    overview: "대학 개요 · 공시지표",
    admissions: "수시·정시 학과별 입결",
    compactOverview: "대학 정보",
    compactAdmissions: "학과별 입결",
    countUnit: "건",
    unitSuffix: "전형별 입결",
    officialSite: "대학 공식 홈페이지 ↗",
    admissionsOffice: "입학처 홈페이지 ↗",
  },
  en: {
    overview: "Overview & Official Indicators",
    admissions: "Department Cutoffs",
    compactOverview: "Overview",
    compactAdmissions: "Cutoffs",
    countUnit: "",
    unitSuffix: "Major Cutoffs",
    officialSite: "University Website ↗",
    admissionsOffice: "Admissions Office ↗",
  },
  ja: {
    overview: "大学概要・公示指標",
    admissions: "学科別入試結果",
    compactOverview: "大学情報",
    compactAdmissions: "学科別結果",
    countUnit: "件",
    unitSuffix: "選考別入試結果",
    officialSite: "大学公式サイト ↗",
    admissionsOffice: "入試処サイト ↗",
  },
  zh: {
    overview: "大学概况·公示指标",
    admissions: "专业录取分数线",
    compactOverview: "大学信息",
    compactAdmissions: "专业录取线",
    countUnit: "条",
    unitSuffix: "批次录取结果",
    officialSite: "大学官网 ↗",
    admissionsOffice: "招生处官网 ↗",
  },
};

function safeHttp(url?: string | null): string | null {
  if (!url) return null;
  return url.startsWith("https://") || url.startsWith("http://") ? url : null;
}

export function UniversityHeroCard({
  id,
  rawUniversityName,
  localizedName,
  logoPath,
  region,
  establishmentType,
  universityType,
  homepageUrl,
  admissionsUrl,
  activeTab,
  unitId,
  unitTitle,
  totalAdmissionsCount,
  locale = "ko",
  memberEnabled = false,
  gaView,
  gaYear,
  gaPhase,
}: {
  id: number;
  rawUniversityName: string;
  localizedName: string;
  logoPath?: string | null;
  region?: string | null;
  establishmentType?: string | null;
  universityType?: string | null;
  homepageUrl?: string | null;
  admissionsUrl?: string | null;
  activeTab: "overview" | "admissions" | "unit";
  unitId?: number;
  unitTitle?: string;
  totalAdmissionsCount?: number;
  locale?: SiteLocale;
  memberEnabled?: boolean;
  gaView?: string;
  gaYear?: string | number;
  gaPhase?: string;
}) {
  const copy = TAB_LABELS[locale] ?? TAB_LABELS.ko;
  const t = (s: string) => translateServerText(s, locale);
  const listHref = localizePath("/universities/", locale);
  const overviewHref = localizePath(`/universities/${id}/`, locale);
  const yearQuery = gaYear === 2025 || gaYear === "all" ? `?year=${gaYear}` : "";
  const admissionsHref = localizePath(`/admissions/university/${id}/`, locale) + yearQuery;
  const unitHref = unitId ? localizePath(`/admissions/unit/${unitId}/`, locale) + yearQuery : null;

  const cleanHomepage = safeHttp(homepageUrl);
  const cleanAdmissions = safeHttp(admissionsUrl);
  const showAdmissionsBtn = Boolean(cleanAdmissions && cleanAdmissions !== cleanHomepage);
  const degreeBadge = regularDegreeBadge(universityType, locale);
  const foundation = findFoundationByUniversityId(id);

  return (
    <>
      <nav className="breadcrumb" aria-label="현재 위치">
        <Link href={listHref}>{t("대학 찾기")}</Link>
        <span>/</span>
        {activeTab === "overview" ? (
          <strong>{localizedName}</strong>
        ) : activeTab === "admissions" ? (
          <>
            <Link href={overviewHref}>{localizedName}</Link>
            <span>/</span>
            <strong>{t("학과별 입시결과")}</strong>
          </>
        ) : (
          <>
            <Link href={overviewHref}>{localizedName}</Link>
            <span>/</span>
            <Link href={admissionsHref}>{t("학과별 입시결과")}</Link>
            <span>/</span>
            <strong>{unitTitle}</strong>
          </>
        )}
      </nav>

      <section
        className="univ-hero-shell"
        data-ga-view={gaView}
        data-ga-param-university={rawUniversityName}
        data-ga-param-year={gaYear}
        data-ga-param-phase={gaPhase}
        data-ga-param-result-count={totalAdmissionsCount}
      >
        <div className="univ-hero-main">
          <UniversityLogo
            id={id}
            name={localizedName}
            logoPath={logoPath}
            size="large"
          />
          <div className="univ-hero-copy">
            <p className="eyebrow">
              {activeTab === "unit" ? "MAJOR ADMISSIONS" : "UNIVERSITY PROFILE"}
            </p>
            <h1>{activeTab === "unit" && unitTitle ? unitTitle : localizedName}</h1>
            <p className="univ-hero-meta">
              <Icon name="pin" size={15} />
              {activeTab === "unit" && (
                <Link href={overviewHref} className="univ-hero-parent-link">
                  {localizedName}
                </Link>
              )}
              <span>
                {activeTab === "unit" && " · "}
                {region ? t(region) : t("지역 미상")}
                {establishmentType && <> · <EstablishmentBadge type={establishmentType} locale={locale} /></>}
                {universityType && ` · ${t(universityType)}`}
              </span>
            </p>
            {foundation && (
              <Link
                href={localizePath("/universities/foundations/", locale)}
                className={`univ-foundation-pill cat-${foundation.category}`}
              >
                <span className="univ-foundation-sponsor">{foundation.sponsor}</span>
                <span>{foundation.foundationName}</span>
                {foundation.independent && <em>({t("독립 운영")})</em>}
                <span aria-hidden="true">→</span>
              </Link>
            )}
            {degreeBadge && <p className="intl-degree-badge">{degreeBadge}</p>}
          </div>

          <div className="univ-hero-actions">
            {showAdmissionsBtn && cleanAdmissions ? (
              <a
                className="button univ-util-btn soft-primary"
                href={cleanAdmissions}
                target="_blank"
                rel="noopener noreferrer"
              >
                {copy.admissionsOffice}
              </a>
            ) : null}
            {cleanHomepage ? (
              <a
                className="button univ-util-btn"
                data-ga-event="official_site_click"
                data-ga-param-university={rawUniversityName}
                href={cleanHomepage}
                target="_blank"
                rel="noopener noreferrer"
              >
                {copy.officialSite}
              </a>
            ) : null}
            {memberEnabled &&
              (activeTab === "unit" && unitId ? (
                <FavoriteButton unitId={unitId} />
              ) : (
                <FavoriteButton universityId={id} />
              ))}
          </div>
        </div>

        <nav className="univ-hero-tabs unified-subtabs" aria-label="대학 상세 메뉴">
          <Link
            href={overviewHref}
            className={`univ-hero-tab unified-subtab ${activeTab === "overview" ? "active" : ""}`}
            aria-current={activeTab === "overview" ? "page" : undefined}
          >
            <span className="univ-tab-full">{copy.overview}</span>
            <span className="univ-tab-compact">{copy.compactOverview}</span>
          </Link>
          <Link
            href={admissionsHref}
            className={`univ-hero-tab unified-subtab ${activeTab === "admissions" ? "active" : ""}`}
            aria-current={activeTab === "admissions" ? "page" : undefined}
          >
            <span className="univ-tab-full">{gaYear === "all" ? "" : `${gaYear ?? 2026} `}{copy.admissions}</span>
            <span className="univ-tab-compact">{copy.compactAdmissions}</span>
            {typeof totalAdmissionsCount === "number" && totalAdmissionsCount > 0 && (
              <b className="univ-tab-count">{totalAdmissionsCount.toLocaleString("en-US")}{copy.countUnit}</b>
            )}
          </Link>
          {activeTab === "unit" && unitHref && unitTitle && (
            <Link
              href={unitHref}
              className="univ-hero-tab unified-subtab active"
              aria-current="page"
            >
              <span><span className="univ-tab-full">{unitTitle} · </span>{copy.unitSuffix}</span>
            </Link>
          )}
        </nav>
      </section>
    </>
  );
}
