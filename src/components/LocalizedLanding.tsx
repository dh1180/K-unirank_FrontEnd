import type { Metadata } from "next";
import Link from "next/link";
import { listUniversities, searchAdmissions } from "@/lib/api";
import { LANDING_COPY, LOCALE_META } from "@/lib/i18n.mjs";
import { translateUniversityName } from "@/lib/i18n-universities.mjs";
import { translateText } from "@/lib/i18n-phrases.mjs";
import { positivePage, toQuery } from "@/lib/query.mjs";
import { SITE_ORIGIN, SOCIAL_IMAGE } from "@/lib/site-policy.mjs";
import { Icon } from "@/components/Icon";
import { UniversityLogo } from "@/components/UniversityLogo";
import { StructuredData } from "@/components/StructuredData";
import { DisplayAd } from "@/components/DisplayAd";
import { AdmissionsTable } from "@/components/AdmissionsTable";
import { MetricToggle } from "@/components/MetricToggle";
import { Pagination } from "@/components/Pagination";
import { Notice } from "@/components/Notice";

export type IntlLocale = "en" | "ja" | "zh";

export function localizedLandingMetadata(key: IntlLocale): Metadata {
  const copy = LANDING_COPY[key];
  const meta = LOCALE_META[key];
  const path = `/${key}/`;
  return {
    title: copy.seoTitle,
    description: copy.seoDescription,
    alternates: {
      canonical: path,
      languages: {
        ko: "/",
        en: "/en/",
        ja: "/ja/",
        "zh-Hans": "/zh/",
        "x-default": "/",
      },
    },
    openGraph: {
      type: "website",
      locale: meta.ogLocale,
      alternateLocale: ["ko_KR", "en_US", "ja_JP", "zh_CN"].filter(
        (l) => l !== meta.ogLocale,
      ),
      siteName: "K-unirank",
      title: `${copy.seoTitle} | K-unirank`,
      description: copy.seoDescription,
      url: `${SITE_ORIGIN}${path}`,
      images: [{ url: SOCIAL_IMAGE, alt: "K-unirank" }],
    },
    twitter: {
      card: "summary",
      title: `${copy.seoTitle} | K-unirank`,
      description: copy.seoDescription,
      images: [SOCIAL_IMAGE],
    },
  };
}

