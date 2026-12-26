"use client";
import Link from "next/link";
import { SearchBox } from "@/components/SearchBox";
import {filterFavorites, comparisonHref} from "@/lib/dashboard.mjs";
import {Icon} from "@/components/Icon";
import {useState, useTransition} from "react";
import {useRouter} from "next/navigation";
import {UniversityLogo} from "@/components/UniversityLogo";
import type {Member} from "@/lib/member-server";
export type Favorite={id:number;name:string;region:string|null};
export type FavoriteUnit={id:number;name:string;collegeName:string;universityId:number;universityName:string};
export function MyPageClient({profile,universities,units}:{profile:Member;universities:Favorite[] | null;units:FavoriteUnit[] | null}) {
  const router=useRouter();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("default");
  const [chosen, setChosen] = useState<number[]>([]);
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const schools = universities ?? [];
  const majors = units ?? [];
  const selected = schools.filter(s => chosen.includes(s.id));
  const compare = comparisonHref(selected.map(s => s.id));
  const visibleSchools = filterFavorites(schools, query, sort);
  const visibleMajors = filterFavorites(majors, query, sort);
  const name = profile.nickname || profile.username;
  const [pending,setPending]=useState("");
  const [refreshing, startRefresh] = useTransition();
  const busy = !!pending || refreshing;
  const [error,setError]=useState("");
  const [confirmWithdraw,setConfirmWithdraw]=useState(false);
  async function remove(type:"universities"|"units",id:number) {
    if(pending)return;setPending(`${type}-${id}`);setError("");setMessage("");
    try {
      const result=await fetch(`/api/member/favorites/${type}/${id}/`,{method:"DELETE",credentials:"same-origin"});
      if(!result.ok)throw new Error(result.status===401?"로그인이 만료되었습니다. 다시 로그인해 주세요.":"관심 목록을 수정하지 못했습니다.");
      if (type === "universities") setChosen(old => old.filter(x=>x!==id));
      setMessage("관심 목록에서 해제했어요.");
      setConfirm("");
      startRefresh(() => router.refresh());
    }catch(e){setError(e instanceof Error?e.message:"잠시 후 다시 시도해 주세요.");}finally{setPending("");}
  }
  async function logout() {
    if(pending)return;setPending("logout");setError("");
    try {const result=await fetch("/api/member/logout/",{method:"POST",credentials:"same-origin"});
      if(!result.ok)throw new Error("로그아웃하지 못했습니다. 다시 시도해 주세요.");
      window.dispatchEvent(new Event("member-change"));router.replace("/login/");router.refresh();
    }catch(e){setError(e instanceof Error?e.message:"연결하지 못했습니다.");}finally{setPending("");}
  }
  async function withdraw() {
    if(pending)return;setPending("withdraw");setError("");
    try {
      const result=await fetch("/api/member/withdraw/",{method:"POST",credentials:"same-origin"});
      const body=await result.json().catch(()=>null) as {detail?:string}|null;
      if(!result.ok)throw new Error(body?.detail || "회원 탈퇴를 처리하지 못했습니다. 다시 시도해 주세요.");
      window.dispatchEvent(new Event("member-change"));
      router.replace("/");
      router.refresh();
    }catch(e){
      setError(e instanceof Error?e.message:"연결하지 못했습니다.");
      setConfirmWithdraw(false);
    }finally{setPending("");}
  }
  function toggle(id: number) {
    setChosen(old => old.includes(id) ? old.filter(v => v !== id)
      : old.length < 3 ? [...old, id] : old);
  }

  function removeControl(type: "universities" | "units", id: number, label: string) {
    const key = type + "-" + id;
    if (key !== confirm) return (
      <button className="space-remove" disabled={busy} aria-label={label + " 관심 해제"}
        onClick={() => {setConfirm(key);setMessage("");setError("");}}>관심 해제</button>
    );
    return <div className="space-confirm" role="group" aria-label={label + " 관심 해제 확인"}>
      <span>해제할까요?</span>
      <button disabled={busy} onClick={() => setConfirm("")}>취소</button>
      <button disabled={busy} onClick={() => void remove(type,id)}>{pending === key ? "처리 중" : "해제"}</button>
    </div>;
  }

  function empty(type: "학교" | "학과") {
    const school = type === "학교";
    const list = school ? universities : units;
    if (!list) return <div className="space-empty" role="alert">
      관심 {type} 목록을 불러오지 못했어요.
      <button className="button" disabled={busy} onClick={() => startRefresh(() => router.refresh())}>다시 시도</button>
    </div>;
    if (list.length) return <div className="space-empty">검색 조건에 맞는 {type}가 없어요.
      <button className="button" onClick={() => setQuery("")}>검색 지우기</button>
    </div>;
    return <div className="space-empty">
      <Icon name={school ? "book" : "search"} size={26} />
      <strong>{school ? "관심 대학을 모아보세요" : "궁금한 학과를 저장해 보세요"}</strong>
      <p>{school ? "대학 상세에서 관심 대학을 등록하면 최대 3곳까지 비교할 수 있어요." : "학과별 입결 화면에서 관심 학과를 등록할 수 있어요."}</p>
      <Link className="button" href={school ? "/universities/" : "/#explore"}>{school ? "대학 둘러보기" : "입결 찾기"}</Link>
    </div>;
  }

  return <div className="member-space">
    <section className="space-hero">
      <div className="space-person">
        <span data-no-translate="true" aria-hidden="true">{Array.from(name)[0]}</span>
        <div>
          <p className="space-label">MY CAMPUS</p>
          <h1><span data-no-translate="true">{name}</span>님의 마이페이지</h1>
          {profile.email && <p data-no-translate="true">{profile.email}</p>}
        </div>
      </div>
      <div className="space-actions">
        {profile.admin && <Link href="/admin/">관리자 페이지 <Icon name="arrow" size={15}/></Link>}
        <button disabled={busy} onClick={() => void logout()}>{pending === "logout" ? "처리 중" : "로그아웃"}</button>
      </div>
      <nav className="space-overview" aria-label="나의 대학 탐색">
        <a href="#my-universities">관심 대학 <b>{universities?.length ?? "—"}</b></a>
        <a href="#my-units">관심 학과 <b>{units?.length ?? "—"}</b></a>
        <Link href="/mypage/history/">내 투표 기록 <Icon name="arrow" size={16}/></Link>
        <Link href="/admissions/compare/">내 점수로 학과 찾기 <Icon name="arrow" size={16}/></Link>
      </nav>
    </section>

    {(schools.length + majors.length > 0) && <div className="space-tools">
      <form role="search" data-async="false" onSubmit={event => {
        event.preventDefault();
        const target = !visibleSchools.length && visibleMajors.length ? "my-units" : "my-universities";
        document.getElementById(target)?.focus();
      }}>
        <SearchBox>
          <input type="search" value={query} maxLength={100} aria-label="관심 목록 검색" placeholder="대학, 학과, 지역 검색"
            onChange={e => {setQuery(e.target.value);setConfirm("");}}/>
        </SearchBox>
      </form>
      <select value={sort} aria-label="관심 목록 정렬" onChange={e => setSort(e.target.value)}>
        <option value="default">기본순</option><option value="name">가나다순</option>
      </select>
    </div>}
    {query && <p className="space-feedback" role="status">검색 결과 · 대학 {visibleSchools.length}곳 · 학과 {visibleMajors.length}개</p>}
    {message && <p role="status" className="space-feedback">{message}</p>}
    {error && <p role="alert" className="notice">{error} <Link href="/login/">로그인</Link></p>}
    <section className="space-box" id="my-universities" tabIndex={-1}>
      <div className="space-title">
        <h2>관심 대학 <span>{universities?.length ?? "—"}</span></h2>
        <Link href="/universities/">대학 찾기 <Icon name="arrow" size={15}/></Link>
      </div>
      {schools.length >= 2 && <div className="space-compare">
        <div>
          <strong>입결 비교 <span aria-live="polite">{selected.length} / 3</span></strong>
          {selected.length ? <div className="space-picked">{selected.map(s =>
            <button key={s.id} aria-label={s.name + " 비교에서 제외"} onClick={() => toggle(s.id)}>{s.name} ×</button>)}</div>
            : <p>목록에서 대학 2~3곳을 선택하세요.</p>}
        </div>
        {compare ? <Link className="button primary" href={compare}>비교하기 <Icon name="arrow" size={15}/></Link>
          : <button className="button" disabled>{selected.length ? "1곳 더 선택" : "비교하기"}</button>}
      </div>}
      {!visibleSchools.length ? empty("학교") : <ul className="space-list">
        {visibleSchools.map(s => <li key={s.id}>
          <div className="space-record">
            {schools.length >= 2 && <label className="space-check">
              <input type="checkbox" aria-label={s.name + " 비교 선택"} checked={chosen.includes(s.id)}
                disabled={busy || (selected.length >= 3 && !chosen.includes(s.id))} onChange={() => toggle(s.id)} />
            </label>}
            <Link href={`/universities/${s.id}/`}><UniversityLogo id={s.id} name={s.name}/>
              <div><strong>{s.name}</strong><small>{s.region || "지역 정보 없음"}</small></div>
            </Link>
          </div>
          <div className="space-row-actions">
            <Link href={`/admissions/university/${s.id}/`}>입결 보기</Link>
            {removeControl("universities",s.id,s.name)}
          </div>
        </li>)}
      </ul>}
      {schools.length > 0 && <Link className="space-more" href="/mypage/compare/">관심 대학 비교 화면 열기 <Icon name="arrow" size={14}/></Link>}
    </section>

    <section className="space-box" id="my-units" tabIndex={-1}>
      <div className="space-title">
        <h2>관심 학과·모집단위 <span>{units?.length ?? "—"}</span></h2>
        <Link href="/#explore">입결 찾기 <Icon name="arrow" size={15}/></Link>
      </div>
      {!visibleMajors.length ? empty("학과") : <ul className="space-list">
        {visibleMajors.map(s => <li key={s.id}>
          <div className="space-record">
            <Link href={`/admissions/unit/${s.id}/`}><UniversityLogo id={s.universityId} name={s.universityName}/>
              <div><strong>{s.name}</strong><small>{s.universityName}{s.collegeName ? " · "+s.collegeName : ""}</small></div>
            </Link>
          </div>
          <div className="space-row-actions">
            <Link href={`/admissions/unit/${s.id}/`}>입결 보기</Link>
            {removeControl("units",s.id,s.universityName + " " + s.name)}
          </div>
        </li>)}
      </ul>}
    </section>
    {!profile.admin && <details className="space-settings" onToggle={e => {if (!e.currentTarget.open) setConfirmWithdraw(false);}}>
      <summary>계정 관리</summary>
      <p>탈퇴하면 관심 대학·학과와 소셜 계정 연동 정보가 삭제되며 복구할 수 없습니다.</p>
      {!confirmWithdraw ? <button className="button" disabled={busy} onClick={() => setConfirmWithdraw(true)}>회원 탈퇴</button>
        : <div className="space-confirm">
          <strong>정말 영구 탈퇴하시겠어요?</strong>
          <button disabled={busy} onClick={() => setConfirmWithdraw(false)}>취소</button>
          <button disabled={busy} onClick={() => void withdraw()}>{pending === "withdraw" ? "탈퇴 처리 중..." : "영구 탈퇴 확인"}</button>
        </div>}
    </details>}
  </div>;
}
