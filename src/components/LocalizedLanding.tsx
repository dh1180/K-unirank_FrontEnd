import type { Metadata } from "next";
import Link from "next/link";
import { listUniversities, searchAdmissions } from "@/lib/api";
import { LANDING_COPY, LOCALE_META } from "@/lib/i18n.mjs";
import { translateUniversityName } from "@/lib/i18n-universities.mjs";
import { translateText } from "@/lib/i18n-phrases.mjs";
import { SITE_ORIGIN, SOCIAL_IMAGE } from "@/lib/site-policy.mjs";
import { Icon } from "@/components/Icon";
import { UniversityLogo } from "@/components/UniversityLogo";
import { StructuredData } from "@/components/StructuredData";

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

export async function LocalizedLanding({ lang }: { lang: IntlLocale }) {
  const copy = LANDING_COPY[lang];
  const meta = LOCALE_META[lang];
  const [totals, universities] = await Promise.all([
    searchAdmissions({ metrics: "all", size: 1 }),
    listUniversities("", 0),
  ]);

  return (
    <div className="intl-landing">
      <StructuredData
        data={{
          "@type": "WebPage",
          name: copy.seoTitle,
          description: copy.seoDescription,
          url: `${SITE_ORIGIN}/${lang}/`,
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
          <form className="hero-search" action="/#explore" method="get">
            <Icon name="search" />
            <input
              name="q"
              aria-label={copy.searchButton}
              placeholder={copy.searchPlaceholder}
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
            <p className="eyebrow">UNIVERSITIES</p>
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
