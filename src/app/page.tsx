import { pageMetadata } from "@/lib/seo.mjs";
import { ExploreTabs } from "@/components/ExploreTabs";
import { DisplayAd } from "@/components/DisplayAd";
import Link from "next/link";
import { searchAdmissions, listUniversities } from "@/lib/api";
import { positivePage, toQuery } from "@/lib/query.mjs";
import { Icon } from "@/components/Icon";
import { AdmissionsTable } from "@/components/AdmissionsTable";
import { Pagination } from "@/components/Pagination";
import { UniversityLogo } from "@/components/UniversityLogo";
import { MetricToggle } from "@/components/MetricToggle";
import { StructuredData } from "@/components/StructuredData";
import { SITE_ORIGIN } from "@/lib/site-policy.mjs";

type Search = {
  q?: string;
  kind?: string;
  phase?: string;
  track?: string;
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
  const filters = { q, kind, phase, track, metrics };
  const [data, totals, universities] = await Promise.all([
    searchAdmissions({ ...filters, page, size: 20 }),
    searchAdmissions({ metrics: "all", size: 1 }),
    listUniversities("", 0),
  ]);
  function chips(
    label: string,
    key: "kind" | "phase" | "track",
    options: [string, string][],
  ) {
    return (
      <div className="filter-chip-row">
        <span>{label}</span>
        <div>
          {options.map(([value, text]) => (
            <Link
              key={value}
              scroll={false}
              className={`chip ${filters[key] === value ? "active" : ""}`}
              href={`/?${toQuery({ ...filters, [key]: value })}`}
              aria-current={filters[key] === value ? "true" : undefined}
            >
              {text}
            </Link>
          ))}
        </div>
      </div>
    );
  }
  return (
    <>
      <StructuredData
        data={{
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "2026 대학 입결 데이터 출처는 어디인가요?",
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
          name: "2026 대학·학과 입결 찾기",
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
      <section className="discovery-hero">
        <div className="discovery-copy">
          <p className="eyebrow">
            <span className="status-dot" />
            대학 선택을 위한 데이터 가이드
          </p>
          <h1>
            궁금한 대학부터,
            <br />
            <em>나에게 맞는 학과까지.</em>
          </h1>
          <p className="hero-description">
            대학·학과별 입결을 찾고, 내 점수와 비교해 보세요.
            <br />
            공개된 입시 결과와 원문 출처를 한곳에 모았어요.
          </p>
          <form
            data-ga-submit="home_admission_search"
            data-ga-search-field="q"
            className="hero-search"
            action="/#explore"
            method="get"
          >
            <input type="hidden" name="metrics" value={metrics} />
            <Icon name="search" />
            <input
              name="q"
              aria-label="대학·학과·전형 검색"
              placeholder="대학명, 학과명, 전형명으로 검색"
              defaultValue={q}
            />
            <button type="submit">
              입결 검색 <Icon name="arrow" size={17} />
            </button>
          </form>
          <div className="suggestions">
            <span>이렇게 찾아보세요</span>
            {["컴퓨터", "간호", "기계", "경영"].map((term) => (
              <Link key={term} href={`/?q=${encodeURIComponent(term)}#explore`}>
                {term}
              </Link>
            ))}
            {process.env.AI_FRONTEND_ENABLED === "true" && (
              <Link className="ai-search-chip" href="/ai/">
                ✨ AI 질문으로 찾기
              </Link>
            )}
          </div>
        </div>
        <aside className="grade-card">
          <div className="grade-card-top">
            <span>SCORE MATCH</span>
            <span className="badge neutral">정시 · 수시 3초 매칭</span>
          </div>
          <span className="grade-icon">
            <Icon name="chart" size={23} />
          </span>
          <h2>
            내 점수에 가까운
            <br />
            학과를 찾아볼까요?
          </h2>
          <p>정시 백분위·수시 내신을 50%·70% 컷과 즉시 비교해요.</p>
          <form
            data-ga-submit="home_grade_compare"
            action="/admissions/compare/"
            method="get"
          >
            <div className="grade-inputs">
              <label>
                내 점수 입력
                <input
                  name="grade"
                  aria-label="내 점수 입력"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  required
                  placeholder="백분위 85 또는 등급 2.8"
                />
              </label>
              <label>
                기준
                <select name="mode" aria-label="전형 기준" defaultValue="jeongsi">
                  <option value="jeongsi">정시 수능(백분위)</option>
                  <option value="susi">수시 내신(등급)</option>
                </select>
              </label>
            </div>
            <button className="button dark" type="submit">
              내 점수로 학과 찾기 <Icon name="arrow" size={18} />
            </button>
          </form>
          <div className="grade-presets" aria-label="빠른 점수 선택">
            {[
              { label: "백분위 92", href: "/admissions/compare/?mode=jeongsi&grade=92#comparison-results" },
              { label: "백분위 84", href: "/admissions/compare/?mode=jeongsi&grade=84#comparison-results" },
              { label: "백분위 75", href: "/admissions/compare/?mode=jeongsi&grade=75#comparison-results" },
              { label: "내신 2.5", href: "/admissions/compare/?mode=susi&grade=2.5&track=student#comparison-results" },
              { label: "내신 3.5", href: "/admissions/compare/?mode=susi&grade=3.5&track=student#comparison-results" },
            ].map((p) => (
              <Link key={p.label} href={p.href}>
                {p.label}
              </Link>
            ))}
          </div>
          <small>정시 가·나·다군 & 수시 6장 원서함 바로 담기 지원</small>
        </aside>
      </section>
      <div className="coverage-bar">
        <span>
          <span className="status-dot" />
          {data?.selectedYear ?? "최신"}학년도 공개 입시결과
        </span>
        <span>
          <b>{universities?.totalCount.toLocaleString("ko-KR") ?? "—"}</b>개
          대학 정보
        </span>
        <span>
          <b>{totals?.totalCount.toLocaleString("ko-KR") ?? "—"}</b>건의
          입시결과
        </span>
        <small>어디가 · 전문대학포털 · 대학 입학처</small>
      </div>
      <section className="quick-bento-grid" aria-label="주요 기능 바로가기">
        <Link href="/admissions/compare/" className="quick-bento-card tone-indigo">
          <span className="quick-bento-icon" aria-hidden="true">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="4" />
              <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
            </svg>
          </span>
          <div>
            <strong>내 점수로 학과 찾기</strong>
            <p>내신 등급과 50%·70% 컷을 시각화로 바로 비교</p>
          </div>
        </Link>
        <Link href="/ai/" className="quick-bento-card tone-violet">
          <span className="quick-bento-icon" aria-hidden="true">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z" />
            </svg>
          </span>
          <div>
            <strong>AI 입결 질문</strong>
            <p>대학군·학과·모집요강까지 자연어로 빠르게 탐색</p>
          </div>
        </Link>
        <Link href="/rankings/" className="quick-bento-card tone-emerald">
          <span className="quick-bento-icon" aria-hidden="true">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 20h16M7 20v-7M12 20V8M17 20v-11" />
            </svg>
          </span>
          <div>
            <strong>대학 입결·공시 순위</strong>
            <p>입결·선호도·취업률·등록금 7종 지표 비교</p>
          </div>
        </Link>
        <Link href="/vs/" className="quick-bento-card tone-sky">
          <span className="quick-bento-icon" aria-hidden="true">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 7h12m0 0l-4-4m4 4l-4 4M16 17H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </span>
          <div>
            <strong>대학 VS 투표</strong>
            <p>두 대학 중 선호 선택하고 나만의 TOP10 만들기</p>
          </div>
        </Link>
      </section>
      <DisplayAd />
      <section
        className="explorer"
        id="explore"
        data-ga-view="admission_overview_view"
        data-ga-param-year={data?.selectedYear ?? ""}
      >
        <div className="section-heading">
          <div>
            <p className="eyebrow">01 / EXPLORE</p>
            <h2>대학·학과 입결 찾기</h2>
            <p>궁금한 대학과 학과를 검색하고, 조건을 좁혀보세요.</p>
          </div>
          <Link className="text-link" href="/universities/">
            대학 둘러보기 <Icon name="arrow" size={17} />
          </Link>
        </div>
        <div className="explorer-panel">
          <form
            data-ga-submit="home_admission_search"
            data-ga-search-field="q"
            data-async-scroll="false"
            className="explorer-search"
            action="/#explore"
          >
            <Icon name="search" />
            <input
              name="q"
              aria-label="입결 검색어"
              placeholder="대학, 학과, 전형 검색"
              defaultValue={q}
            />
            {Object.entries({ kind, phase, track, metrics }).map(
              ([key, value]) => (
                <input key={key} type="hidden" name={key} value={value} />
              ),
            )}
            <button className="button primary">검색</button>
          </form>
          <div className="filter-groups">
            {chips("대학 유형", "kind", [
              ["", "전체"],
              ["four", "4년제"],
              ["college", "전문대"],
            ])}
            {chips("모집 구분", "phase", [
              ["", "전체"],
              ["SUSI", "수시"],
              ["JEONGSI", "정시"],
            ])}
            {chips("전형 유형", "track", [
              ["", "전체"],
              ["student", "학생부교과"],
              ["holistic", "학생부종합"],
              ["csat", "수능"],
              ["essay", "논술"],
              ["practical", "실기"],
            ])}
          </div>
        </div>
        <div className="admission-controls">
          <MetricToggle
            href="/"
            params={filters}
            publicOnly={metrics !== "all"}
          />
        </div>
        <div className="result-toolbar" id="results">
          <p>
            <b>{data?.totalCount.toLocaleString("ko-KR") ?? "—"}</b>건{" "}
            <span>
              {metrics === "all" ? "전체 입시결과" : "입결 지표 공개"}
            </span>
          </p>
          <Link scroll={false} href="/">조건 초기화 ↻</Link>
        </div>
        {data ? (
          data.items.length ? (
            <>
              <AdmissionsTable items={data.items} />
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
              <p>검색어를 줄이거나 필터를 변경해 보세요.</p>
              <Link className="button" href="/#explore">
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
      {data && data.items.length >= 8 && <DisplayAd variant="multiplex" />}
      <section className="discover-universities">
        <div className="section-heading">
          <div>
            <p className="eyebrow">02 / UNIVERSITIES</p>
            <h2>궁금한 대학, 더 자세히</h2>
            <p>대학 정보부터 학과별 입시결과까지 한 번에 확인하세요.</p>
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
              <UniversityLogo id={u.id} name={u.name} logoPath={u.logoPath} eager />
              <strong>{u.name}</strong>
              <small>{u.region}</small>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

export const metadata = pageMetadata("2026 대학 입결 검색 · 수시 등급컷·정시 백분위", "2026 전국 363개 대학·학과별 수시·정시 입결 50%·70% 컷, 경쟁률과 원문 출처를 확인하세요.", "/", ["2026 대학 입결", "대학 입결 순위", "수시 등급컷", "정시 백분위", "내신 등급 대학 찾기", "K-unirank"]);
