"use client";

import Link from "next/link";
import { SearchBox } from "@/components/SearchBox";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { UniversityLogo } from "@/components/UniversityLogo";
import type { GradeComparison, UniversityOverview } from "@/lib/types";

type Conditions = {
  grade: number | null; year: number | null; track: "student" | "holistic";
  special: GradeComparison["special"]; scope: "near" | "all"; region: string | null;
  major: string | null; university?: string | null;
};
type Evidence = {resultId:number;sourceUrl:string|null;recruitmentCount:number|null;competitionRate:number|null;explanation:string};
type AiReply = {
  filters: Conditions & {notes?:string[]};
  context: Omit<Conditions,"special"> & {special: Conditions["special"] | null; comparing?: boolean | null};
  admissions: GradeComparison | null; evidencePolicy: string;
  mode: "comparison" | "lookup" | "schools" | "documents"; summary: string;
  evidence: Evidence[];
  schools: Array<{name:string;admissions:GradeComparison;overview:UniversityOverview|null}>;
  passages: Array<{university:string;year:number;title:string;page:number;text:string;sourceUrl:string}>;
};
function safeSource(url:string|null|undefined) {
  try { const parsed=new URL(url??""); return ["https:","http:"].includes(parsed.protocol)?parsed.href:null; }
  catch {return null;}
}
function AiGradeBar({myGrade,cut50,cut70,refCut}:{myGrade:number;cut50?:number|null;cut70?:number|null;refCut:number}) {
  const cuts=[cut50,cut70,refCut].filter((v):v is number=>typeof v==="number"&&Number.isFinite(v));
  const minVal=Math.min(myGrade,...cuts),maxVal=Math.max(myGrade,...cuts);
  const pad=Math.max(0.45,(maxVal-minVal)*0.45);
  const low=Math.max(1,Math.floor((minVal-pad)*10)/10),high=Math.min(9,Math.ceil((maxVal+pad)*10)/10);
  const span=Math.max(0.5,high-low);
  const pct=(v:number)=>Math.min(98,Math.max(2,((v-low)/span)*100));
  const p50=cut50!=null?pct(cut50):null,p70=cut70!=null?pct(cut70):null;
  const tone=myGrade<=refCut-0.15?"ahead":myGrade<=refCut+0.2?"near":"stretch";
  return <div className="grade-pos-bar" aria-hidden="true">
    <div className="grade-pos-track">
      {p50!=null&&p70!=null&&<span className="grade-pos-band" style={{left:`${Math.min(p50,p70)}%`,width:`${Math.max(3,Math.abs(p70-p50))}%`}}/>}
      {p50!=null&&<span className="grade-pos-tick is-50" style={{left:`${p50}%`}}/>}
      {p70!=null&&<span className="grade-pos-tick is-70" style={{left:`${p70}%`}}/>}
      <span className={`grade-pos-pin tone-${tone}`} style={{left:`${pct(myGrade)}%`}}/>
    </div>
    <div className="grade-pos-legend"><span>{low.toFixed(1)}등급</span><span className="grade-pos-legend-keys"><i className={`grade-dot tone-${tone}`}/>내 등급{p50!=null&&<><i className="grade-dot is-50"/>50%</>}{p70!=null&&<><i className="grade-dot is-70"/>70%</>}</span><span>{high.toFixed(1)}등급</span></div>
  </div>;
}
export function AdmissionEvidenceResults({data,reply}:{data:GradeComparison;reply:AiReply}) {
  const grade=reply.filters.grade;
  return <>
    <p>{data.selectedYear ?? "미확인"}학년도 · 공개 입결 {data.totalCount.toLocaleString("ko-KR")}건</p>
    {!data.items.length ? <p className="notice">
      <span>현재 조건의 공개 자료가 없습니다. 다른 대학·학년도나 전형으로 자동 대체하지 않았습니다.</span>
      {reply.filters.special !== "all" && data.selectedYear != null && data.availableYears.includes(data.selectedYear) &&
        <> <span>다른 전형도 보려면 ‘특별전형 포함’이라고 입력해 주세요.</span></>}
    </p> :
    <ul className="ai-evidence">{data.items.map((row, index)=>{
      const evidence=reply.evidence.find(e=>e.resultId===row.resultId);
      const source=safeSource(evidence?.sourceUrl);
      return <li key={row.resultId}>
        <Link className="advisor-source" prefetch={false} href={`/admissions/unit/${row.recruitmentUnitId}/`}>
          <span>{index + 1}</span>
          <span aria-hidden="true"><UniversityLogo id={row.universityId} name={row.universityName} size="small" /></span>
          {row.universityName} · {row.recruitmentUnitName}<AdvisorIcon name="right" size={15} />
        </Link>
        <p className="muted">{row.selectionCategory} · {row.selectionName} · {row.sourceName}</p>
        <div className="ai-cuts">
          {row.cut50!=null && <p><span>50% 컷</span><b>{Number(row.cut50).toFixed(2)}<small>등급</small></b></p>}
          {row.cut70!=null && <p><span>70% 컷</span><b>{Number(row.cut70).toFixed(2)}<small>등급</small></b></p>}
        </div>
        {grade!=null && <>
          <p className="ai-gap">내 등급 {Number(grade).toFixed(2)} · {row.referenceBasis}과 {Math.abs(grade-Number(row.referenceCut)).toFixed(2)}등급 차이</p>
          <AiGradeBar myGrade={Number(grade)} cut50={row.cut50} cut70={row.cut70} refCut={Number(row.referenceCut)} />
        </>}
        {evidence && <>
          <p className="help">모집인원 {evidence.recruitmentCount!=null && evidence.recruitmentCount>0?`${evidence.recruitmentCount}명`:"미공개"} · 경쟁률 {evidence.competitionRate!=null && evidence.competitionRate>0?`${Number(evidence.competitionRate).toFixed(2)} : 1`:"미공개"}</p>
          <details className="ai-explanation"><summary>이 결과를 보여준 이유</summary><p>{evidence.explanation}</p></details>
        </>}
        {source && <a className="advisor-official" href={source} target="_blank" rel="noopener noreferrer">공식 원문 ↗</a>}
      </li>;
    })}</ul>}
  </>;
}
const examples = [
  "중앙대 컴퓨터공학과 교과 입결 알려줘",
  "내신 3.0등급에 가까운 수도권 간호학과",
  "경희대와 중앙대 경영학과 교과 입결 비교",
  "연세대 수시 모집요강에서 수능 최저 찾아줘",
];
const login = "/login/?next=%2Fai%2F";
const exampleKey = "kunirank.ai.example";

