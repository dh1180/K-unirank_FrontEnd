import { pageMetadata } from "@/lib/seo.mjs";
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

export const metadata = pageMetadata("전국 363개 대학 찾기 · 지역별 4년제·전문대 입결·정보", "전국 363개 4년제·전문대를 이름과 지역으로 검색하고 2026 입결, 모집요강, 공시 지표를 확인하세요.", "/universities/", ["전국 대학 목록", "지역별 대학 찾기", "4년제 대학", "전문대 목록", "대학 입학처"]);
type Search = { q?: string; region?: string; page?: string };
export default async function UniversitiesPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.slice(0, 100).trim() : "";
  const region =
    typeof params.region === "string" ? params.region.slice(0, 30) : "";
  const page = positivePage(params.page);
  const [data, availableRegions] = await Promise.all([listUniversities(q,page,region),universityRegions()]);
  const regions = [["", "전체"],...regionOptions(availableRegions || [])];
  return (
    <>
      {data && (
        <StructuredData
          data={{
            "@type": "CollectionPage",
            name: "전국 대학 찾기",
            url: `${SITE_ORIGIN}/universities/`,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: data.items.map((row, index) => ({
                "@type": "ListItem",
                position: index + 1,
                item: {
                  "@type": "CollegeOrUniversity",
                  name: row.name,
                  url: `${SITE_ORIGIN}/universities/${row.id}/`,
                },
              })),
            },
          }}
        />
      )}
      <section
        className="directory-heading"
        data-ga-view="university_list_view"
        data-ga-param-query={q}
        data-ga-param-region={region}
      >
        <div>
          <p className="eyebrow">UNIVERSITIES</p>
          <h1>전국 대학 찾기</h1>
          <p>궁금한 대학의 정보와 학과별 입시결과를 한눈에.</p>
        </div>
        <div className="heading-stamp">
          <Icon name="book" size={30} />
          <span>나의 다음 캠퍼스</span>
        </div>
      </section>
      <form
        action="/universities/"
        data-ga-submit="university_search"
        data-ga-search-field="q"
        data-async-scroll="false"
        className="directory-search"
        method="get"
      >
        <Icon name="search" size={22} />
        <input
          id="university-q"
          name="q"
          type="search"
          aria-label="대학명"
          defaultValue={q}
          placeholder="어떤 대학이 궁금하세요?"
          maxLength={100}
        />
        <input type="hidden" name="region" value={region} />
        <button className="button primary" type="submit">
          대학 검색 <Icon name="arrow" size={17} />
        </button>
      </form>
      <div className="region-chips" aria-label="지역 필터">
        {regions.map(([value, label]) => (
          <Link
            key={value}
            scroll={false}
            className={`chip ${value === region ? "active" : ""}`}
            href={`/universities/?${toQuery({ q, region: value })}`}
            aria-current={value === region ? "true" : undefined}
          >
            {label}
          </Link>
        ))}
      </div>
      <DisplayAd />
      {data === null ? (
        <Notice>
          대학 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
        </Notice>
      ) : (
        <>
          <div className="result-toolbar" id="results">
            <p>
              총 <b>{data.totalCount.toLocaleString("ko-KR")}</b>개 대학{" "}
              {q && <span>· “{q}” 검색 결과</span>}
            </p>
            <span className="muted">대학명 가나다순</span>
          </div>
          {data.items.length === 0 ? (
            <div className="empty-state">
              <Icon name="search" size={32} />
              <h2>검색 결과가 없어요</h2>
              <p>대학 이름이나 지역을 다시 확인해 주세요.</p>
              <Link href="/universities/" className="button">
                전체 대학 보기
              </Link>
            </div>
          ) : (
            <div className="school-grid">
              {data.items.map((item) => (
                <Link
                  className="school-card"
                  data-ga-event="university_open"
                  data-ga-param-university={item.name}
                  data-ga-param-region={item.region ?? ""}
                  key={item.id}
                  href={`/universities/${item.id}/`}
                >
                  <UniversityLogo
                    id={item.id}
                    name={item.name}
                    logoPath={item.logoPath}
                  />
                  <div className="school-card-content">
                    <h2>{item.name}</h2>
                    <p>
                      <Icon name="pin" size={14} />
                      {item.region ?? "지역 정보 없음"}
                    </p>
                    <span>대학 정보 · 입시결과</span>
                  </div>
                  <span className="school-arrow">
                    <Icon name="arrow" size={18} />
                  </span>
                </Link>
              ))}
            </div>
          )}
          {data.items.length >= 12 && <DisplayAd />}
          <Pagination
            href="/universities/"
            page={page}
            hasNext={data.hasNext}
            params={{ q, region }}
          />
        </>
      )}
    </>
  );
}
