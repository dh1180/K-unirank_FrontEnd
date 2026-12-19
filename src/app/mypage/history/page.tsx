import "../../workspace.css";
import Link from "next/link";
import {memberRead} from "@/lib/member-server";
import {Pagination} from "@/components/Pagination";
export const dynamic="force-dynamic";
export default async function History({searchParams}:{searchParams:Promise<{page?:string}>}){
 const raw=Number((await searchParams).page||0);const page=Number.isInteger(raw)&&raw>=0&&raw<=100000?raw:0;
 const response=await memberRead(`/api/v1/member/history?page=${page}`);
 if(!response?.ok)return <section className="workspace-gate"><h1>내 투표 기록</h1><p>{response?.status===401?"로그인 후 내 기록을 확인할 수 있습니다.":"기록을 불러오지 못했습니다."}</p><Link className="button primary" href="/login/?next=%2Fmypage%2Fhistory%2F">로그인</Link></section>;
 const data=await response.json() as {total:number;skipped:number;hasNext:boolean;items:{id:number;created:string;skipped:boolean;board:string;university_a:string;university_b:string;selected:string|null}[]};
 return <div className="member-space" id="history-results">
   <section className="space-box">
     <div className="space-title"><h1>내 투표 기록</h1><Link href="/mypage/">마이페이지 →</Link></div>
     <div className="space-totals">
       <span>전체 <b>{data.total.toLocaleString("ko-KR")}</b></span>
       <span>선택 <b>{(data.total-data.skipped).toLocaleString("ko-KR")}</b></span>
       <span>건너뛰기 <b>{data.skipped.toLocaleString("ko-KR")}</b></span>
     </div>
     {!data.items.length ? <div className="space-empty">
       {page > 0 ? <Link href="/mypage/history/">첫 페이지로 돌아가기</Link> : "로그인한 상태에서 투표하면 이곳에 기록이 남아요."}
     </div> : <ul className="space-list">
       {data.items.map(v => <li key={v.id}>
         <div className="space-record"><div>
           <strong>{v.university_a} vs {v.university_b}</strong>
           <small>{v.board} · {new Date(v.created).toLocaleString("ko-KR",{timeZone:"Asia/Seoul"})}</small>
         </div></div>
         <span className={v.skipped ? "history-skip" : "history-pick"}>
           {v.skipped ? "건너뜀" : v.selected ? v.selected + " 선택" : "선택 기록 없음"}
         </span>
       </li>)}
     </ul>}
     {(page>0 || data.hasNext) && <Pagination href="/mypage/history/" anchor="history-results" page={page} hasNext={data.hasNext} params={{}}/>}
     <Link className="space-more" href="/vs/">대학 투표하러 가기 →</Link>
   </section>
 </div>;
}
