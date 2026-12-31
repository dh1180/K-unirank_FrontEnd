import type { Metadata } from "next";
import Link from "next/link";
import { listUniversities, searchAdmissions } from "@/lib/api";
import { LANDING_COPY, LOCALE_META, localizePath } from "@/lib/i18n.mjs";
import { translateUniversityName } from "@/lib/i18n-universities.mjs";
import { translateText } from "@/lib/i18n-phrases.mjs";
import { pageMetadata } from "@/lib/seo.mjs";
import { admissionYear, positivePage, toQuery } from "@/lib/query.mjs";
import { SITE_ORIGIN } from "@/lib/site-policy.mjs";
import { SearchBox } from "@/components/SearchBox";
import { UniversityLogo } from "@/components/UniversityLogo";
import { StructuredData } from "@/components/StructuredData";
import { DisplayAd } from "@/components/DisplayAd";
import { AdmissionsTable } from "@/components/AdmissionsTable";
import { AdmissionTools } from "@/components/AdmissionTools";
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
  const metrics = first(params.metrics) === "all" ? "all" : "public";
  const page = positivePage(first(params.page));
  const year = admissionYear(first(params.year));
  const filters = { q, kind, phase, track, metrics, year };
  const basePath = `/${lang}/`;
  const [data, totals, universities] = await Promise.all([
    searchAdmissions({ ...filters, page, size: 20 }),
    searchAdmissions({ year, metrics: "all", size: 1 }),
    listUniversities("", 0),
  ]);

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
      <section className="ku-hero ku-international" aria-labelledby="ku-title">
        <div className="ku-intro">
          <p className="ku-edition">
            <strong>{year}</strong>
            {year === 2026 && <span>{universities?.totalCount.toLocaleString("en-US") ?? "—"} {copy.statsUnis}</span>}
            <span>{totals?.totalCount.toLocaleString("en-US") ?? "—"} {copy.statsResults}</span>
          </p>
          <h1 id="ku-title">{copy.heroTitle} <em>{copy.heroEm}</em></h1>
          <form role="search" className="ku-search" action={basePath + "#explore"} method="get"
            data-ga-submit="home_admission_search" data-ga-search-field="q">
            {Object.entries({ kind, phase, track, metrics, year }).map(([name, value]) =>
              <input key={name} type="hidden" name={name} value={value} />
            )}
          <SearchBox submitLabel={translateText("검색", lang)}>
            <input type="search" name="q" aria-label={copy.searchButton} placeholder={{ en: "University or major", ja: "大学・学科を検索", zh: "搜索大学或专业" }[lang]}
              key={q} defaultValue={q} />
          </SearchBox>
          </form>
        </div>
      </section>

      <DisplayAd variant="horizontal" />

      <section
        className="explorer"
        id="explore"
        data-ga-view="admission_overview_view"
        data-ga-param-year={year}
      >
        <AdmissionTools filters={filters} total={data?.totalCount} path={basePath} locale={lang} />
        {data ? (
          data.items.length ? (
            <>
              <AdmissionsTable items={data.items} locale={lang} showAll={metrics === "all"} />
              <Pagination
                href={basePath}
                params={filters}
                page={data.page}
                totalCount={data.totalCount}
                pageSize={data.size}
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
            <Link className="button primary" href={basePath + "?" + toQuery({ ...filters, page })}>
              {translateText("다시 시도", lang)}
            </Link>
          </Notice>
        )}
      </section>

      <section className="intl-section">
        <h2>{copy.guideHeading}</h2>
        <p className="ku-guide-text">{copy.heroDesc}</p>
        <p className="ku-guide-text">{copy.statsSource}</p>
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
              <UniversityLogo id={u.id} name={translateUniversityName(u.name, lang)} logoPath={u.logoPath} />
              <strong>{translateUniversityName(u.name, lang)}</strong>
              <small>{translateText(u.region ?? "", lang)}</small>
            </Link>
          ))}
        </div>
      </section>
      <DisplayAd />
    </div>
  );
}
