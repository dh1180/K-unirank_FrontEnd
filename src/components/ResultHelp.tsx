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
  46:["고구려대학교는 2024년 나주대학교로 교명을 변경했습니다.",414,"나주대학교"],
  13:["강원관광대학교는 2024년 폐교했습니다."],
  40:["경주대학교는 2024년 서라벌대학교와 통합됐습니다.",434,"신경주대학교"],
  164:["서라벌대학교는 2024년 경주대학교와 통합됐습니다.",434,"신경주대학교"],
  251:["원광보건대학교는 2026년 원광대학교와 통합됐습니다.",249,"원광대학교"],
  269:["전남도립대학교는 2026년 국립목포대학교와 통합됐습니다.",135,"국립목포대학교"],
  262:["인천재능대학교의 현재 교명은 재능대학교입니다.",553,"재능대학교"],
};

export function UniversityContext({id,locale,year}:{id:number;locale:SiteLocale;year?:number}){
  const link=(key:number,label:string)=><Link className="text-link" href={localizePath("/admissions/university/"+key+"/",locale) + "?year=" + (year ?? "all")}>{label} →</Link>;
  const change=changes[id];
  if(change)return <div className="notice">{change[0]} {change[1] && link(change[1],change[2]!)}</div>;
  if(id===27)return <div className="notice">캠퍼스별 입결　{link(543,"메디컬캠퍼스")}　{link(544,"메트로폴캠퍼스")}</div>;
  if(year!==2026)return null;
  if(id===317)return <div className="notice">
    {{ko:"모집인원은 입학처 발표 기준의 근사치입니다. 별도 모집인 외국고전형은 40명 내외 모집에 429명이 지원했습니다(10.73 대 1).",
      en:"Quotas are approximate. The separate overseas high school track had 429 applicants for about 40 places (10.73 to 1).",
      ja:"募集人数は概数です。別枠の外国高校選考は約40人に429人が志願しました（10.73倍）。",
      zh:"招生人数为约数。单列的海外高中选拔约招40人，429人申请（10.73比1）。"}[locale]}{" "}
    <a className="text-link" href="https://admission.kaist.ac.kr/undergraduate/admission/rsub/2026" target="_blank" rel="noreferrer">KAIST ↗</a>
  </div>;
  return null;
}
