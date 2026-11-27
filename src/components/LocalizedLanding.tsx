import type { Metadata } from "next";
import Link from "next/link";
import { listUniversities, searchAdmissions } from "@/lib/api";
import { LANDING_COPY, LOCALE_META, localizePath } from "@/lib/i18n.mjs";
import { translateUniversityName } from "@/lib/i18n-universities.mjs";
import { translateText } from "@/lib/i18n-phrases.mjs";
import { pageMetadata } from "@/lib/seo.mjs";
import { positivePage, toQuery } from "@/lib/query.mjs";
import { SITE_ORIGIN } from "@/lib/site-policy.mjs";
import { Icon } from "@/components/Icon";
import { UniversityLogo } from "@/components/UniversityLogo";
import { StructuredData } from "@/components/StructuredData";
import { DisplayAd } from "@/components/DisplayAd";
import { AdmissionsTable } from "@/components/AdmissionsTable";
import { MetricToggle } from "@/components/MetricToggle";
import { Pagination } from "@/components/Pagination";
import { Notice } from "@/components/Notice";

export type IntlLocale = "en" | "ja" | "zh";

const LANDING_KEYWORDS: Record<IntlLocale, string[]> = {
  en: [
    "South Korea university rankings",
    "Korean university admission cutoffs",
    "study in Korea",
    "Seoul National University admission",
    "Korean CSAT percentile",
    "Korea university tuition",
    "K-unirank",
  ],
  ja: [
    "韓国大学ランキング",
    "韓国大学 入試結果",
    "韓国留学 大学一覧",
    "ソウル大学 入試",
    "韓国 大学 学費 就職率",
    "K-unirank",
  ],
  zh: [
    "韩国大学排名",
    "韩国大学录取分数线",
    "韩国留学大学名录",
    "首尔大学录取线",
    "韩国大学学费就业率",
    "韩国高校招生简章",
    "K-unirank",
  ],
};

export function localizedLandingMetadata(key: IntlLocale): Metadata {
  const copy = LANDING_COPY[key];
  return pageMetadata(
    copy.seoTitle,
    copy.seoDescription,
    `/${key}/`,
    LANDING_KEYWORDS[key],
    key,
  );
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
      <StructuredData
        data={{
          "@type": "WebSite",
          name: "K-unirank",
          url: `${SITE_ORIGIN}${basePath}`,
          inLanguage: meta.htmlLang,
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${SITE_ORIGIN}${basePath}?q={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
          },
        }}
      />
      <StructuredData
        data={{
          "@type": "FAQPage",
          mainEntity: copy.guideCards.map((card) => ({
            "@type": "Question",
            name: card.title,
            acceptedAnswer: {
              "@type": "Answer",
              text: card.body,
            },
          })),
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
            <Link key={item.href} href={localizePath(item.href, lang)} className="quick-bento-card">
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
            <h2>{translateText("대학·학과 입결 찾기", lang)}</h2>
            <p>{translateText("궁금한 대학과 학과를 검색하고, 조건을 좁혀보세요.", lang)}</p>
          </div>
          <Link className="text-link" href={localizePath("/universities/", lang)}>
            {translateText("대학 둘러보기", lang)} <Icon name="arrow" size={17} />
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
              aria-label={translateText("입결 검색어", lang)}
              placeholder={translateText("대학, 학과, 전형 검색", lang)}
              defaultValue={q}
            />
            {Object.entries({ kind, phase, track, metrics }).map(
              ([key, value]) => (
                <input key={key} type="hidden" name={key} value={value} />
              ),
            )}
            <button className="button primary">{translateText("검색", lang)}</button>
          </form>
          <div className="filter-groups">
            {chips(translateText("대학 유형", lang), "kind", [
              ["", translateText("전체", lang)],
              ["four", translateText("4년제", lang)],
              ["college", translateText("전문대", lang)],
            ])}
            {chips(translateText("모집 구분", lang), "phase", [
              ["", translateText("전체", lang)],
              ["SUSI", translateText("수시", lang)],
              ["JEONGSI", translateText("정시", lang)],
            ])}
            {chips(translateText("전형 유형", lang), "track", [
              ["", translateText("전체", lang)],
              ["student", translateText("학생부교과", lang)],
              ["holistic", translateText("학생부종합", lang)],
              ["csat", translateText("수능", lang)],
              ["essay", translateText("논술", lang)],
              ["practical", translateText("실기", lang)],
            ])}
          </div>
        </div>
        <div className="admission-controls">
          <MetricToggle
            href={basePath}
            params={filters}
            publicOnly={metrics !== "all"}
            locale={lang}
          />
        </div>
        <div className="result-toolbar" id="results">
          <p>
            <b>{data?.totalCount.toLocaleString("en-US") ?? "—"}</b>{" "}
            <span>
              {metrics === "all"
                ? translateText("전체 입시결과", lang)
                : translateText("입결 지표 공개", lang)}
            </span>
          </p>
          <Link scroll={false} href={basePath}>{translateText("조건 초기화 ↻", lang)}</Link>
        </div>
        {data ? (
          data.items.length ? (
            <>
              <AdmissionsTable items={data.items} locale={lang} />
              <Pagination
                href={basePath}
                params={filters}
                page={data.page}
                hasNext={data.hasNext}
                locale={lang}
              />
            </>
          ) : (
            <Notice>
              <strong>{translateText("조건에 맞는 입결이 없어요", lang)}</strong>
              <p>{translateText("검색어를 줄이거나 필터를 변경해 보세요.", lang)}</p>
              <Link className="button primary" href={basePath}>
                {translateText("조건 초기화 ↻", lang)}
              </Link>
            </Notice>
          )
        ) : (
          <Notice>
            <strong>{translateText("입시결과를 불러오지 못했어요.", lang)}</strong>
            <p>{translateText("잠시 후 다시 시도해 주세요.", lang)}</p>
            <Link className="button primary" href={basePath}>
              {translateText("다시 시도", lang)}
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
          <Link className="text-link" href={localizePath("/universities/", lang)}>
            {copy.featuredAll}
          </Link>
        </div>
        <div className="home-school-grid">
          {universities?.items.slice(0, 6).map((u) => (
            <Link
              key={u.id}
              className="home-school"
              href={localizePath(`/universities/${u.id}/`, lang)}
            >
              <UniversityLogo id={u.id} name={translateUniversityName(u.name, lang)} logoPath={u.logoPath} eager />
              <strong>{translateUniversityName(u.name, lang)}</strong>
              <small>{translateText(u.region ?? "", lang)}</small>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
