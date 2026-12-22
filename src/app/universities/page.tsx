import { localizedPageMetadata, getRequestLocale, translateServerText, translateServerUniversity } from "@/lib/seo-server";
import { localizePath } from "@/lib/i18n.mjs";
import { regionOptions } from "@/lib/regions.mjs";
import { DisplayAd } from "@/components/DisplayAd";
import { StructuredData } from "@/components/StructuredData";
import { SITE_ORIGIN } from "@/lib/site-policy.mjs";
import type { Metadata } from "next";
import Link from "next/link";
import { listUniversities, universityRegions } from "@/lib/api";
import { positivePage } from "@/lib/query.mjs";
import { Notice } from "@/components/Notice";
import { Pagination } from "@/components/Pagination";
import { SelectionBar } from "@/components/SchoolActions";
import { directoryIndex, employmentIndex, filterSchools, type Filters } from "@/lib/directory";
import { parseSchoolIds } from "@/lib/school-selection";
import { memberRead } from "@/lib/member-server";
import { DirectoryFilters, DirectoryTabs } from "./DirectoryControls";
import { DirectoryCard } from "./DirectoryCard";
import { CompareSchools } from "./CompareSchools";
import "./catalog.css";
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

type Search = Partial<Record<keyof Filters | "view" | "page" | "ids", string>>;
const labels = {
  ko: ["로그인하고 관심 대학 보기", "등록한 관심 대학이 없어요.", "현재는 대학명과 지역으로만 검색할 수 있어요.", "학교 분류"],
  en: ["Sign in to see favorites", "No saved universities yet.", "Only name and region search is available.", "School types"],
  ja: ["ログインして見る", "お気に入りはまだありません。", "現在は大学名と地域でのみ検索できます。", "大学区分"],
  zh: ["登录查看收藏", "还没有收藏大学。", "暂时只能按校名和地区搜索。", "大学分类"],
};

async function favoriteIds() {
  const response = await memberRead("/api/v1/member/favorites/universities");
  if (response?.status === 401) return "login";
  if (!response?.ok) return "error";
  const saved = await response.json().catch(() => null);
  return Array.isArray(saved) ? new Set<number>(saved.map(school => school.id)) : "error";
}

export default async function UniversitiesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const [params, locale] = await Promise.all([searchParams, getRequestLocale()]);
  const input = (key: keyof Search) => typeof params[key] === "string" ? params[key].slice(0, 100).trim() : "";
  const option = (key: keyof Search, valid: string[]) => valid.includes(input(key)) ? input(key) : "";
  const view = option("view", ["favorites", "compare"]);
  const compare = view === "compare";
  const page = positivePage(params.page);
  const q = compare ? "" : input("q");
  const region = input("region");
  const [index, rates, favorites] = await Promise.all([
    directoryIndex(q), employmentIndex(), view === "favorites" ? favoriteIds() : null,
  ]);
  const limited = !index.size;
  const [fallback, fallbackRegions] = limited && !view
    ? await Promise.all([listUniversities(q, page, region), universityRegions()]) : [null, null];
  const schools = [...index.values()];
  const filters = {
    q, region,
    owner: option("owner", ["국립", "공립", "사립"]),
    kind: option("kind", ["four", "college"]),
    sort: option("sort", rates.size ? ["units", "jobs"] : ["units"]),
  };
  const regions = regionOptions(fallbackRegions ?? schools.map(s => s.region || "").filter(Boolean).sort((a,b) => a.localeCompare(b, "ko")));
  const visible = favorites instanceof Set ? schools.filter(s => favorites.has(s.id)) : schools;
  const matched = compare ? [] : filterSchools(visible, filters, rates);
  const size = 21;
  const data = limited ? fallback : {
    page, size, totalCount: matched.length, hasNext: (page + 1) * size < matched.length,
    items: matched.slice(page * size, (page + 1) * size),
  };
  const baseHref = localizePath("/universities/", locale);
  const t = (text: string) => translateServerText(text, locale);
  const [login, noFavorites, fallbackMessage, classification] = labels[locale];
  const selected = parseSchoolIds(input("ids")).flatMap(id => index.get(id) ?? []);
  const withCareer = schools.some(s => s.careerGroup);
  return (
    <div className="ku-directory">
      {data && !view && (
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
          className="button soft-blue directory-foundations"
          href={localizePath("/universities/foundations/", locale)}
        >
          {t("기업 재단 대학 보기")} <Icon name="arrow" size={16} />
        </Link>
      </section>
      <DirectoryTabs view={view} locale={locale}/>
      {favorites === "login" ? (
        <div className="empty-state">
          <Link className="button primary" href={"/login/?next=" + encodeURIComponent(baseHref + "?view=favorites")}>{login}</Link>
        </div>
      ) : favorites === "error" || !data ? (
        <Notice>{t("대학 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.")}</Notice>
      ) : compare ? (
        <CompareSchools schools={selected} rates={rates} locale={locale}/>
      ) : (
        <>
          <DirectoryFilters key={JSON.stringify([filters, view])} locale={locale} view={view}
            filters={filters} withRates={!!rates.size} limited={limited}
            regions={regions.map(([value,label]) => [value, t(label)])}/>
          {limited && <Notice>{fallbackMessage}</Notice>}
          {/^경찰대(학)?$/.test(q) && (
            <Notice>경찰대학은 별도 전형을 운영합니다. 2026학년도 최종 합격자는 일반 44명, 농어촌 3명, 한마음무궁화 3명입니다.{" "}
              <a className="text-link" href="https://www.police.ac.kr/" target="_blank" rel="noreferrer">경찰대학 입학 안내 ↗</a>
            </Notice>
          )}
          {/^강원관광(대|대학교)?$/.test(q) && <Notice>강원관광대학교는 2024년 폐교했습니다.</Notice>}
          <div className="ku-school-count" id="results">
            <p>{locale === "ko" ? <>총 <b>{data.totalCount.toLocaleString("ko-KR")}</b>개 대학</>
              : <><b>{data.totalCount.toLocaleString("en-US")}</b> {t("대학")}</>}</p>
            {Object.values(filters).some(Boolean) && <Link scroll={false} href={baseHref + (view ? "?view=" + view : "")}>{t("초기화")}</Link>}
          </div>
          {!data.items.length ? (
            <div className="empty-state">
              <Icon name="search" size={32} />
              <h2>{favorites instanceof Set && !favorites.size ? noFavorites : t("검색 결과가 없어요")}</h2>
              <Link href={baseHref} className="button">{t("전체 대학 보기")}</Link>
            </div>
          ) : (
            <div className="school-grid">
              {data.items.map(item => <DirectoryCard key={item.id} item={item} locale={locale}
                rate={rates.get(item.id)} ratesAvailable={!!rates.size}/>)}
            </div>
          )}
          {(page > 0 || data.hasNext) && <Pagination href={baseHref} page={page} hasNext={data.hasNext}
            params={{ ...filters, view }} locale={locale}/>}
          {withCareer && <p className="ku-school-credit">{classification} · <a href="https://www.career.go.kr/" target="_blank" rel="noreferrer">커리어넷 ↗</a></p>}
          <SelectionBar locale={locale}/>
          <DisplayAd />
        </>
      )}
    </div>
  );
}
