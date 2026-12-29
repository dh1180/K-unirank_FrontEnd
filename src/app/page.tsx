import { pageMetadata } from "@/lib/seo.mjs";
import { ExploreTabs } from "@/components/ExploreTabs";
import { AssemblyNotice } from "@/components/AssemblyNotice";
import { DisplayAd } from "@/components/DisplayAd";
import Link from "next/link";
import { searchAdmissions, listUniversities } from "@/lib/api";
import { admissionYear, positivePage, toQuery } from "@/lib/query.mjs";
import { Icon } from "@/components/Icon";
import { SearchBox } from "@/components/SearchBox";
import { AdmissionsTable } from "@/components/AdmissionsTable";
import { Pagination } from "@/components/Pagination";
import { UniversityLogo } from "@/components/UniversityLogo";
import { AdmissionTools } from "@/components/AdmissionTools";
import { StructuredData } from "@/components/StructuredData";
import { SITE_ORIGIN } from "@/lib/site-policy.mjs";

type Search = {
  q?: string;
  kind?: string;
  phase?: string;
  track?: string;
  year?: string;
  page?: string;
  metrics?: string;
};
export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const raw = await searchParams;
  const q = typeof raw.q === "string" ? raw.q.slice(0, 100) : "";
  const kind = ["four", "college"].includes(raw.kind ?? "") ? raw.kind! : "";
  const phase = ["SUSI", "JEONGSI"].includes(raw.phase ?? "") ? raw.phase! : "";
  const track = ["student", "holistic", "csat", "essay", "practical"].includes(
    raw.track ?? "",
  )
    ? raw.track!
    : "";
  const page = positivePage(raw.page);
  const metrics = raw.metrics === "all" ? "all" : "public";
  const year = admissionYear(raw.year);
  const filters = { q, kind, phase, track, metrics, year };
  const [data, totals, universities] = await Promise.all([
    searchAdmissions({ ...filters, page, size: 20 }),
    searchAdmissions({ year, metrics: "all", size: 1 }),
    listUniversities("", 0),
  ]);
  const [unfiltered,matchingSchools] = data?.totalCount===0
    ? await Promise.all([
        metrics==="public" ? searchAdmissions({...filters,metrics:"all",page:0,size:1}) : null,
        q.trim() ? listUniversities(q,0) : null,
      ]) : [null,null];
  return (
    <>
      <StructuredData
        data={{
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: `${year} 대학 입결 데이터 출처는 어디인가요?`,
              acceptedAnswer: {
                "@type": "Answer",
                text: "어디가(대입정보포털 ADIGA), 전문대학포털(프로칼리지), 대학알리미 및 각 대학 입학처 공식 공개 입시결과를 바탕으로 집계합니다.",
              },
            },
            {
              "@type": "Question",
              name: "수시·정시 50% 컷과 70% 컷의 차이는 무엇인가요?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "50% 컷은 최종 등록자 중 상위 50%(중앙값)의 성적이며, 70% 컷은 상위 70% 위치의 성적으로 안정 지원 기준을 가늠할 때 주로 활용합니다.",
              },
            },
            {
              "@type": "Question",
              name: "일부 대학 입결 순위가 '—'(보류)로 표시되는 이유는 무엇인가요?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "소수 과목(상위 12과목 이하)이나 수능 2~3개 영역만 선택 반영하는 대학은 전과목·4영역 반영 대학과 동일 선상 비교 시 점수가 과대 산출되므로 순위를 보류하고 공식 근거와 원본 입결만 공개합니다.",
              },
            },
            {
              "@type": "Question",
              name: "내신 등급으로 갈 수 있는 대학은 어떻게 찾나요?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "상단 '내 점수' 메뉴에서 9등급제 내신 평균을 입력하면 2026 수시 학생부교과·종합 공개 50%·70% 컷과 비교해 지원 가능한 전국 대학·학과를 바로 확인할 수 있습니다.",
              },
            },
          ],
        }}
      />
      <StructuredData
        data={{
          "@type": "CollectionPage",
          name: `${year} 대학·학과 입결 찾기`,
          url: SITE_ORIGIN,
        }}
      />
      <StructuredData
        data={{
          "@type": "WebSite",
          name: "K-unirank",
          url: SITE_ORIGIN,
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${SITE_ORIGIN}/?q={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
          },
        }}
      />
      <ExploreTabs active="admissions" />
      <section className="ku-hero" aria-labelledby="ku-title">
        <div className="ku-intro">
          <p className="ku-edition">
            <strong>{year}학년도</strong>
            {year === 2026 && <span>전국 {universities?.totalCount.toLocaleString("ko-KR") ?? "—"}개 대학</span>}
            <span>입결 {totals?.totalCount.toLocaleString("ko-KR") ?? "—"}건</span>
          </p>
          <h1 id="ku-title">대학·학과 <em>입결 찾기</em></h1>
          <form role="search" data-ga-submit="home_admission_search" data-ga-search-field="q"
            className="ku-search" action="/#explore" method="get">
            {Object.entries({ kind, phase, track, metrics, year }).map(([name, value]) =>
              <input key={name} type="hidden" name={name} value={value} />
            )}
          <SearchBox>
            <input type="search" name="q" aria-label="대학·학과·전형 검색" maxLength={100}
              placeholder="대학명, 학과명, 전형 검색" key={q} defaultValue={q} />
          </SearchBox>
          </form>
        </div>
      </section>
      {!Object.keys(raw).length && <AssemblyNotice />}
      <DisplayAd variant="horizontal" />
      <section
        className="explorer"
        id="explore"
        data-ga-view="admission_overview_view"
        data-ga-param-year={year}
      >
        <AdmissionTools filters={filters} total={data?.totalCount} />
        {data ? (
          data.items.length ? (
            <>
              <AdmissionsTable items={data.items} showAll={metrics==="all"} />
              <Pagination
                href="/"
                page={page}
                hasNext={data.hasNext}
                params={filters}
              />
            </>
          ) : (
            <div className="empty-state">
              <Icon name="search" size={32} />
              <h3>조건에 맞는 입결이 없어요</h3>
              {unfiltered && unfiltered.totalCount>0 ?
                <Link className="text-link" href={`/?${toQuery({...filters,metrics:"all"})}#explore`}>
                  성적 미공개 전형 포함 {unfiltered.totalCount.toLocaleString("ko-KR")}건 보기 →
                </Link> : <p>검색어를 줄이거나 필터를 변경해 보세요.</p>}
              {matchingSchools?.items.slice(0,4).map(school=>
                <p key={school.id}><Link className="text-link" href={`/admissions/university/${school.id}/?metrics=all&year=${year}`}>
                  {school.name} 입결·입학처 확인 →
                </Link></p>)} 
              <Link className="button" href={`/?year=${year}#explore`}>
                전체 결과 보기
              </Link>
            </div>
          )
        ) : (
          <div className="notice">
            잠시 데이터를 불러오지 못했어요. 잠시 후 다시 확인해 주세요.
          </div>
        )}
      </section>
      <section className="discover-universities">
        <div className="section-heading">
          <div>
            <h2>대학 둘러보기</h2>
            <p>대학별 학과와 공시 지표, 입시결과를 확인하세요.</p>
          </div>
          <Link className="text-link" href="/universities/">
            전체 대학 보기 <Icon name="arrow" size={17} />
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
              <strong>{u.name}</strong>
              <small>{u.region}</small>
            </Link>
          ))}
        </div>
      </section>
      {data && data.items.length >= 8 && <DisplayAd variant="multiplex" />}
    </>
  );
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<Search> }) {
  const year = admissionYear((await searchParams).year);
  return pageMetadata(`${year} 대학 입결 검색 · 수시 등급컷·정시 백분위`, `${year} 전국 대학·학과별 수시·정시 입결 50%·70% 컷, 경쟁률과 원문 출처를 확인하세요.`, "/", [`${year} 대학 입결`, "대학 입결 순위", "수시 등급컷", "정시 백분위", "내신 등급 대학 찾기", "K-unirank"]);
}
