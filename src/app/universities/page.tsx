import { localizedPageMetadata, getRequestLocale, translateServerText, translateServerUniversity } from "@/lib/seo-server";
import { localizePath } from "@/lib/i18n.mjs";
import { regionOptions } from "@/lib/regions.mjs";
import { DisplayAd } from "@/components/DisplayAd";
import { StructuredData } from "@/components/StructuredData";
import { SITE_ORIGIN } from "@/lib/site-policy.mjs";
import type { Metadata } from "next";
import Link from "next/link";
import { listUniversities, universityRegions } from "@/lib/api";
import { positivePage, toQuery } from "@/lib/query.mjs";
import { Notice } from "@/components/Notice";
import { Pagination } from "@/components/Pagination";
import { UniversityLogo } from "@/components/UniversityLogo";
import { Icon } from "@/components/Icon";

export async function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata(
    {
      ko: {
        title: "전국 대학 찾기 · 지역별 4년제·전문대 입결·정보",
        description: "전국 4년제·전문대를 이름과 지역으로 검색하고 2026 입결, 모집요강, 공시 지표를 확인하세요.",
        keywords: ["전국 대학 목록", "지역별 대학 찾기", "4년제 대학", "전문대 목록", "대학 입학처"],
      },
      en: {
        title: "South Korean Universities Directory · Rankings & Cutoffs",
        description: "Browse South Korean 4-year universities and colleges by name and region with 2026 admission cutoffs, tuition, and official links.",
        keywords: ["South Korea universities list", "Korean university directory", "study in Korea universities", "Korea colleges"],
      },
      ja: {
        title: "韓国の大学一覧・地域別4年制・専門大学の入試結果・情報",
        description: "韓国全国の4年制・専門大学を大学名・地域別に検索し、2026年入試結果・募集要項・学費・就職率を確認できます。",
        keywords: ["韓国大学一覧", "韓国 4年制大学", "韓国 専門大学", "韓国留学 大学検索"],
      },
      zh: {
        title: "韩国大学名录 · 按地区查询四年制与专科录取线",
        description: "按名称与地区检索韩国四年制大学及专科院校，查询2026年官方录取分数线、招生简章、学费与就业率。",
        keywords: ["韩国大学名录", "韩国大学列表", "韩国四年制大学", "韩国留学高校查询"],
      },
    },
    "/universities/",
  );
}
type Search = { q?: string; region?: string; page?: string };
export default async function UniversitiesPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const [params, locale] = await Promise.all([searchParams, getRequestLocale()]);
  const q = typeof params.q === "string" ? params.q.slice(0, 100).trim() : "";
  const region =
    typeof params.region === "string" ? params.region.slice(0, 30) : "";
  const page = positivePage(params.page);
  const [data, availableRegions] = await Promise.all([listUniversities(q,page,region),universityRegions()]);
  const regions = [["", "전체"],...regionOptions(availableRegions || [])];
  const baseHref = localizePath("/universities/", locale);
  const t = (text: string) => translateServerText(text, locale);
  return (
    <>
      {data && (
        <StructuredData
          data={{
            "@type": "CollectionPage",
            name: t("전국 대학 찾기"),
            url: `${SITE_ORIGIN}${baseHref}`,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: data.items.map((row, index) => ({
                "@type": "ListItem",
                position: data.page * data.size + index + 1,
                item: {
                  "@type": "CollegeOrUniversity",
                  name: translateServerUniversity(row.name, locale),
                  url: `${SITE_ORIGIN}${localizePath(`/universities/${row.id}/`, locale)}`,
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
            { "@type": "ListItem", position: 1, name: t("홈"), item: `${SITE_ORIGIN}${localizePath("/", locale)}` },
            { "@type": "ListItem", position: 2, name: t("전국 대학 찾기"), item: `${SITE_ORIGIN}${baseHref}` },
          ],
        }}
      />
      <section
        className="directory-heading"
        data-ga-view="university_list_view"
        data-ga-param-query={q}
        data-ga-param-region={region}
      >
        <div>
          <p className="eyebrow">UNIVERSITIES</p>
          <h1>{t("전국 대학 찾기")}</h1>
          <p>{t("궁금한 대학의 정보와 학과별 입시결과를 한눈에.")}</p>
        </div>
        <Link
          prefetch={false}
          className="button soft-blue directory-foundations"
          href={localizePath("/universities/foundations/", locale)}
        >
          {t("기업 재단 대학 보기")} <Icon name="arrow" size={16} />
        </Link>
      </section>
      <section className="explorer-panel univ-directory-panel" aria-label={t("대학 검색 및 지역 필터")}>
        <form
          action={baseHref}
          data-ga-submit="university_search"
          data-ga-search-field="q"
          data-async-scroll="false"
          className="directory-search"
          method="get"
        >
          <Icon name="search" size={20} />
          <input
            id="university-q"
            name="q"
            type="search"
            aria-label={t("대학명")}
            defaultValue={q}
            placeholder={t("어떤 대학이 궁금하세요?")}
            maxLength={100}
          />
          <input type="hidden" name="region" value={region} />
          <button className="button primary" type="submit">
            {t("대학 검색")} <Icon name="arrow" size={17} />
          </button>
        </form>
        <div className="region-chips" aria-label={t("지역 필터")}>
          {regions.map(([value, label]) => (
            <Link
              key={value}
              scroll={false}
              className={`chip ${value === region ? "active" : ""}`}
              prefetch={false}
              href={`${baseHref}?${toQuery({ q, region: value })}`}
              aria-current={value === region ? "true" : undefined}
            >
              {t(label)}
            </Link>
          ))}
        </div>
      </section>
      {/^경찰대(학)?$/.test(q) && (
        <Notice>경찰대학은 별도 전형을 운영합니다. 2026학년도 최종 합격자는 일반 44명, 농어촌 3명, 한마음무궁화 3명입니다.{" "}
          <a className="text-link" href="https://www.police.ac.kr/" target="_blank" rel="noreferrer">경찰대학 입학 안내 ↗</a>
        </Notice>
      )}
      {/^강원관광(대|대학교)?$/.test(q) && <Notice>강원관광대학교는 2024년 폐교했습니다.</Notice>}
      {data === null ? (
        <Notice>
          {t("대학 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.")}
        </Notice>
      ) : (
        <>
          <div className="result-toolbar" id="results">
            <p>
              {locale === "ko" ? (
                <>총 <b>{data.totalCount.toLocaleString("ko-KR")}</b>개 대학</>
              ) : (
                <><b>{data.totalCount.toLocaleString("en-US")}</b> {t("대학")}</>
              )}{" "}
              {q && <span>· “{q}”</span>}
            </p>
            <span className="muted">{t("대학명 가나다순")}</span>
          </div>
          {data.items.length === 0 ? (
            <div className="empty-state">
              <Icon name="search" size={32} />
              <h2>{t("검색 결과가 없어요")}</h2>
              <p>{t("대학 이름이나 지역을 다시 확인해 주세요.")}</p>
              <Link href={baseHref} className="button">
                {t("전체 대학 보기")}
              </Link>
            </div>
          ) : (
            <div className="school-grid">
              {data.items.map((item) => {
                const uName = translateServerUniversity(item.name, locale);
                return (
                  <article key={item.id} className="school-card">
                    <Link
                      prefetch={false}
                      className="school-overview"
                      data-ga-event="university_open"
                      data-ga-param-university={item.name}
                      data-ga-param-region={item.region ?? ""}
                      title={t("대학 정보 · 입시결과")}
                      href={localizePath(`/universities/${item.id}/`, locale)}
                    >
                      <UniversityLogo
                        id={item.id}
                        name={uName}
                        logoPath={item.logoPath}
                      />
                      <div className="school-card-content">
                        <h2>{uName}</h2>
                        <p>
                          <Icon name="pin" size={14} />
                          {t(item.region ?? "지역 정보 없음")}
                        </p>
                      </div>
                      <span className="school-arrow">
                        <Icon name="arrow" size={18} />
                      </span>
                    </Link>
                    <Link
                      prefetch={false}
                      className="school-results"
                      href={localizePath(`/admissions/university/${item.id}/`, locale)}
                      aria-label={uName + " " + t("학과별 입시결과")}
                    >
                      {t("학과별 입시결과")} <Icon name="arrow" size={15} />
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
          <Pagination
            href={baseHref}
            page={page}
            hasNext={data.hasNext}
            params={{ q, region }}
            locale={locale}
          />
          <DisplayAd />
        </>
      )}
    </>
  );
}
