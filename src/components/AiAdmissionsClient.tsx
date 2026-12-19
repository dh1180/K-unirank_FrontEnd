"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import type { GradeComparison, UniversityOverview } from "@/lib/types";

type Conditions = {
  grade: number | null; year: number | null; track: "student" | "holistic";
  special: "exclude" | "all"; scope: "near" | "all"; region: string | null;
  major: string | null; university?: string | null;
};
type Evidence = {resultId:number;sourceUrl:string|null;recruitmentCount:number|null;competitionRate:number|null;explanation:string};
type AiReply = {
  filters: Conditions & {notes?:string[]}; context: Conditions;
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
    {!data.items.length ? <p className="notice">현재 조건의 공개 자료가 없습니다. 다른 대학·학년도나 전형으로 자동 대체하지 않았습니다.</p> :
    <ul className="ai-evidence">{data.items.map(row=>{
      const evidence=reply.evidence.find(e=>e.resultId===row.resultId);
      const source=safeSource(evidence?.sourceUrl);
      return <li key={row.resultId}>
        <strong>{row.universityName} · {row.recruitmentUnitName}</strong>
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
        <div className="ai-result-links"><Link href={`/admissions/unit/${row.recruitmentUnitId}/`}>입결 근거 확인 →</Link>{source && <a href={source} target="_blank" rel="noopener noreferrer">공식 원문 ↗</a>}</div>
      </li>;
    })}</ul>}
  </>;
}
export default function AiAdmissionsPage() {
  const questionField=useRef<HTMLTextAreaElement>(null);
  const [question,setQuestion]=useState("");
  const [response,setResponse]=useState<AiReply|null>(null);
  const [pending,setPending]=useState(false);
  const [error,setError]=useState("");
  const [needsLogin,setNeedsLogin]=useState(false);
  const [history,setHistory]=useState<string[]>([]);
  useEffect(()=>{
    const initial=new URLSearchParams(window.location.search).get("q")?.trim();
    if(initial && initial.length<=200) setQuestion(initial);
  },[]);
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); if(pending) return;
    setPending(true);setError("");setNeedsLogin(false);
    const text=question.trim();
    try {
      const result=await fetch("/api/ai/questions",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({question:text,context:response?.context})});
      const data=await result.json().catch(()=>({}));
      if(!result.ok) {
        if(result.status===401)setNeedsLogin(true);
        throw new Error(typeof data.detail==="string"?data.detail:"질문을 처리하지 못했습니다.");
      }
      setResponse(data as AiReply);setHistory(old=>[...old,text].slice(-6));setQuestion("");
    } catch(ex) {setError(ex instanceof Error?ex.message:"질문을 처리하지 못했습니다.");}
    finally {setPending(false);}
  }
  function reset() {setResponse(null);setHistory([]);setQuestion("");setError("");setNeedsLogin(false);questionField.current?.focus();}
  const f=response?.filters;
  return <>
    <section className="page-header ai-heading"><h1>AI 입결 검색</h1><p>대학·학과의 공개 입결을 찾고, 내신과 비교하거나 공식 모집요강을 확인해 보세요.</p></section>
    <section className="panel ai-composer">
      {response && <div className="ai-conversation-context"><p>이전 조건을 이어서 검색합니다. 대학·학과·학년도 등을 바꾸거나 새 질문을 시작할 수 있어요.</p><button type="button" className="button" disabled={pending} onClick={reset}>새 질문</button></div>}
      {history.length>0 && <ol className="ai-question-history" aria-label="이번 대화의 질문">{history.map((text,i)=><li key={i}>{text}</li>)}</ol>}
      {f && <p className="ai-filter-summary">{f.university??"전체 대학"} · {f.major??"전체 학과"} · {response.mode==="documents"?"공식 모집요강":f.track==="holistic"?"학생부종합":"학생부교과"}{f.region?` · ${f.region}`:""}{f.grade!=null?` · 내신 ${f.grade}등급`:" · 등급 없이 조회"}{response.context?.year?` · ${response.context.year}학년도`:""}</p>}
      <form className="ai-form" onSubmit={submit}>
        <label htmlFor="ai-question">{response?"이어서 질문하기":"입결 질문"}</label>
        <textarea id="ai-question" ref={questionField} readOnly={pending} aria-describedby="ai-length" required minLength={2} maxLength={500} value={question} onChange={event=>setQuestion(event.target.value)}
          placeholder={response?"서울에 있는 학과만 보여줘":"내신 3.2등급과 가까운 수도권 간호학과 교과 입결을 찾아줘"}/>
        <span id="ai-length">{question.length} / 500</span>
        <button type="submit" className="button primary" disabled={pending||question.trim().length<2}>{pending?"근거를 확인하는 중…":"입결 찾아보기"}</button>
      </form>
      <p role="status" className="help">{pending?"검색 중입니다. 잠시 기다려 주세요.":""}</p>
      {pending && <div className="ai-loading-skeleton" aria-hidden="true"><div /><div /></div>}
      {error && <p role="alert" className="notice">{error} <Link href={needsLogin?"/login/?next=%2Fai%2F":"/admissions/compare/"}>{needsLogin?"다시 로그인 →":"내 점수로 직접 찾기 →"}</Link></p>}
      {!response && !pending && <div className="ai-suggestions">
        <h2>질문 예시</h2>
        <div className="ai-examples" aria-label="질문 예시">{[
          "중앙대 컴퓨터공학과 교과 입결 알려줘","건동홍 2.3등급으로 갈만한 학과 찾아줘","경희대 중앙대 경영 교과 비교해줘","지거국 3.0등급 간호학과 찾아줘"
        ].map(example=><button type="button" key={example} disabled={pending} onClick={()=>{reset();setQuestion(example);}}>{example}</button>)}</div>
      </div>}
    </section>
    {response && <section className="panel results ai-reply" aria-label="검색 결과">
      <h2>{response.mode==="documents"?"공식 모집요강 근거":response.mode==="schools"?"대학별 비교":"입결 검색 결과"}</h2>
      <p>{response.summary}</p>
      {response.filters.notes?.map(note=><p className="help" key={note}>{note}</p>)}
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
        <p className="help">공식 모집요강 검색: 서울대·연세대·고려대·성균관대·한양대 등 주요 85개 대학 2027 수시모집요강 PDF 색인 완료. 문서가 없는 대학·학년도는 임의로 대체하지 않습니다.</p>
      </>}
      {response.admissions && <Link className="button" href={response.filters.grade!=null?`/admissions/compare/?${new URLSearchParams({grade:String(response.filters.grade),track:response.filters.track,special:response.filters.special,scope:response.filters.scope,...(response.context.year?{year:String(response.context.year)}:{}),...(response.filters.region?{region:response.filters.region}:{}),...(response.filters.major?{q:response.filters.major}:{}),...(response.filters.university?{university:response.filters.university}:{})})}`:`/?${new URLSearchParams({q:response.filters.university?.split(",")[0]??response.filters.major?.split(",")[0]??"",phase:"SUSI",track:response.filters.track})}#explore`}>{response.filters.grade!=null?"같은 조건으로 전체 결과 보기 →":"입결 찾기에서 검색 →"}</Link>}
      <p className="help">{response.evidencePolicy}</p>
      {response.mode!=="documents" && <p className="help">70% 컷을 우선 비교하고, 없으면 50% 컷을 사용합니다. 수시 9등급제 내신 기준의 참고 자료이며, 합격·지원 자격을 보장하지 않습니다.</p>}
    </section>}
  </>;
}
