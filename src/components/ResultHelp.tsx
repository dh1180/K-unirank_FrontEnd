import Link from "next/link";
import { localizePath, type SiteLocale } from "@/lib/i18n.mjs";

type Props={locale:SiteLocale; href?:string; count?:number; source?:string|null;};
export function ResultHelp({locale,href,count,source}:Props) {
  return <div className="notice" role="status">
    <span>{{ko:"현재 조건에 맞는 입결이 없습니다.",en:"No results match these filters.",ja:"条件に一致する入試結果はありません。",zh:"没有符合当前条件的录取结果。"}[locale]}</span>{" "}
    {href && <Link className="text-link" href={href}>
      {{ko:"성적 미공개 전형까지 보기",en:"Include results without scores",ja:"成績非公開の選考も表示",zh:"包括未公布成绩的招生方式"}[locale]}{count ? " ("+count.toLocaleString()+")" : ""} →
    </Link>}{" "}
    {source && /^https?:\/\//i.test(source) && <a className="text-link" href={source} target="_blank" rel="noreferrer">
      {{ko:"입학처 원문",en:"Admissions office",ja:"入学案内",zh:"招生办原文"}[locale]} ↗
    </a>}
  </div>;
}

const changes:Record<number,[string,number?,string?]>={
  13:["강원관광대학교는 2024년 폐교했습니다."],
  40:["경주대학교는 2024년 서라벌대학교와 통합됐습니다.",434,"신경주대학교"],
  164:["서라벌대학교는 2024년 경주대학교와 통합됐습니다.",434,"신경주대학교"],
  251:["원광보건대학교는 2026년 원광대학교와 통합됐습니다.",249,"원광대학교"],
  269:["전남도립대학교는 2026년 국립목포대학교와 통합됐습니다.",135,"국립목포대학교"],
  262:["인천재능대학교의 현재 교명은 재능대학교입니다.",553,"재능대학교"],
};
const kaist=[
  ["창의도전",200,1889,9.45],["학교장추천",85,1313,15.45],["반도체시스템인재Ⅰ",30,186,6.20],
  ["일반",350,2675,7.64],["고른기회",60,457,7.62],["특기자",30,237,7.90],
  ["반도체시스템인재Ⅱ",70,234,3.34],["수능우수자",15,1227,81.8],["외국고",40,429,10.73]
] as const;

export function UniversityContext({id,locale,year=2026}:{id:number;locale:SiteLocale;year?:number}){
  const link=(key:number,label:string)=><Link className="text-link" href={localizePath("/admissions/university/"+key+"/",locale)}>{label} →</Link>;
  const change=changes[id];
  if(change)return <div className="notice">{change[0]} {change[1] && link(change[1],change[2]!)}</div>;
  if(id===27)return <div className="notice">캠퍼스별 입결　{link(543,"메디컬캠퍼스")}　{link(544,"메트로폴캠퍼스")}</div>;
  if(year!==2026)return null;
  if(id===317)return <section className="panel" style={{padding:18}}>
    <h2>2026학년도 전형별 경쟁률</h2>
    <p>대학 전체 모집 기준입니다. 모집인원은 입학처에서 발표한 근사치입니다.</p>
    <div style={{overflowX:"auto"}}><table style={{width:"100%",textAlign:"left",whiteSpace:"nowrap",lineHeight:2}}>
      <thead><tr><th>전형</th><th>모집</th><th>지원</th><th>경쟁률</th></tr></thead>
      <tbody>{kaist.map(([name,q,n,r])=><tr key={name}><th scope="row">{name}</th><td>{q}명 내외</td><td>{n.toLocaleString("ko-KR")}명</td><td>{r.toFixed(2)} : 1</td></tr>)}</tbody>
    </table></div><a className="text-link" href="https://admission.kaist.ac.kr/undergraduate/admission/rsub/2026" target="_blank" rel="noreferrer">KAIST 입학처 ↗</a>
  </section>;
  return null;
}