export async function LocalizedLanding({
  lang,
  searchParams,
}: {
  lang: IntlLocale;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const copy = LANDING_COPY[lang];
  const meta = LOCALE_META[lang];
  const params = searchParams ? await searchParams : {};
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] ?? "" : v ?? "");
  const q = first(params.q).trim();
  const kind = first(params.kind);
  const phase = first(params.phase);
  const track = first(params.track);
  const metrics = first(params.metrics) === "all" ? "all" : "available";
  const page = positivePage(first(params.page));
  const filters = { q, kind, phase, track, metrics };
  const basePath = `/${lang}/`;
  const queryHref = (path: string, p: Record<string, string>) => {
    const qs = toQuery(p);
    return qs ? `${path}?${qs}` : path;
  };

  const [data, totals, universities] = await Promise.all([
    searchAdmissions({ ...filters, page, size: 20 }),
    searchAdmissions({ metrics: "all", size: 1 }),
    listUniversities("", 0),
  ]);

  function chips(
    label: string,
    key: keyof typeof filters,
    options: [string, string][],
  ) {
    return (
      <div className="filter-chip-row">
        <span>{label}</span>
        <div>
          {options.map(([value, text]) => (
            <Link
              key={value || "all"}
              scroll={false}
              className={`chip ${filters[key] === value ? "active" : ""}`}
              href={queryHref(basePath, { ...filters, [key]: value, page: "" })}
              aria-current={filters[key] === value ? "true" : undefined}
            >
              {text}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="intl-landing">
      <StructuredData
        data={{
          "@type": "WebPage",
          name: copy.seoTitle,
          description: copy.seoDescription,
          url: `${SITE_ORIGIN}${basePath}`,
          inLanguage: meta.htmlLang,
        }}
      />
      <section className="discovery-hero intl-hero">
        <div className="discovery-copy">
          <p className="eyebrow">
            <span className="status-dot" />
            {copy.eyebrow}
          </p>
          <h1>
            {copy.heroTitle}
            <br />
            <em>{copy.heroEm}</em>
          </h1>
          <p className="hero-description">{copy.heroDesc}</p>
          <form className="hero-search" action={`${basePath}#explore`} method="get">
            <Icon name="search" />
            <input
              name="q"
              aria-label={copy.searchButton}
              placeholder={copy.searchPlaceholder}
              defaultValue={q}
            />
            <button type="submit">
              {copy.searchButton} <Icon name="arrow" size={17} />
            </button>
          </form>
        </div>
        <aside className="grade-card intl-stats-card">
          <div className="intl-stat-item">
            <span>{copy.statsUnis}</span>
            <strong>{universities?.totalCount.toLocaleString("en-US") ?? "360+"}</strong>
          </div>
          <div className="intl-stat-item">
            <span>{copy.statsResults}</span>
            <strong>{totals?.totalCount.toLocaleString("en-US") ?? "54,000+"}</strong>
          </div>
          <small>{copy.statsSource}</small>
        </aside>
      </section>

      <DisplayAd />

      <section className="intl-section">
        <h2>{copy.quickTitle}</h2>
        <div className="quick-bento-grid">
          {copy.quickLinks.map((item) => (
            <Link key={item.href} href={item.href} className="quick-bento-card">
              <div>
                <strong>{item.title}</strong>
                <p>{item.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section
        className="explorer"
        id="explore"
        data-ga-view="admission_overview_view"
        data-ga-param-year={data?.selectedYear ?? ""}
      >
        <div className="section-heading">
          <div>
            <p className="eyebrow">01 / EXPLORE</p>
            <h2>대학·학과 입결 찾기</h2>
            <p>궁금한 대학과 학과를 검색하고, 조건을 좁혀보세요.</p>
          </div>
          <Link className="text-link" href="/universities/">
            대학 둘러보기 <Icon name="arrow" size={17} />
          </Link>
        </div>
        <div className="explorer-panel">
          <form
            data-ga-submit="home_admission_search"
            data-ga-search-field="q"
            data-async-scroll="false"
            className="explorer-search"
            action={`${basePath}#explore`}
          >
            <Icon name="search" />
            <input
              name="q"
              aria-label="입결 검색어"
              placeholder="대학, 학과, 전형 검색"
              defaultValue={q}
            />
            {Object.entries({ kind, phase, track, metrics }).map(
              ([key, value]) => (
                <input key={key} type="hidden" name={key} value={value} />
              ),
            )}
            <button className="button primary">검색</button>
          </form>
          <div className="filter-groups">
            {chips("대학 유형", "kind", [
              ["", "전체"],
              ["four", "4년제"],
              ["college", "전문대"],
            ])}
            {chips("모집 구분", "phase", [
              ["", "전체"],
              ["SUSI", "수시"],
              ["JEONGSI", "정시"],
            ])}
            {chips("전형 유형", "track", [
              ["", "전체"],
              ["student", "학생부교과"],
              ["holistic", "학생부종합"],
              ["csat", "수능"],
              ["essay", "논술"],
              ["practical", "실기"],
            ])}
          </div>
        </div>
        <div className="admission-controls">
          <MetricToggle
            href={basePath}
            params={filters}
            publicOnly={metrics !== "all"}
          />
          <Link scroll={false} href={basePath}>조건 초기화 ↻</Link>
        </div>
        <div className="result-toolbar" id="results">
          <p>
            <b>{data?.totalCount.toLocaleString("en-US") ?? "—"}</b>건{" "}
            <span>
              {metrics === "all" ? "전체 입시결과" : "입결 지표 공개"}
            </span>
          </p>
          <Link scroll={false} href={basePath}>조건 초기화 ↻</Link>
        </div>
        {data ? (
          data.items.length ? (
            <>
              <AdmissionsTable items={data.items} />
              <Pagination
                href={basePath}
                params={filters}
                page={data.page}
                hasNext={data.hasNext}
              />
            </>
          ) : (
            <Notice>
              <strong>조건에 맞는 입결이 없어요</strong>
              <p>검색어를 줄이거나 필터를 변경해 보세요.</p>
              <Link className="button primary" href={basePath}>
                조건 초기화 ↻
              </Link>
            </Notice>
          )
        ) : (
          <Notice>
            <strong>입시결과를 불러오지 못했어요.</strong>
            <p>잠시 후 다시 시도해 주세요.</p>
            <Link className="button primary" href={basePath}>
              다시 시도
            </Link>
          </Notice>
        )}
      </section>

      <DisplayAd />

      <section className="intl-section">
        <h2>{copy.guideHeading}</h2>
        <div className="intl-guide-grid">
          {copy.guideCards.map((card) => (
            <article key={card.title} className="panel intl-guide-card">
              <h3>{card.title}</h3>
              <p>{card.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="discover-universities">
        <div className="section-heading">
          <div>
            <p className="eyebrow">02 / UNIVERSITIES</p>
            <h2>{copy.featuredTitle}</h2>
          </div>
          <Link className="text-link" href="/universities/">
            {copy.featuredAll}
          </Link>
        </div>
        <div className="home-school-grid">
          {universities?.items.slice(0, 6).map((u) => (
            <Link
              key={u.id}
              className="home-school"
              href={`/universities/${u.id}/`}
            >
              <UniversityLogo id={u.id} name={u.name} logoPath={u.logoPath} />
              <strong>{translateUniversityName(u.name, lang)}</strong>
              <small>{translateText(u.region ?? "", lang)}</small>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
