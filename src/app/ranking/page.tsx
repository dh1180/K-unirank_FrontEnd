import { localizedPageMetadata, getRequestLocale, translateServerText, translateServerUniversity } from "@/lib/seo-server";
import { localizePath } from "@/lib/i18n.mjs";
import { DisplayAd } from "@/components/DisplayAd";
import type { Metadata } from "next";
import Link from "next/link";
import { ranking } from "@/lib/api";
import { Notice } from "@/components/Notice";
import { UniversityLogo } from "@/components/UniversityLogo";
import { Icon } from "@/components/Icon";
import { RankingSwitcherTabs } from "@/components/RankingSwitcherTabs";
import { RankingImageExport } from "@/components/RankingImageExport";
import { StructuredData } from "@/components/StructuredData";
import { SITE_ORIGIN } from "@/lib/site-policy.mjs";

export async function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata(
    {
      ko: {
        title: "2026 대학 선호도 순위 · 4년제·전문대 VS 투표 순위",
        description: "2026 정시·수시 공식 입결 다중 시드와 라이벌 VS 투표 전적을 결합한 4년제·전문대 대학 선호도 순위입니다.",
        keywords: ["대학 선호도 순위", "4년제 대학 순위", "대학 월드컵", "대학 VS 투표", "전문대 순위"],
      },
      en: {
        title: "2026 South Korea University Preference Ranking · 4-Year & Colleges",
        description: "Student preference rankings across South Korean 4-year universities, ISTs, and colleges combining 2026 official admission priors and 1:1 VS voting.",
        keywords: ["Korean university preference ranking", "South Korea university tier list", "Korean universities ranking"],
      },
      ja: {
        title: "2026 韓国大学選好度ランキング・4年制・専門大VS投票順位",
        description: "2026年公式入試データ（定時・随時・科学技術院）の初期シードとライバルVS投票結果を反映した韓国大学選好度ランキングです。",
        keywords: ["韓国大学 選好度ランキング", "韓国大学 序列", "韓国4年制大学順位"],
      },
      zh: {
        title: "2026 韩国大学偏好度排名 · 四年制与专科VS投票榜单",
        description: "结合2026年官方录取数据多维初始评分与同梯队1对1 VS投票记录，呈现韩国四年制大学与专科高校偏好度排名。",
        keywords: ["韩国大学偏好度排名", "韩国四年制大学排名", "韩国大学榜单"],
      },
    },
    "/ranking/",
  );
}

type Search = { kind?: string };

