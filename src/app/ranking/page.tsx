import { localizedPageMetadata, getRequestLocale, translateServerText, translateServerUniversity } from "@/lib/seo-server";
import { localizePath } from "@/lib/i18n.mjs";
import { DisplayAd } from "@/components/DisplayAd";
import type { Metadata } from "next";
import Link from "next/link";
import { ranking } from "@/lib/api";
import { directoryIndex } from "@/lib/directory";
import { PreferenceBoard } from "./PreferenceBoard";
import { Notice } from "@/components/Notice";
import { UniversityLogo } from "@/components/UniversityLogo";
import { RankingSwitcherTabs } from "@/components/RankingSwitcherTabs";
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

type Search = { kind?: string; show?: string };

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
  const [data, schools] = await Promise.all([
    ranking("overall", 500, kind),
    directoryIndex().catch(() => null),
  ]);
  const show = typeof rawParams.show === "string" && /^\d{1,3}$/.test(rawParams.show)
    ? Math.min(500, Math.max(40, Number(rawParams.show))) : 40;
  const visible = data?.ranking.slice(0, show) ?? [];
  const t = (s: string) => translateServerText(s, locale);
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
              itemListElement: visible.map((row, index) => ({
                "@type": "ListItem",
                position: row.rank ?? index + 1,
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
        <nav className="ranking-kind-tabs" aria-label={t("대학 유형")}>
          <Link
            scroll={false}
            className={`chip ${kind === "four" ? "active" : ""}`}
            aria-current={kind === "four" ? "page" : undefined}
            href={baseHref}
          >
            {t("4년제 대학")}
          </Link>
          <Link
            scroll={false}
            className={`chip ${kind === "college" ? "active" : ""}`}
            aria-current={kind === "college" ? "page" : undefined}
            href={`${baseHref}?kind=college`}
          >
            {t("전문대")}
          </Link>
          <Link
            scroll={false}
            className={`chip ${kind === "all" ? "active" : ""}`}
            aria-current={kind === "all" ? "page" : undefined}
            href={`${baseHref}?kind=all`}
          >
            {t("전체 대학")}
          </Link>
        </nav>
        <div className="toolbar-right-actions">
          <Link className="button primary" href={localizePath("/vs/", locale)}>
            {t("VS 투표 참여하기")} →
          </Link>
        </div>
      </div>
      <div className="ranking-notice">
        <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="10" cy="10" r="8" /><path d="M10 9v5m0-9v2"/>
        </svg>
        {t("정시 백분위·수시 교과·이공계특성화 입결 기반 다중 시드에 동일 티어 라이벌 VS 투표 전적을 반영한 Glicko-2 순위입니다.")}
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
                prefetch={false}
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
                  <b>
                    {item.rating.toLocaleString("ko-KR", {
                      minimumFractionDigits: 2, maximumFractionDigits: 2,
                    })}
                  </b>{" "}
                  <span>{t("점")}</span>
                </p>
                <small>
                  {translateServerText(`${item.match_count.toLocaleString("ko-KR")}번의 선택이 모였어요`, locale)}
                </small>
              </Link>
            ))}
          </div>
          <DisplayAd />
          <PreferenceBoard
            title={t(`${kind === "four" ? "4년제" : kind === "college" ? "전문대" : "전체"} 선호도 순위 (${data.ranking.length.toLocaleString("ko-KR")}개 대학)`)}
            slug="overall"
            ranking={visible}
            locale={locale}
            schools={schools}
            nextHref={show < data.ranking.length ? `${baseHref}?kind=${kind}&show=${Math.min(500, show + 40)}` : undefined}
          />
          {data.ranking.length >= 12 && <DisplayAd />}
        </>
      )}
    </>
  );
}
