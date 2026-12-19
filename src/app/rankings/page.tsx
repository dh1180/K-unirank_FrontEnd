import { localizedPageMetadata, getRequestLocale, translateServerText } from "@/lib/seo-server";
import { localizePath } from "@/lib/i18n.mjs";
import type { Metadata } from "next";
import { ExploreTabs } from "@/components/ExploreTabs";
import { DisplayAd } from "@/components/DisplayAd";
import { StructuredData } from "@/components/StructuredData";
import { SITE_ORIGIN } from "@/lib/site-policy.mjs";
import Link from "next/link";
import { rankingCatalog } from "@/lib/rankings";
import { Icon } from "@/components/Icon";
import { IndicatorIcon } from "@/components/IndicatorIcon";
import { RankingSwitcherTabs } from "@/components/RankingSwitcherTabs";
import { Notice } from "@/components/Notice";

export async function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata(
    {
      ko: {
        title: "2026 대학 순위 · 입결·선호도·취업률·등록금·장학금",
        description: "2026 4년제·전문대 입결 순위, 대학 선호도, 취업률·등록금·장학금·기숙사 공시 지표를 비교하세요.",
        keywords: ["2026 대학 순위", "대학 입결 순위", "대학 취업률 순위", "대학 등록금 순위", "대학 장학금 순위"],
      },
      en: {
        title: "2026 South Korea University Rankings · Cutoffs, Employment & Tuition",
        description: "Compare 2026 South Korean university rankings across official admission cutoffs, student preference, employment rate, tuition, and scholarships.",
        keywords: ["2026 South Korea university rankings", "Korean university tuition", "Korea university employment rate", "K-unirank"],
      },
      ja: {
        title: "2026 韓国大学ランキング・入試順位・選好度・就職率・学費",
        description: "2026年韓国4年制・専門大学の入試結果順位、選好度、就職率・学費・奨学金・寮収容率の公式公示指標を比較できます。",
        keywords: ["2026 韓国大学ランキング", "韓国大学 入試順位", "韓国大学 学費ランキング", "韓国大学 就職率"],
      },
      zh: {
        title: "2026 韩国大学综合排名 · 录取线·偏好度·就业率·学费·奖学金",
        description: "对比2026年韩国四年制与专科高校录取线排名、偏好度榜单及就业率、平均学费、奖学金、宿舍容纳率等官方公示指标。",
        keywords: ["2026韩国大学排名", "韩国大学录取排名", "韩国大学就业率排名", "韩国大学学费排名"],
      },
    },
    "/rankings/",
  );
}
export default async function RankingsHub() {
  const [cards, locale] = await Promise.all([rankingCatalog(), getRequestLocale()]);
  const hubUrl = `${SITE_ORIGIN}${localizePath("/rankings/", locale)}`;
  const rankingLinks = [
    { name: translateServerText("입결 순위", locale), url: `${SITE_ORIGIN}${localizePath("/admissions/ranking/", locale)}` },
    { name: translateServerText("대학 선호도 순위", locale), url: `${SITE_ORIGIN}${localizePath("/ranking/", locale)}` },
    ...(cards ?? []).map(({ metric }) => ({
      name: translateServerText(metric.label, locale),
      url: `${SITE_ORIGIN}${localizePath(`/universities/indicators/${metric.slug}/`, locale)}`,
    })),
  ];
  return (
    <>
      <StructuredData
        data={{
          "@type": "CollectionPage",
          name: translateServerText("대학 순위", locale),
          url: hubUrl,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: rankingLinks.map((item, idx) => ({
              "@type": "ListItem",
              position: idx + 1,
              name: item.name,
              url: item.url,
            })),
          },
        }}
      />
      <StructuredData
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: translateServerText("홈", locale), item: `${SITE_ORIGIN}${localizePath("/", locale)}` },
            { "@type": "ListItem", position: 2, name: translateServerText("대학 순위", locale), item: hubUrl },
          ],
        }}
      />
      <ExploreTabs active="rankings" />
      <section className="directory-heading" data-ga-view="ranking_hub_view">
        <div>
          <p className="eyebrow">RANKINGS</p>
          <h1>대학 순위</h1>
          <p>입결, 사용자 선호도와 주요 공시 지표를 기준별로 비교해 보세요.</p>
        </div>
        <span className="heading-stamp">
          <Icon name="chart" size={32} />
          <span>기준을 알면 선택이 보여요</span>
        </span>
      </section>
      <RankingSwitcherTabs activeKey="hub" locale={locale} />
      <div className="section-heading">
        <div>
          <p className="eyebrow">MAIN</p>
          <h2>주요 순위</h2>
        </div>
      </div>
      <div className="ranking-hub-primary">
        <Link
          href={localizePath("/admissions/ranking/", locale)}
          className="hub-main-card"
          data-ga-event="ranking_hub_open"
          data-ga-param-ranking="admissions"
        >
          <span className="hub-icon">
            <Icon name="book" size={26} />
          </span>
          <div>
            <small>입시</small>
            <h2>입결 순위</h2>
            <p>4년제·전문대 수시·정시 공개 입시결과를 비교합니다.</p>
          </div>
          <Icon name="arrow" />
        </Link>
        <Link
          href={localizePath("/ranking/", locale)}
          className="hub-main-card"
          data-ga-event="ranking_hub_open"
          data-ga-param-ranking="preference"
        >
          <span className="hub-icon navy">
            <Icon name="chart" size={26} />
          </span>
          <div>
            <small>선호도</small>
            <h2>대학 선호도 순위</h2>
            <p>사용자 VS 선택으로 만들어지는 대학 선호도입니다.</p>
          </div>
          <Icon name="arrow" />
        </Link>
      </div>
      <div className="section-heading">
        <div>
          <p className="eyebrow">OFFICIAL DATA</p>
          <h2>공시 지표 순위</h2>
          <p>
            취업, 비용, 장학, 생활·교육 환경을 같은 연도 기준으로 살펴보세요.
          </p>
        </div>
      </div>
      {cards ? (
        <div className="indicator-card-grid">
          {cards.map(({ metric, year, universityCount }) => (
            <Link
              key={metric.code}
              className="indicator-card"
              data-ga-event="ranking_hub_open"
              data-ga-param-ranking={metric.code}
              href={`${localizePath(`/universities/indicators/${metric.slug}/`, locale)}${year ? `?year=${year}` : ""}`}
            >
              <div className="indicator-card-top">
                <span className="indicator-card-meta">
                  <IndicatorIcon slug={metric.slug} label={metric.label} size={17} />
                  <span className="badge purple">{metric.category}</span>
                </span>
                <small>{metric.ascending ? "낮은 순" : "높은 순"}</small>
              </div>
              <h3>{metric.label}</h3>
              <p>{metric.description}</p>
              <footer>
                <span>
                  {year
                    ? `${year}년 공시 · ${universityCount}개 대학`
                    : "공개 자료 확인"}
                </span>
                <strong>순위 보기 →</strong>
              </footer>
            </Link>
          ))}
        </div>
      ) : (
        <Notice>공시 지표 목록을 불러오지 못했어요.</Notice>
      )}
      <div className="ranking-more">
        <div className="voting-entry-banner">
          <div>
            <strong>내 선택으로 만드는 대학 선호도</strong>
            <p>두 대학 중 더 선호하는 대학을 골라보세요.</p>
          </div>
          <Link className="button primary" href={localizePath("/vs/", locale)}>
            대학 투표 참여하기 →
          </Link>
        </div>
        <div className="foundation-hub-banner">
          <div>
            <span className="foundation-entry-tag">CORPORATE &amp; MEDICAL</span>
            <strong>대기업 · 의료 · 공기업 재단 대학교 리스트</strong>
            <p>삼성·두산·포스코·한진·HD현대·LG 등 주요 재단 대학의 취업률·장학금·등록금을 한눈에 비교해 보세요.</p>
          </div>
          <Link className="button" href={localizePath("/universities/foundations/", locale)}>
            기업 재단 대학 보기 →
          </Link>
        </div>
      </div>
      <DisplayAd />
    </>
  );
}