export default async function RankingPage({
  searchParams,
}: {
  searchParams?: Promise<Search>;
}) {
  const [rawParams, locale] = await Promise.all([
    searchParams ?? Promise.resolve({} as Search),
    getRequestLocale(),
  ]);
  const kind: "four" | "college" | "all" =
    rawParams.kind === "college"
      ? "college"
      : rawParams.kind === "all"
        ? "all"
        : "four";
  const data = await ranking("overall", 500, kind);
  const baseHref = localizePath("/ranking/", locale);

  return (
    <>
      {data && (
        <StructuredData
          data={{
            "@type": "CollectionPage",
            name: translateServerText("대학 선호도 순위", locale),
            url: `${SITE_ORIGIN}${baseHref}`,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: data.ranking.map((row, index) => ({
                "@type": "ListItem",
                position: index + 1,
                item: {
                  "@type": "CollegeOrUniversity",
                  name: translateServerUniversity(row.name, locale),
                  url: `${SITE_ORIGIN}${localizePath(`/universities/${row.university_id}/`, locale)}`,
                },
              })),
            },
          }}
        />
      )}
      <StructuredData
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: translateServerText("홈", locale), item: `${SITE_ORIGIN}${localizePath("/", locale)}` },
            { "@type": "ListItem", position: 2, name: translateServerText("대학 순위", locale), item: `${SITE_ORIGIN}${localizePath("/rankings/", locale)}` },
            { "@type": "ListItem", position: 3, name: translateServerText("대학 선호도 순위", locale), item: `${SITE_ORIGIN}${baseHref}` },
          ],
        }}
      />
      <section
        className="directory-heading"
        data-ga-view="ranking_view"
        data-ga-param-board="overall"
        data-ga-param-kind={kind}
      >
        <div>
          <p className="eyebrow">COMMUNITY RANKING</p>
          <h1>대학 선호도 순위</h1>
          <p>여러분의 선택으로 만들어지는, 또 하나의 대학 이야기.</p>
        </div>
        <span className="heading-stamp">
          <Icon name="chart" size={32} />
          <span>함께 만드는 순위</span>
        </span>
      </section>
      <RankingSwitcherTabs activeKey="preference" locale={locale} />
      <div className="ranking-filter-bar">
        <nav className="ranking-kind-tabs" aria-label="대학 유형 선택">
          <Link
            scroll={false}
            className={`chip ${kind === "four" ? "active" : ""}`}
            href={baseHref}
          >
            4년제 대학
          </Link>
          <Link
            scroll={false}
            className={`chip ${kind === "college" ? "active" : ""}`}
            href={`${baseHref}?kind=college`}
          >
            전문대
          </Link>
          <Link
            scroll={false}
            className={`chip ${kind === "all" ? "active" : ""}`}
            href={`${baseHref}?kind=all`}
          >
            전체 대학
          </Link>
        </nav>
        <div className="toolbar-right-actions">
          {data && data.ranking.length > 0 && (
            <RankingImageExport
              title={`2026 ${kind === "college" ? "전문대" : kind === "all" ? "전체 대학" : "4년제 대학"} 선호도 순위 TOP 20`}
              subtitle="공식 입결 다중 시드 + 1:1 VS 투표 Glicko-2 Rating"
              rows={data.ranking.slice(0, 20).map((item) => ({
                rank: item.rank,
                name: item.name,
                subLabel: item.category_badge ?? "",
                valueText: `${item.rating.toFixed(1)}점`,
              }))}
            />
          )}
          <Link className="button primary" href={localizePath("/vs/", locale)}>
            VS 투표 참여하기 →
          </Link>
        </div>
      </div>
      <DisplayAd />
      <div className="ranking-notice">
        <span className="status-dot" />
        정시 백분위·수시 교과·이공계특성화 입결 기반 다중 시드에 동일 티어 라이벌 VS 투표 전적을 반영한 Glicko-2 순위입니다.
      </div>
      {!data ? (
        <Notice>잠시 순위를 불러오지 못했어요.</Notice>
      ) : !data.ranking.length ? (
        <Notice>아직 표시할 순위가 없어요.</Notice>
      ) : (
        <>
          <div className="podium-grid">
            {data.ranking.slice(0, 3).map((item) => (
              <Link
                className={`podium-card podium-${item.rank}`}
                data-ga-event="ranking_university_open"
                data-ga-param-board="overall"
                data-ga-param-rank={item.rank}
                data-ga-param-university={item.name}
                href={localizePath(`/universities/${item.university_id}/`, locale)}
                key={item.university_id}
              >
                <span className="podium-rank">
                  0{item.rank}{" "}
                  <span>{item.rank === 1 ? "TOP CHOICE" : "MOST LOVED"}</span>
                </span>
                <UniversityLogo
                  id={item.university_id}
                  name={item.name}
                  size="large"
                />
                <h2>{item.name}</h2>
                <p>
                  <b>
                    {item.rating.toLocaleString("ko-KR", {
                      maximumFractionDigits: 2,
                    })}
                  </b>{" "}
                  <span>점</span>
                </p>
                <small>
                  {translateServerText(`${item.match_count.toLocaleString("ko-KR")}번의 선택이 모였어요`, locale)}
                </small>
              </Link>
            ))}
          </div>
          <section className="ranking-panel">
            <div className="ranking-table-heading">
              <h2>
                {translateServerText(
                  kind === "four"
                    ? `4년제 선호도 순위 (${data.ranking.length.toLocaleString("ko-KR")}개 대학)`
                    : kind === "college"
                      ? `전문대 선호도 순위 (${data.ranking.length.toLocaleString("ko-KR")}개 대학)`
                      : `전체 선호도 순위 (${data.ranking.length.toLocaleString("ko-KR")}개 대학)`,
                  locale,
                )}
              </h2>
              <span>{translateServerText("공식 입결 다중 시드 + Glicko-2 Rating", locale)}</span>
            </div>
            <ol className="ranking-list">
              {data.ranking.map((item) => (
                <li className="ranking-row" key={item.university_id}>
                  <span
                    className={`rank-number ${item.rank <= 3 ? `top rank-${item.rank}` : ""}`}
                  >
                    {item.rank}
                  </span>
                  <UniversityLogo id={item.university_id} name={translateServerUniversity(item.name, locale)} />
                  <div>
                    <div className="ranking-row-title">
                      <Link
                        data-ga-event="ranking_university_open"
                        data-ga-param-board="overall"
                        data-ga-param-rank={item.rank}
                        data-ga-param-university={item.name}
                        href={localizePath(`/universities/${item.university_id}/`, locale)}
                      >
                        {translateServerUniversity(item.name, locale)}
                      </Link>
                      {item.category_badge && item.category_badge !== "4년제" && (
                        <span className="ranking-category-badge">
                          {translateServerText(item.category_badge, locale)}
                        </span>
                      )}
                    </div>
                    <small>
                      {translateServerText(
                        `${item.match_count.toLocaleString("ko-KR")}전 · ${item.win_count.toLocaleString("ko-KR")}승 · ${item.loss_count.toLocaleString("ko-KR")}패`,
                        locale,
                      )}
                    </small>
                  </div>
                  <span className="rank-rating">
                    {item.rating.toFixed(2)}
                    <small>Rating</small>
                  </span>
                </li>
              ))}
            </ol>
          </section>
          {data.ranking.length >= 12 && <DisplayAd />}
        </>
      )}
    </>
  );
}
