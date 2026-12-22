import { AdminActivity, RefreshAdmin } from "./AdminActivity";
import { requestPage, requestState } from "@/lib/dashboard.mjs";
import { Pagination } from "@/components/Pagination";
import { UniversityLogo } from "@/components/UniversityLogo";
import Link from "next/link";
import { SearchBox } from "@/components/SearchBox";
export type AdminOverview={operator:string;generatedAt:string;latestAdmissionYear:number|null;stats:{label:string;value:number}[];suspiciousPercentiles:number;shingyeongjuExcluded:number;votesToday:number;skipsToday:number;activeSessions:number;
  socialMembers?:number;topUniversities?:{university_id:number;name:string;win_count:number;match_count:number}[];
  activity:{day:string;votes:number;skips:number;members:number;ai:number}[];aiUsage:{requests:number;successes:number;users:number;average_ms:number};recentAiRequests:{username:string;nickname?:string|null;social?:boolean;status_code:number;elapsed_ms:number;created_at:string}[]};
export type AdminListing={items:Record<string,string|number|boolean|null>[];total:number;page:number;hasNext:boolean};

const n = (v: unknown) => v == null ? "—" : Number(v).toLocaleString("ko-KR", {maximumFractionDigits: 6});
function time(value: unknown) {
  if (!value) return "—";
  const date = new Date(String(value).replace(" ","T").replace(/([+-]\d{2})$/,"$1:00"));
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium", timeStyle: "short" });
}

const tabs = [["overview","운영 개요"],["ai","AI 이용"],["members","회원 조회"],["quality","데이터 품질"]];
const statuses = {success:"완료", input:"입력 보완", error:"요청 실패"};
type Props = {
  data: AdminOverview;
  services: {name:string;status:string}[];
  listing: AdminListing | null;
  tab:string; q:string; state:string; kind:string;
  status:string; order:string; page:number;
};

function Stats({items}: {items:{label:string; value:number|string}[]}) {
  return <div className="admin-kpis">
    {items.map(s => <article key={s.label} className="panel">
      <span>{s.label}</span><strong>{typeof s.value === "string" ? s.value : n(s.value)}</strong>
    </article>)}
  </div>;
}

function Overview({data,services}: Pick<Props,"data"|"services">) {
  const days = data.activity ?? [];
  const topSchools = data.topUniversities ?? [];
  const healthy = services.filter(s => s.status === "UP").length;
  return <>
    <div className="ops-today">
      <article><span>오늘 선호 선택</span><b>{n(data.votesToday)}</b></article>
      <article><span>오늘 건너뛰기</span><b>{n(data.skipsToday)}</b></article>
      <article><span>활성 로그인 세션</span><b>{n(data.activeSessions)}</b></article>
      <Link href="/admin/?tab=ai"><span>오늘 AI 요청 ↗</span><b>{n(data.aiUsage?.requests)}</b></Link>
    </div>
    <div className="admin-wide-grid">
      <AdminActivity days={days}/>
      <section className="panel ops-health">
        <div className="admin-section-heading"><h2>서비스 상태</h2>
          <span className={`admin-status ${healthy === services.length ? "ok" : "warn"}`}>{healthy} / {services.length} 정상</span>
        </div>
        <ul className="admin-service-list">
          {services.map(s => <li key={s.name}><span>{s.name}</span>
            <b className={`admin-status ${s.status === "UP" ? "ok" : "warn"}`}>
              {s.status === "UP" ? "정상" : s.status === "DOWN" ? "확인 필요" : "미연결"}
            </b>
          </li>)}
        </ul>
        <p className="help">조회 시점의 연결 상태입니다. 새로고침하면 다시 확인합니다.</p>
        <Link className="admin-text-link" href="/admin/?tab=ai&status=error">실패한 AI 요청 보기 →</Link>
      </section>
    </div>
    <div className="admin-wide-grid">
      <section className="panel">
        <div className="admin-section-heading"><h2>최근 7일 인기 대학 TOP 5</h2>
          <Link className="admin-text-link" href="/ranking/">전체 순위 →</Link></div>
        {topSchools.length ? <ol className="admin-top-schools">
          {topSchools.slice(0,5).map((u,i) => {
            const rate = u.match_count ? Math.round(100 * u.win_count / u.match_count) : 0;
            return <li key={u.university_id}>
              <span className={`rank-number ${i < 3 ? "top rank-" + (i+1) : ""}`}>{i+1}</span>
              <UniversityLogo id={u.university_id} name={u.name} size="small"/>
              <div className="admin-top-school-info">
                <Link href={`/universities/${u.university_id}/`}><strong>{u.name}</strong></Link>
                <div className="admin-winrate-bar" aria-hidden="true"><span style={{width:rate+"%"}}/></div>
              </div>
              <div className="admin-top-school-stat"><b>{rate}%</b><small>{n(u.win_count)}승 / {n(u.match_count)}전</small></div>
            </li>;
          })}
        </ol> : <p className="admin-empty">최근 7일 투표 기록이 없습니다.</p>}
      </section>
      <section className="panel">
        <h2>입결 데이터 점검</h2>
        <div className="admin-quality-links">
          <Link href="/admin/?tab=quality&kind=sentinel"><span>평균 백분위 99.99 계열</span><strong>{n(data.suspiciousPercentiles)} <small>개 →</small></strong></Link>
          <Link href="/admin/?tab=quality&kind=shingyeongju"><span>신경주대 백분위 99</span><strong>{n(data.shingyeongjuExcluded)} <small>개 →</small></strong></Link>
          <Link href="/admin/?tab=quality&kind=range"><span>등급·백분위 범위 이상</span><strong><small>조회 →</small></strong></Link>
        </div>
        <p className="help">대학·학과별 원본 지표를 확인할 수 있습니다.</p>
      </section>
    </div>
    <div className="ops-section-label"><h2>전체 집계</h2><Link href="/admin/?tab=members">회원 조회 →</Link></div>
    <Stats items={[...(data.stats ?? []),
      ...(typeof data.socialMembers === "number" ? [{label:"소셜 가입 회원", value:data.socialMembers}] : [])]}/>
  </>;
}

