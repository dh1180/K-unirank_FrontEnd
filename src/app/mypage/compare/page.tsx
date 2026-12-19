import "../../workspace.css";
import {ComparisonPicker} from "@/components/ComparisonPicker";
import Link from "next/link";
import {memberRead} from "@/lib/member-server";
import {apiGet} from "@/lib/api";
import {UniversityLogo} from "@/components/UniversityLogo";
import type {Favorite} from "@/components/MyPageClient";
export const dynamic="force-dynamic";
type Reference={year:number|null;cuts:{label:string;unit:string;value50:number|null;value70:number|null}[]};
export default async function Compare({searchParams}:{searchParams:Promise<{university?:string|string[]}>}){
 const response=await memberRead("/api/v1/member/favorites/universities");
 if(!response?.ok)return <section className="workspace-gate"><h1>관심 대학 비교</h1><Link className="button primary" href="/login/?next=%2Fmypage%2Fcompare%2F">로그인하고 비교하기</Link></section>;
 const favorites=await response.json() as Favorite[];const raw=(await searchParams).university;
 const ids=[...new Set((Array.isArray(raw)?raw:raw?[raw]:[]).map(Number).filter(Number.isSafeInteger))];
 const selected=favorites.filter(f=>ids.includes(f.id));const error=ids.length>0&&(ids.length<2||ids.length>3||ids.length!==selected.length);
 const results=!error&&selected.length>=2?await Promise.all(selected.map(async school=>({school,ref:await apiGet<Reference>(`/api/v1/universities/${school.id}/admission-reference`)}))):[];
 const years=new Set(results.map(x=>x.ref?.year).filter(Boolean));
 const initial = error ? [] : selected.map(s => s.id);
 return <div className="member-space">
   <section className="space-box">
     <div className="space-title"><h1>관심 대학 비교</h1><Link href="/mypage/">마이페이지 →</Link></div>
     <p className="help">저장한 대학 2~3곳을 선택해 공개 입결을 비교하세요.</p>
     <ComparisonPicker key={JSON.stringify([favorites.map(s => s.id),initial])} schools={favorites} initial={initial}/>
     {error && <p className="notice" role="alert">저장된 대학 중 2~3곳을 다시 선택해 주세요.</p>}
   </section>
   {!!results.length && <section className="space-box" id="favorite-comparison">
     <div className="space-title"><h2>공개 입결 비교</h2></div>
     {years.size > 1 && <p className="notice">대학별 최신 공개 학년도가 다릅니다. 각 학년도를 확인해 주세요.</p>}
     <div className="favorite-comparison-grid">{results.map(({school,ref}) =>
       <article key={school.id}>
         <UniversityLogo id={school.id} name={school.name}/>
         <h3>{school.name}</h3>
         <p className="help">{ref?.year ? ref.year + "학년도" : "자료 없음"}</p>
         {ref?.cuts?.length ? ref.cuts.map(c =>
           <div className="space-cut" key={c.label}>
             <strong>{c.label}</strong>
             <dl>{([["50%", c.value50], ["70%", c.value70]] as const).map(([label,value]) =>
               <div key={label}><dt>{label} 컷</dt><dd>{value == null ? "미공개" : value.toFixed(2) + " " + c.unit}</dd></div>
             )}</dl>
           </div>) : <p className="help">공개된 입결 요약이 없습니다.</p>}
         <Link className="space-more" href={`/admissions/university/${school.id}/`}>학과별 입시결과 보기 →</Link>
       </article>)}</div>
     <p className="help">대학 단위 요약입니다. 학과·전형별 조건은 원문 입시결과를 확인해 주세요.</p>
   </section>}
 </div>;
}