function AdvisorIcon({ name, size }: { name: "book" | "arrow" | "right" | "reset"; size: number }) {
  const paths = {
    book: "M12 6Q5 3 2 5v14q4-2 10 1 6-3 10-1V5q-4-2-10 1v14",
    arrow: "M4 12h16m-6-6 6 6-6 6",
    right: "m9 6 6 6-6 6",
    reset: "M3 10a9 9 0 1 1 1 7M3 4v6h6",
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

function AdvisorHeading({ reset }: { reset?: () => void }) {
  return <div className="advisor-head">
    <h1><AdvisorIcon name="book" size={25} /> AI 입결 검색</h1>
    {reset && <button type="button" onClick={reset}><AdvisorIcon name="reset" size={15} />새 질문</button>}
  </div>;
}

// Only remember the public example number across login. Never store typed queries.
function rememberExample(index?: number) {
  try {
    if (index == null) sessionStorage.removeItem(exampleKey);
    else sessionStorage.setItem(exampleKey, String(index));
  } catch { /* Storage is optional. */ }
}

function AdvisorWelcome({ choose }: { choose?: (prompt: string) => void }) {
  return <div className="advisor-welcome">
    <h2>어떤 대학과 학과가 궁금하세요?</h2>
    <p>대학명과 함께 입결, 내신 등급, 모집요강을 물어보세요.</p>
    <div className="advisor-questions" role="group" aria-label="질문 예시">
      {examples.map((prompt, index) => {
        const contents = <>{prompt}<AdvisorIcon name="arrow" size={16} /></>;
        return choose
          ? <button key={prompt} type="button" onClick={() => choose(prompt)}>{contents}</button>
          : <Link key={prompt} prefetch={false} href={login} onClick={() => rememberExample(index)}
              aria-label={prompt + " · 로그인 후 질문하기"}>{contents}</Link>;
      })}
    </div>
  </div>;
}

export function AiGuest({ status }: { status: "disabled" | "signedOut" | "unavailable" }) {
  return <section className="ku-advisor ai-gate">
    <AdvisorHeading />
    {status === "disabled" ? <div className="advisor-welcome">
      <h2>AI 입결 검색을 준비하고 있습니다</h2>
      <p>지금은 공개 입결을 찾거나 내 점수와 비교할 수 있어요.</p>
      <div className="advisor-questions">
        <Link href="/">입결 찾기<AdvisorIcon name="arrow" size={16} /></Link>
        <Link href="/admissions/compare/">내 점수로 학과 찾기<AdvisorIcon name="arrow" size={16} /></Link>
      </div>
    </div> : <>
      <AdvisorWelcome />
      <div className="advisor-entry">
        <Link className="advisor-login" href={login} onClick={() => rememberExample()}>
          로그인하고 AI 입결 검색하기<span><AdvisorIcon name="arrow" size={21} /></span>
        </Link>
        <div className="advisor-note">
          <small>로그인하면 내신과 공개 입결을 비교하고 공식 모집요강을 확인할 수 있어요.</small>
          <Link href="/register/?next=%2Fai%2F" onClick={() => rememberExample()}>회원가입</Link>
        </div>
        {status === "unavailable" && <p role="alert">회원 정보를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.</p>}
      </div>
    </>}
  </section>;
}

const specialLabels = {
  exclude: "특별전형 제외", balanced: "지역균형 포함", balanceOnly: "지역균형만", all: "특별전형 포함",
};
function AdvisorReply({ response }: { response: AiReply }) {
  const f = response.filters;
  const schools = f.university?.split(",").filter(Boolean) ?? [];
  const documents = response.mode === "documents";
  const range = f.scope === "near" ? "±0.5등급" : "전체 등급";
  return <section className="ai-reply" aria-label="검색 결과">
      <h2>{response.mode==="documents"?"공식 모집요강 근거":response.mode==="schools"?"대학별 비교":"입결 검색 결과"}</h2>
      {(documents || response.mode === "schools") && <p className="advisor-summary">{response.summary}</p>}
      <p className="advisor-meta">
        {!documents && f.grade != null && <><strong>내신 {Number(f.grade).toFixed(2)}등급 · {range}</strong> · </>}
        {schools.length < 2 && <>{f.university || "전체 대학"} · </>}
        {f.major?.replaceAll(",", "·") || "전체 학과"} · {documents ? "공식 모집요강" : f.track === "holistic" ? "학생부종합" : "학생부교과"}
        {!documents && <> · <span>{specialLabels[f.special]}</span></>}
        {f.region && ` · ${f.region.replaceAll(",", "·")}`}{!response.admissions && response.context?.year && ` · ${response.context.year}학년도`}
      </p>
      {schools.length > 1 && <details className="advisor-schools">
        <summary>검색한 대학 {schools.length}곳</summary>
        <div>{schools.map(name => <Link prefetch={false} key={name}
          href={`/?${new URLSearchParams({q:name, phase:"SUSI", track:f.track})}#explore`}>{name} ↗</Link>)}</div>
        {f.notes?.map(note=><p className="help" key={note}>{note}</p>)}
      </details>}
      {schools.length < 2 && f.notes?.map(note=><p className="help" key={note}>{note}</p>)}
      {response.mode==="schools" ? <div className="ai-school-grid">{response.schools.map(school=><section className="ai-school" key={school.name}>
        <h3>{school.name}</h3><AdmissionEvidenceResults data={school.admissions} reply={response}/>
        <h4>대학 공식 공시 지표</h4>
        {!school.overview?.indicators.length?<p className="help">공개된 공시 지표가 없습니다.</p>:<ul className="ai-indicators">{school.overview.indicators.map(indicator=>{
          const source=safeSource(indicator.sourceUrl);
          return <li key={indicator.slug}><span>{indicator.label}</span><strong>{(indicator.kind==="money"?indicator.value/10000:indicator.value).toLocaleString("ko-KR",{maximumFractionDigits:2})}{indicator.kind==="percent"?"%":indicator.kind==="money"?"만원":"명"}</strong><small>{indicator.year}년 {source&&<a href={source} target="_blank" rel="noopener noreferrer">공시 원문 ↗</a>}</small></li>;
        })}</ul>}
      </section>)}</div>:response.admissions && <AdmissionEvidenceResults data={response.admissions} reply={response}/>}
      {response.mode==="documents" && <>
        <ul className="ai-evidence">{response.passages.map(passage=><li key={`${passage.university}-${passage.year}-${passage.page}`}>
          <strong>{passage.university} · {passage.year}학년도 · PDF {passage.page}페이지</strong><p className="help">{passage.title}</p>
          <blockquote className="ai-document-excerpt">{passage.text}</blockquote>
          {safeSource(passage.sourceUrl)&&<a href={safeSource(passage.sourceUrl)!} target="_blank" rel="noopener noreferrer">이 페이지를 공식 PDF에서 보기 ↗</a>}
        </li>)}</ul>
        <p className="help">지원 전 대학 입학처에서 최신 모집요강과 정정 공지를 확인해 주세요.</p>
      </>}
      {response.admissions && (f.grade != null || schools.length < 2) && <Link prefetch={false} className="advisor-all" href={response.filters.grade!=null?`/admissions/compare/?${new URLSearchParams({grade:String(response.filters.grade),track:response.filters.track,special:response.filters.special,scope:response.filters.scope,...(response.context.year?{year:String(response.context.year)}:{}),...(response.filters.region?{region:response.filters.region}:{}),...(response.filters.major?{q:response.filters.major}:{}),...(response.filters.university?{university:response.filters.university}:{})})}`:`/?${new URLSearchParams({q:response.filters.university?.split(",")[0]??response.filters.major?.split(",")[0]??"",phase:"SUSI",track:response.filters.track})}#explore`}>{response.filters.grade!=null?"같은 조건으로 전체 결과 보기 →":"입결 찾기에서 검색 →"}</Link>}
      <p className="help">{response.evidencePolicy}</p>
      {response.mode!=="documents" && <p className="help">70% 컷을 우선 비교하고, 없으면 50% 컷을 사용합니다. 수시 9등급제 내신 기준의 참고 자료이며, 합격·지원 자격을 보장하지 않습니다.</p>}
    </section>;
}

type Turn = { question: string; response: AiReply };

export default function AiAdmissionsPage() {
  const questionField = useRef<HTMLTextAreaElement>(null);
  const currentTurn = useRef<HTMLDivElement>(null);
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("q")?.trim();
    if (initial && initial.length <= 200) setQuestion(initial);
    try {
      const choice = sessionStorage.getItem(exampleKey);
      rememberExample();
      if (!initial && choice !== null) setQuestion(examples[Number(choice)] ?? "");
    } catch { /* Examples still work when storage is unavailable. */ }
  }, []);

  useEffect(() => {
    if (!error && (pending || turns.length)) currentTurn.current?.scrollIntoView({ block: "start" });
  }, [pending, turns, error]);

  function reset() {
    setTurns([]);
    setQuestion("");
    setError("");
    setNeedsLogin(false);
    questionField.current?.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();
    if (pending || text.length < 2) return;
    setPending(true);
    setError("");
    setNeedsLogin(false);
    try {
      const result = await fetch("/api/ai/questions", {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text, context: turns.at(-1)?.response.context }),
      });
      const data = await result.json().catch(() => null);
      if (!result.ok || !data?.filters) {
        if (result.status === 401) setNeedsLogin(true);
        throw new Error(typeof data?.detail === "string" ? data.detail : "질문을 처리하지 못했습니다.");
      }
      setTurns(old => [...old, { question: text, response: data as AiReply }].slice(-6));
      setQuestion("");
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : "질문을 처리하지 못했습니다.");
    } finally {
      setPending(false);
    }
  }

  return <section className="ku-advisor">
    <AdvisorHeading reset={!pending && (turns.length || error) ? reset : undefined} />
    <div className="advisor-feed" aria-label="질문과 답변">
      {!turns.length && !pending && <AdvisorWelcome choose={prompt => {
        reset();
        setQuestion(prompt);
      }} />}
      {turns.map((turn, index) => <div key={index} className="advisor-turn"
        ref={!pending && index === turns.length - 1 ? currentTurn : undefined}>
        <h2 data-no-translate="true">{turn.question}</h2>
        <AdvisorReply response={turn.response} />
      </div>)}
      {pending && <div ref={currentTurn} className="advisor-turn">
        <h2 data-no-translate="true">{question}</h2>
        <div className="ai-loading-skeleton" aria-hidden="true"><div /><div /></div>
      </div>}
      <p className="advisor-meta" role="status">{pending ? "입결 자료를 확인하고 있어요." : turns.length ? <span className="sr-only">답변을 확인해 주세요.</span> : ""}</p>
      {error && <p role="alert">{error} <Link href={needsLogin ? login : "/admissions/compare/"}>
        {needsLogin ? "다시 로그인 →" : "내 점수로 직접 찾기 →"}</Link></p>}
    </div>
    <form className="advisor-entry advisor-ask" onSubmit={submit}>
      <SearchBox className="advisor-input" submitProps={{
        disabled: pending || question.trim().length < 2,
        "aria-label": "입결 찾아보기",
        onMouseDown: event => event.preventDefault(),
      }}>
        <textarea id="ai-question" rows={1} ref={questionField} readOnly={pending} required minLength={2} maxLength={500}
          aria-label={turns.length ? "이어서 질문하기" : "입결 질문"} aria-describedby="ai-length"
          autoComplete="off" value={question} onChange={event => setQuestion(event.target.value)}
          onKeyDown={event => {
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }}
          placeholder={turns.length ? "이어서 질문하세요" : "대학 입시에 대해 질문하세요"} />
      </SearchBox>
      <div className="advisor-note">
        <small>{turns.length ? "이전 질문의 조건을 이어서 검색해요." : "공개된 입시 자료에서 답변을 찾아요."} 합격 여부는 예측하지 않아요.</small>
        <small id="ai-length">{question.length} / 500</small>
      </div>
    </form>
  </section>;
}
