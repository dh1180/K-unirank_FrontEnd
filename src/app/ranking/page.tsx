import { localizedPageMetadata, getRequestLocale, translateServerText, translateServerUniversity } from "@/lib/seo-server";
import { localizePath } from "@/lib/i18n.mjs";
import { DisplayAd } from "@/components/DisplayAd";
import type { Metadata } from "next";
import Link from "next/link";
import { ranking } from "@/lib/api";
import { Notice } from "@/components/Notice";
import { UniversityLogo } from "@/components/UniversityLogo";
import { Icon } from "@/components/Icon";
import { StructuredData } from "@/components/StructuredData";
import { SITE_ORIGIN } from "@/lib/site-policy.mjs";

export async function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata(
    {
      ko: {
        title: "2026 대학 선호도 순위 · 정시 평백·VS 투표 363개 대학",
        description: "2026 정시 평백 초기 레이팅과 사용자 VS 투표 전적을 반영한 전국 363개 대학 선호도 순위입니다.",
        keywords: ["대학 선호도 순위", "대학 순위", "대학 월드컵", "대학 VS 투표", "전국 363개 대학 순위"],
      },
      en: {
        title: "2026 South Korea University Preference Ranking · 363 Universities",
        description: "Student preference rankings across all 363 South Korean universities combining 2026 CSAT baseline ratings and live 1:1 VS voting.",
        keywords: ["Korean university preference ranking", "South Korea university tier list", "363 Korean universities ranking"],
      },
      ja: {
        title: "2026 韓国大学選好度ランキング・全363校VS投票順位",
        description: "2026年定時修能百分位ベースとユーザーVS投票結果を反映した韓国全国363大学の選好度ランキングです。",
        keywords: ["韓国大学 選好度ランキング", "韓国大学 序列", "韓国363大学順位"],
      },
      zh: {
        title: "2026 韩国大学偏好度排名 · 全韩363所高校VS投票总榜",
        description: "结合2026年定时修能百分位初始评分与用户1对1 VS投票记录，呈现韩国363所高校实时偏好度排名。",
        keywords: ["韩国大学偏好度排名", "韩国大学档次排名", "韩国363所大学榜单"],
      },
    },
    "/ranking/",
  );
}
export default async function RankingPage() {
  const [data, locale] = await Promise.all([ranking("overall", 500), getRequestLocale()]);
  return (
    <>
      {data && (
        <StructuredData
          data={{
            "@type": "CollectionPage",
            name: translateServerText("대학 선호도 순위", locale),
            url: `${SITE_ORIGIN}${localizePath("/ranking/", locale)}`,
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
      <section
        className="directory-heading"
        data-ga-view="ranking_view"
        data-ga-param-board="overall"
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
      <DisplayAd />
      <div className="ranking-notice">
        <span className="status-dot" />
        정시 평균 백분위 기반 초기 레이팅(순위 미산출·보류 대학은 기본 1500점)에 현재 사용자 VS 투표 전적을 반영한 Glicko-2 순위입니다.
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
                  {item.match_count.toLocaleString("ko-KR")}번의 선택이 모였어요
                </small>
              </Link>
            ))}
          </div>
          <section className="ranking-panel">
            <div className="ranking-table-heading">
              <h2>전체 선호도 순위 ({data.ranking.length.toLocaleString("ko-KR")}개 대학)</h2>
              <span>정시 평백 가중치 + Glicko-2 Rating</span>
            </div>
            <ol className="ranking-list">
              {data.ranking.map((item) => (
                <li className="ranking-row" key={item.university_id}>
                  <span
                    className={`rank-number ${item.rank <= 3 ? "top" : ""}`}
                  >
                    {item.rank}
                  </span>
                  <UniversityLogo id={item.university_id} name={item.name} />
                  <div>
                    <Link
                      data-ga-event="ranking_university_open"
                      data-ga-param-board="overall"
                      data-ga-param-rank={item.rank}
                      data-ga-param-university={item.name}
                      href={localizePath(`/universities/${item.university_id}/`, locale)}
                    >
                      {item.name}
                    </Link>
                    <small>
                      {item.match_count.toLocaleString("ko-KR")}전 ·{" "}
                      {item.win_count.toLocaleString("ko-KR")}승 ·{" "}
                      {item.loss_count.toLocaleString("ko-KR")}패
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
