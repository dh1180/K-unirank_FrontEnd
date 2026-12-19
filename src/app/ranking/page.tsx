import { localizedPageMetadata, getRequestLocale, translateServerText, translateServerUniversity } from "@/lib/seo-server";
import { localizePath } from "@/lib/i18n.mjs";
import { DisplayAd } from "@/components/DisplayAd";
import type { Metadata } from "next";
import Link from "next/link";
import { ranking } from "@/lib/api";
import { Notice } from "@/components/Notice";
import { UniversityLogo } from "@/components/UniversityLogo";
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

  const copy = {
    ko: { kinds: ["4년제", "전문대", "전체"], vote: "투표 참여", save: "이미지 저장", total: "개 대학", method: "산정 기준", about: "정시 백분위, 수시 교과, 이공계특성화 대학의 입결로 초기 점수를 정하고, 비슷한 점수대 대학 간 투표 결과를 Glicko-2 방식으로 반영합니다." },
    en: { kinds: ["4-year", "College", "All"], vote: "Vote", save: "Save image", total: " schools", method: "Method", about: "Starting scores use admissions percentiles, school grades and specialized science and technology admissions. Glicko-2 updates the scores using votes between similarly rated schools." },
    ja: { kinds: ["4年制", "専門大", "すべて"], vote: "投票する", save: "画像保存", total: "校", method: "算出基準", about: "定時・随時入試や科学技術系大学の入試結果を初期値とし、同水準の大学間の投票結果をGlicko-2で反映しています。" },
    zh: { kinds: ["四年制", "专科", "全部"], vote: "参与投票", save: "保存图片", total: "所大学", method: "排名依据", about: "根据定期招生百分位、随时招生校内成绩和理工特色大学的录取结果设置初始分，使用 Glicko-2 算法计入水平相近的大学之间的投票结果。" },
  }[locale];
  const score = (rating: number) => rating.toLocaleString("ko-KR", {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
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
            { "@type": "ListItem", position: 2, name: translateServerText("대학 순위", locale), item: `${SITE_ORIGIN}${localizePath("/admissions/ranking/", locale)}` },
            { "@type": "ListItem", position: 3, name: translateServerText("대학 선호도 순위", locale), item: `${SITE_ORIGIN}${baseHref}` },
          ],
        }}
      />
      <section
        className="rank-page-header"
        data-ga-view="ranking_view"
        data-ga-param-board="overall"
        data-ga-param-kind={kind}
      >
        <RankingSwitcherTabs activeKey="preference" locale={locale} />
      </section>
      <div className="ranking-filter-bar">
        <nav className="ranking-kind-tabs" aria-label={translateServerText("대학 유형", locale)}>
          {(["four", "college", "all"] as const).map((key, index) => (
            <Link
              key={key}
              scroll={false}
              className={kind === key ? "chip active" : "chip"}
              aria-current={kind === key ? "page" : undefined}
              href={key === "four" ? baseHref : `${baseHref}?kind=${key}`}
            >
              {copy.kinds[index]}
            </Link>
          ))}
        </nav>
        <Link className="button primary" href={localizePath("/vs/", locale)}>
          {copy.vote} →
        </Link>
      </div>
      {!data ? (
        <Notice>잠시 순위를 불러오지 못했어요.</Notice>
      ) : !data.ranking.length ? (
        <Notice>아직 표시할 순위가 없어요.</Notice>
      ) : (
        <>
          <div className="rank-summary">
            <div className="rank-count">
              <span><b>{data.ranking.length.toLocaleString("ko-KR")}</b>{copy.total}</span>
            </div>
            <div className="rank-tools">
              <button className="rank-help" type="button" popoverTarget="preference-guide">{copy.method}</button>
              <RankingImageExport
                buttonLabel={copy.save}
                title={`2026 ${kind === "college" ? "전문대" : kind === "all" ? "전체 대학" : "4년제 대학"} 선호도 순위 TOP 20`}
                subtitle="공식 입결 다중 시드 + 1:1 VS 투표 Glicko-2 Rating"
                rows={data.ranking.slice(0, 20).map((item) => ({
                  rank: item.rank,
                  name: item.name,
                  subLabel: item.category_badge ?? "",
                  valueText: `${item.rating.toFixed(1)}점`,
                }))}
              />
            </div>
          </div>
          <section className="rank-guide" id="preference-guide" popover="auto" aria-labelledby="preference-guide-title">
            <header>
              <h2 id="preference-guide-title">{copy.method}</h2>
              <button type="button" popoverTarget="preference-guide" popoverTargetAction="hide" aria-label={translateServerText("닫기", locale)}>×</button>
            </header>
            <p>{copy.about}</p>
          </section>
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
                <span className="podium-rank">{item.rank}</span>
                <UniversityLogo
                  id={item.university_id}
                  name={translateServerUniversity(item.name, locale)}
                  size="large"
                />
                <h2>{translateServerUniversity(item.name, locale)}</h2>
                <p>
                  <b>{score(item.rating)}</b>{" "}
                  <span>{translateServerText("점", locale)}</span>
                </p>
                <small>
                  {item.category_badge && item.category_badge !== "4년제" && translateServerText(item.category_badge, locale) + " · "}
                  {translateServerText(
                    `${item.match_count.toLocaleString("ko-KR")}전 · ${item.win_count.toLocaleString("ko-KR")}승 · ${item.loss_count.toLocaleString("ko-KR")}패`,
                    locale,
                  )}
                </small>
              </Link>
            ))}
          </div>
          <DisplayAd />
          {data.ranking.length > 3 && (
            <ol start={4} className="ranking-list ranking-panel">
              {data.ranking.slice(3).map((item) => (
                <li className="ranking-row" key={item.university_id}>
                  <span className="rank-number">{item.rank}</span>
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
                    {score(item.rating)} <small>{translateServerText("점", locale)}</small>
                  </span>
                </li>
              ))}
            </ol>
          )}
          {data.ranking.length >= 12 && <DisplayAd />}
        </>
      )}
    </>
  );
}