function AiPanel({data, status, order, page}: Pick<Props, "data"|"status"|"order"|"page">) {
  const ai = data.aiUsage;
  const rows = requestPage(data.recentAiRequests ?? [], status, order, page);
  return <>
    {ai ? <>
      <Stats items={[
        {label:"오늘 AI 요청",value:ai.requests}, {label:"이용 회원",value:ai.users},
        {label:"성공 응답",value:ai.successes}, {label:"실패·입력 보완",value:ai.requests-ai.successes},
      ]}/>
      <section className="panel">
        <div className="admin-section-heading">
          <h2>AI 검색 이용 현황</h2><span className="admin-status ok">회원 전용</span>
        </div>
        <div className="admin-inline-stats">
          <p>오늘 성공률 <b>{Number(ai.requests) ? (100*ai.successes/ai.requests).toFixed(1)+"%" : "—"}</b></p>
          <p>평균 응답 시간 <b>{Number(ai.requests) ? (ai.average_ms/1000).toFixed(2)+"초" : "—"}</b></p>
        </div>
        <p className="help">입력 보완, 호출 제한, 연결 실패도 비성공 응답에 포함됩니다. 질문 원문은 저장하지 않습니다.</p>
        <div className="admin-day-list">{data.activity?.map(d =>
          <div key={d.day}><span>{d.day.slice(5,10).replace("-","/")}</span><b>{n(d.ai)}건</b></div>)}</div>
      </section>
    </> : <p className="notice">오늘의 AI 집계를 불러오지 못했습니다.</p>}
    <section className="panel" id="admin-results">
      <div className="admin-section-heading"><h2>AI 요청 기록</h2><span className="help">
        {n(rows.total)}건 / 전체 {n(data.recentAiRequests?.length)}건</span></div>
      <form key={status+order} action="/admin/" className="admin-filters" data-async-scroll="false" method="get">
        <input type="hidden" name="tab" value="ai"/>
        <label>응답 상태<select name="status" defaultValue={status}>
          <option value="all">전체 상태</option>
          {Object.entries(statuses).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
        <label>정렬<select name="order" defaultValue={order}>
          <option value="recent">최신순</option><option value="slow">응답이 느린 순</option>
        </select></label>
        <button className="button primary">조회</button>
        <Link className="button" href="/admin/?tab=ai" scroll={false}>초기화</Link>
      </form>
      {rows.items.length ? <div className="admin-request-list">{rows.items.map((r,i) => {
        const outcome = requestState(r.status_code);
        return <article key={r.created_at + "-" + i}>
          <div><div className="admin-user-line"><strong>{r.username}</strong>
            {r.social && <span className="admin-social-badge">소셜</span>}</div>
            <small>{r.nickname ? r.nickname + " · " : ""}{time(r.created_at)}</small>
          </div>
          <span className={`admin-status ${outcome === "success" ? "ok" : "warn"}`}>{statuses[outcome]} · {r.status_code}</span>
          <b>{n(r.elapsed_ms)} ms</b>
        </article>;
      })}</div> : <p className="admin-empty">조건에 맞는 요청 기록이 없습니다.</p>}
      {(rows.hasNext || rows.page > 0) && <Pagination href="/admin/" anchor="admin-results" page={rows.page}
        hasNext={rows.hasNext} params={{tab:"ai",status,order}}/>}
    </section>
  </>;
}
 
function Directory({tab, q, state, kind, listing}: Props) {
  const members = tab === "members";
  const params = members ? {tab, q, state} : {tab, kind};
  return <section className="panel" id="admin-results">
    <div className="admin-section-heading">
      <h2>{members ? "회원 조회" : "의심 입결 원본 조회"}</h2>
      {listing && <span className="help">총 {n(listing.total)}{members ? "명" : "개 지표"}</span>}
    </div>
    <form key={JSON.stringify(params)} action="/admin/" className="admin-filters" data-async-scroll="false" method="get">
      <input type="hidden" name="tab" value={tab}/>
      {members ? <>
        <div className="admin-member-query">
          <label htmlFor="member-query">회원 검색</label>
          <SearchBox>
            <input id="member-query" type="search" name="q" defaultValue={q} maxLength={80}
              placeholder="아이디, 이메일 또는 닉네임" />
          </SearchBox>
        </div>
        <label>계정 상태<select name="state" defaultValue={state}>
          <option value="all">전체 계정</option><option value="active">활성 계정</option>
          <option value="inactive">비활성 계정</option><option value="admin">관리자</option>
        </select></label>
      </> : <label>점검 유형<select name="kind" defaultValue={kind}>
        <option value="sentinel">평균 백분위 99.99 계열</option>
        <option value="shingyeongju">신경주대 백분위 99</option>
        <option value="range">등급·백분위 범위 이상</option>
      </select></label>}
      {!members && <button className="button primary">조회</button>}
      <Link className="button" href={`/admin/?tab=${tab}`} scroll={false}>초기화</Link>
    </form>
    {!members && <p className="help">원본 지표를 조회합니다. 집계값과 원본 데이터는 변경되지 않습니다.</p>}
    {!listing ? <p className="notice" role="alert">목록을 불러오지 못했습니다. 다시 조회해 주세요.</p>
      : !listing.items.length ? <p className="admin-empty">조건에 맞는 결과가 없습니다.</p>
      : members ? <div className="admin-member-list">{listing.items.map(r =>
        <article key={String(r.id)}>
          <div>
            <div className="admin-user-line"><strong>{String(r.username)}</strong>
              {Boolean(r.social) && <span className="admin-social-badge">소셜</span>}</div>
            <small>#{String(r.id)}{r.nickname ? " · " + String(r.nickname) : ""} · 가입 {time(r.joined)}</small>
          </div>
          <div className="admin-member-badges">
            {Boolean(r.admin) && <span className="admin-status">관리자</span>}
            <span className={`admin-status ${r.is_active ? "ok" : "warn"}`}>{r.is_active ? "활성" : "비활성"}</span>
          </div>
        </article>)}</div>
      : <div className="admin-quality-records">{listing.items.map(r =>
        <article key={String(r.metric_id)}>
          <div><small>{String(r.admission_year)}학년도 · {String(r.university)}</small>
            <h3>{String(r.major)}</h3><code>{String(r.metric_code)}</code></div>
          <div className="admin-quality-value"><strong>{n(r.value)}</strong><span>{String(r.unit??"")}</span>
            <Link href={`/admissions/university/${r.university_id}/?metrics=all`}>대학 입결 확인 →</Link>
          </div>
        </article>)}</div>}
    {listing && (listing.page > 0 || listing.hasNext) && <Pagination href="/admin/" anchor="admin-results"
      page={listing.page} hasNext={listing.hasNext} params={params}/>}
  </section>;
}

export function AdminDashboard(props: Props) {
  const {data, tab} = props;
  return <div className="admin-dashboard ops-board">
    <section className="admin-banner">
      <div>
        <p className="space-label">K-UNIRANK · ADMIN</p>
        <h1>사이트 운영 현황</h1>
        <small>{data.operator} · {time(data.generatedAt)} KST · {data.latestAdmissionYear ?? "—"}학년도 입결</small>
      </div>
      <div className="admin-banner-actions">
        <a className="button" href="/swagger-ui/index.html" target="_blank" rel="noopener noreferrer">API 문서 ↗</a>
        <RefreshAdmin/>
      </div>
    </section>
    <nav className="admin-tabs" aria-label="관리자 메뉴">
      {tabs.map(([id,label]) => <Link key={id} scroll={false} prefetch={false} href={`/admin/?tab=${id}`}
        aria-current={tab === id ? "page" : undefined} className={tab === id ? "active" : ""}>{label}</Link>)}
    </nav>
    {tab === "overview" ? <Overview data={data} services={props.services}/>
      : tab === "ai" ? <AiPanel {...props}/> : <Directory {...props}/>}
  </div>;
}
