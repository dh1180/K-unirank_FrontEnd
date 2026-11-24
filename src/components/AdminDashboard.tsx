import Link from "next/link";
export type AdminOverview={operator:string;generatedAt:string;latestAdmissionYear:number|null;stats:{label:string;value:number}[];suspiciousPercentiles:number;shingyeongjuExcluded:number;votesToday:number;skipsToday:number;activeSessions:number;
  socialMembers?:number;topUniversities?:{university_id:number;name:string;win_count:number;match_count:number}[];
  activity:{day:string;votes:number;skips:number;members:number;ai:number}[];aiUsage:{requests:number;successes:number;users:number;average_ms:number};recentAiRequests:{username:string;nickname?:string|null;social?:boolean;status_code:number;elapsed_ms:number;created_at:string}[]};
export type AdminListing={items:Record<string,string|number|boolean|null>[];total:number;page:number;hasNext:boolean};
const n=(v:unknown)=>Number(v||0).toLocaleString("ko-KR");
const time=(v:unknown)=>v?new Date(String(v).replace(" ","T").replace(/([+-]\d{2})$/,"$1:00")).toLocaleString("ko-KR",{timeZone:"Asia/Seoul"}):"—";
const tabs=[['overview','운영 개요'],['ai','AI 이용 현황'],['members','회원 조회'],['quality','데이터 품질']];
export function AdminDashboard({data,services,listing,tab,q,state,kind}:{data:AdminOverview;services:{name:string;status:string}[];listing:AdminListing|null;tab:string;q:string;state:string;kind:string}) {
  const ai=data.aiUsage??{requests:0,successes:0,users:0,average_ms:0};
  const days=data.activity??[];
  const max=Math.max(1,...days.map(d=>Number(d.votes)+Number(d.skips)));
  const topSchools=data.topUniversities??[];
  const overviewStats=[
    ...(data.stats??[]),
    ...(typeof data.socialMembers==="number"?[{label:'소셜 가입 회원',value:data.socialMembers}]:[]),
  ];
  function pageHref(page:number) {return `/admin/?${new URLSearchParams({tab,q,state,kind,page:String(page)})}`;}
  return <div className="admin-dashboard">
    <section className="admin-banner"><div><p className="eyebrow">K-UNIRANK · ADMIN</p><h1>사이트 운영 현황</h1><p>{data.operator}님, 오늘의 서비스 흐름을 확인하세요.</p><small>{time(data.generatedAt)} KST 기준 · 최신 입결 {data.latestAdmissionYear ?? '—'}학년도</small></div><div className="admin-banner-actions"><Link className="button" href="/swagger-ui/index.html">API 문서 ↗</Link><Link className="button primary" href={`/admin/?tab=${tab}`}>새로고침 ↻</Link></div></section>
    <nav className="admin-tabs" aria-label="관리자 메뉴">{tabs.map(([id,label])=><Link key={id} scroll={false} href={`/admin/?tab=${id}`} aria-current={tab===id?"page":undefined} className={tab===id?"active":""}>{label}</Link>)}</nav>
    {(tab==='overview'||tab==='ai')&&<>
      <div className="admin-kpis">{(tab==='overview'?overviewStats:[{label:'오늘 AI 요청',value:ai.requests},{label:'이용 회원',value:ai.users},{label:'성공 응답',value:ai.successes},{label:'실패·입력 보완 응답',value:Number(ai.requests)-Number(ai.successes)}]).map(s=><article key={s.label} className="panel"><span>{s.label}</span><strong>{n(s.value)}</strong></article>)}</div>
      {tab==='overview'?<>
        <div className="admin-wide-grid"><section className="panel"><div className="admin-section-heading"><div><p className="eyebrow">LAST 7 DAYS · KST</p><h2>최근 7일 대학 투표</h2></div><span className="help">선호 선택 <i className="admin-dot"/> · 건너뛰기 <i className="admin-dot muted-dot"/></span></div>
          <div className="admin-trend">{days.map(d=><div key={d.day} className="admin-trend-day" aria-label={`${d.day} 선호 선택 ${d.votes}건, 건너뛰기 ${d.skips}건`}><span>{n(Number(d.votes)+Number(d.skips))}</span><div className="admin-trend-track"><div style={{height:`${Number(d.skips)/max*100}%`}} className="skip-bar"/><div style={{height:`${Number(d.votes)/max*100}%`}} className="vote-bar"/></div><small>{d.day.slice(5).replace('-','/')}</small></div>)}</div>
          <div className="admin-inline-stats"><p>오늘 선호 선택 <b>{n(data.votesToday)}</b></p><p>오늘 건너뛰기 <b>{n(data.skipsToday)}</b></p><p>활성 로그인 세션 <b>{n(data.activeSessions)}</b></p></div></section>
          <section className="panel"><p className="eyebrow">SERVICE STATUS</p><h2>서비스 상태</h2><ul className="admin-service-list">{services.map(s=><li key={s.name}><span>{s.name}</span><b className={`admin-status ${s.status==='UP'?'ok':'warn'}`}>{s.status==='UP'?'정상':s.status==='DOWN'?'확인 필요':'미연결'}</b></li>)}</ul><p className="help">이 화면을 조회한 시점의 연결 상태입니다.</p><Link className="admin-text-link" href="/admin/?tab=ai">AI 이용 현황 확인 →</Link></section></div>
        <div className="admin-wide-grid">
          <section className="panel"><div className="admin-section-heading"><div><p className="eyebrow">TRENDING VS · 7 DAYS</p><h2>최근 7일 인기 선택 대학 TOP 5</h2></div><Link className="admin-text-link" style={{marginTop:0}} href="/ranking/">전체 순위 →</Link></div>
            {topSchools.length?<ul className="admin-top-schools">{topSchools.map((u,idx)=>{const rate=u.match_count?Math.round((u.win_count/u.match_count)*100):0;return <li key={u.university_id}>
              <span className={`rank-number ${idx<3?`top rank-${idx+1}`:''}`}>{idx+1}</span>
              <div className="admin-top-school-info">
                <Link href={`/universities/${u.university_id}/`}><strong>{u.name}</strong></Link>
                <div className="admin-winrate-bar" aria-hidden="true"><span style={{width:`${rate}%`}}/></div>
              </div>
              <div className="admin-top-school-stat"><b>{rate}%</b><small>{n(u.win_count)}승 / {n(u.match_count)}전</small></div>
            </li>;})}</ul>:<p className="admin-empty">최근 7일 투표 기록이 아직 없습니다.</p>}
          </section>
          <section className="panel"><p className="eyebrow">DATA QUALITY</p><h2>집계 제외 자료 점검</h2><div className="admin-quality-links"><Link href="/admin/?tab=quality&kind=sentinel"><span>평균 백분위 99.99 계열</span><strong>{n(data.suspiciousPercentiles)} <small>개 →</small></strong></Link><Link href="/admin/?tab=quality&kind=shingyeongju"><span>신경주대 백분위 99</span><strong>{n(data.shingyeongjuExcluded)} <small>개 →</small></strong></Link></div><p className="help">원본 보관 수입니다. 대학·학과별 원본을 조회해 확인할 수 있습니다.</p></section>
        </div>
        <section className="panel"><div className="admin-section-heading"><div><p className="eyebrow">NEW MEMBERS</p><h2>일별 회원 가입</h2></div><Link className="admin-text-link" style={{marginTop:0}} href="/admin/?tab=members">회원 검색 →</Link></div><div className="admin-day-list">{days.map(d=><div key={d.day}><span>{d.day.slice(5)}</span><b>{n(d.members)}명</b></div>)}</div></section>
      </>:<>
        <section className="panel"><div className="admin-section-heading"><div><p className="eyebrow">AI REQUESTS</p><h2>AI 검색 이용 현황</h2></div><span className="admin-status ok">회원 전용</span></div><div className="admin-inline-stats"><p>오늘 성공률 <b>{Number(ai.requests)?`${Math.round(Number(ai.successes)/Number(ai.requests)*100)}%`:'—'}</b></p><p>평균 응답 시간 <b>{Number(ai.requests)?`${(Number(ai.average_ms)/1000).toFixed(1)}초`:'—'}</b></p></div>
          <p className="help">이번 기능 적용 이후 기록된 완료 요청입니다. 질문 원문은 저장하지 않습니다. 입력 보완(422)·호출 제한·연결 실패도 비성공 응답에 포함됩니다.</p>
          <div className="admin-day-list">{days.map(d=><div key={d.day}><span>{d.day.slice(5)}</span><b>{n(d.ai)}건</b></div>)}</div></section>
        <section className="panel"><div className="admin-section-heading"><div><p className="eyebrow">ALL AI LOGS</p><h2>전체 AI 요청 기록</h2></div><span className="help">총 {n(data.recentAiRequests?.length)}건</span></div>{data.recentAiRequests?.length?<div className="admin-request-list">{data.recentAiRequests.map((r,i)=><article key={`${r.created_at}-${i}`}><div><div className="admin-user-line"><strong>{r.username}</strong>{r.social&&<span className="admin-social-badge">소셜</span>}</div><small>{r.nickname?`${r.nickname} · `:""}{time(r.created_at)}</small></div><span className={`admin-status ${r.status_code<300?'ok':'warn'}`}>{r.status_code<300?'완료':r.status_code===422?'입력 보완':'요청 실패'} · {r.status_code}</span><b>{(r.elapsed_ms/1000).toFixed(1)}초</b></article>)}</div>:<p className="admin-empty">아직 기록된 AI 요청이 없습니다.</p>}</section>
      </>}
    </>}
    {tab==='members'&&<section className="panel"><div className="admin-section-heading"><div><p className="eyebrow">MEMBERS</p><h2>회원 조회</h2></div><span className="help">총 {n(listing?.total)}명</span></div><form className="admin-filters" data-async-scroll="false" method="get"><input type="hidden" name="tab" value="members"/><label>아이디 · 이메일 · 닉네임<input name="q" defaultValue={q} maxLength={80} placeholder="아이디, 이메일 또는 닉네임 입력"/></label><label>계정 상태<select name="state" defaultValue={state}><option value="all">전체 계정</option><option value="active">활성 계정</option><option value="inactive">비활성 계정</option><option value="admin">관리자</option></select></label><button className="button primary">조회</button></form>
      {!listing?<p className="notice">회원 목록을 불러오지 못했습니다. 다시 조회해 주세요.</p>:!listing.items.length?<p className="admin-empty">검색 조건에 맞는 회원이 없습니다.</p>:<div className="admin-member-list">{listing.items.map(r=><article key={String(r.id)}><div><div className="admin-user-line"><strong>{String(r.username)}</strong>{Boolean(r.social)&&<span className="admin-social-badge">소셜</span>}</div><small>#{String(r.id)}{r.nickname?` · ${String(r.nickname)}`:""} · 가입 {time(r.joined)}</small></div><div className="admin-member-badges">{r.admin&&<span className="admin-status">관리자</span>}<span className={`admin-status ${r.is_active?'ok':'warn'}`}>{r.is_active?'활성':'비활성'}</span></div></article>)}</div>}
      {listing&&<nav className="pagination" aria-label="회원 페이지 이동">{listing.page>0?<Link href={pageHref(listing.page-1)}>이전</Link>:<span>이전</span>}<span>{listing.page+1} 페이지</span>{listing.hasNext?<Link href={pageHref(listing.page+1)}>다음</Link>:<span>다음</span>}</nav>}</section>}
    {tab==='quality'&&<section className="panel"><div className="admin-section-heading"><div><p className="eyebrow">DATA QUALITY</p><h2>의심 입결 원본 조회</h2></div><span className="help">총 {n(listing?.total)}개 지표</span></div><form className="admin-filters" data-async-scroll="false" method="get"><input type="hidden" name="tab" value="quality"/><label>점검 유형<select name="kind" defaultValue={kind}><option value="sentinel">평균 백분위 99.99 계열</option><option value="shingyeongju">신경주대 백분위 99</option><option value="range">등급·백분위 범위 이상</option></select></label><button className="button primary">조회</button></form><p className="help">원본 자료를 확인하는 화면입니다. 삭제나 집계값 변경은 실행하지 않습니다.</p>
      {!listing?<p className="notice">점검 자료를 불러오지 못했습니다.</p>:!listing.items.length?<p className="admin-empty">이 조건에 해당하는 자료가 없습니다.</p>:<div className="admin-quality-records">{listing.items.map(r=><article key={String(r.metric_id)}><div><small>{String(r.admission_year)}학년도 · {String(r.university)}</small><h3>{String(r.major)}</h3><code>{String(r.metric_code)}</code></div><div className="admin-quality-value"><strong>{n(r.value)}</strong><span>{String(r.unit??'')}</span><Link href={`/admissions/university/${r.university_id}/?metrics=all`}>대학 입결 확인 →</Link></div></article>)}</div>}
      {listing&&<nav className="pagination" aria-label="자료 페이지 이동">{listing.page>0?<Link href={pageHref(listing.page-1)}>이전</Link>:<span>이전</span>}<span>{listing.page+1} 페이지</span>{listing.hasNext?<Link href={pageHref(listing.page+1)}>다음</Link>:<span>다음</span>}</nav>}</section>}
  </div>;
}
