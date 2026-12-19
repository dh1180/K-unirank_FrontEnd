import type { AdmissionMetric, AdmissionPage, AdmissionResult, University } from "./types";
import dongyang from "./official/dongyang.json";
import osan from "./official/osan.json";
import gangdong from "./official/gangdong.json";
import kbc from "./official/kbc.json";

// Publication year: 2026 results. A guide's cover year can be one year later.
// Frozen reconciliation fixtures. All production search and overview rows now come from the API.
export const supplementIds = [10, 121, 239, 33];
const names: Record<number,string> = {10:"강동대학교",33:"경북전문대학교",121:"동양미래대학교",239:"오산대학교"};
const kbSource = "https://ipsi.kbc.ac.kr/ipsi/CMS/Contents/Contents.do?mCode=MN032";
type N = number | null;
type Metric = [string, N, string];
const grade = (code:string,value:N):Metric => [code,value,"등급"];
const point = (code:string,value:N):Metric => [code,value,"점"];
function build(id:number, index:number, dept:string, stage:string, track:string,
    quota:N, competition:N, sourceUrl:string, values:Metric[]):AdmissionResult {
  const metrics:AdmissionMetric[] = [];
  for (const [code,value,unit] of values) {
    if (value == null || !Number.isFinite(value) || (unit === "등급" && (value < 1 || value > 9))) continue;
    metrics.push({code,unit,value});
  }
  return {
    // Negative keys stay local. Never construct a public unit URL from a stand-in ID.
    id: -(id*10000+index+1), officialSupplement:true, admissionYear:2026, universityId:id,
    universityName:names[id], recruitmentUnitId:0, recruitmentUnitName:dept,
    phase:stage==="정시"?"JEONGSI":"SUSI", recruitmentGroup:stage, selectionName:track,
    selectionCategory:"", sourceType:"UNIVERSITY", sourceUrl, recruitmentCount:quota,
    competitionRate:competition, metrics,
  };
}

// Osan: 2027 guide, printed p.31, previous year's results. No quota column.
const osanRows = (osan as [string,string,string,number,number,number,N][]).map(
  ([dept,stage,track,low,avg,rate,reserveRank],i)=>({
    ...build(239,i,dept,stage,track,null,rate,"https://iphak.osan.ac.kr/usr/upload/ftp/iphak_2026_in.pdf",
      [grade("GUIDE_AVERAGE",avg),grade("GUIDE_LOW",low)]), reserveRank
  })
);

// Dongyang: final successful applicant, not enrolled-student percentiles.
const dongyangRows = (dongyang as [string,string,string,string,...N[]][]).map(
  ([dept,stage,track,shift,quota,applicantCount,rate,finalRank,reserveRank,school,...scores],i)=>{
    const regular=stage==="정시";
    const page=regular?2889:stage==="수시1차"?2887:2888;
    const values:Metric[]=regular ? [
      ["FINAL_TOP2_PERCENTILE",scores[1],"백분위"], point("FINAL_TOTAL",scores[4]),
      grade("FINAL_TOP2_GRADE",scores[0]), grade("FINAL_SCHOOL",school),
      point("FINAL_SCHOOL_POINTS",scores[2]), point("FINAL_CSAT_POINTS",scores[3])
    ] : [grade("FINAL_SCHOOL",school),point("FINAL_TOTAL",scores[1])];
    const row=build(121,i,dept,stage,track,quota,rate,
      "https://ipsi.dongyang.ac.kr/dongyang_ipsi/"+page+"/subview.do",values);
    return {...row, recruitmentGroup:stage+" "+shift,applicantCount,finalRank,reserveRank,
      selectionCategory:regular?"수능":"학생부교과"};
  }
);

// Gangdong: separate official tables per round and quota class. The college graduate
// column uses a different scale. Do not manufacture school grades from those scores.
const gangdongRows = (gangdong as [string,string,string,N,N,N,N,N,N,N,N,string][]).map(
  ([dept,stage,track,quota,rate,first,low,avg,reserveRank,csatAvg,csatLow,page],i)=>{
    const values:Metric[]=track.endsWith("대졸자")
      ? [point("GRAD_AVERAGE",avg),point("GRAD_FIRST",first),point("GRAD_LOW",low)]
      : [grade("GUIDE_FIRST",first),grade("GUIDE_LOW",low),grade("GUIDE_AVERAGE",avg),
         grade("GUIDE_CSAT_AVG",csatAvg),grade("GUIDE_CSAT_LOW",csatLow)];
    return {...build(10,i,dept,stage,track,quota,rate,
      "https://www.gangdong.ac.kr/ipsi/contents/"+page+".do",values),reserveRank};
  }
);

// KBC, 2026 정시모집 일반전형. The official table reports enrolled students'
// CSAT grades and the final wait-list number. It has no recruitment quota.
const kbcRegular = ([
  ["간호학과(4년)",2.69,5.0,6.5,58],
  ["물리치료학과(3년)",7.5,5.8,5.8,13],
] as const).map(([dept,rate,average,lowest,reserveRank],i)=>({
  ...build(33,i,dept,"정시","일반전형",null,rate,kbSource,
    [grade("KBC_ENROLLED_CSAT_AVG",average),grade("KBC_ENROLLED_CSAT_LOW",lowest)]),
  selectionCategory:"수능",reserveRank
}));

const catalog: AdmissionResult[] = [...gangdongRows,...dongyangRows,...osanRows,...kbcRegular];
type Filters={q?:string|number; phase?:string|number; track?:string|number; kind?:string|number;
  metrics?:string|number; year?:string|number; page?:string|number; size?:string|number};
export function selectOfficial(ids:number[],params:Filters) {
  if(!ids.length || params.kind==="four" || (params.year && Number(params.year)!==2026))return [];
  const words=String(params.q??"").toLowerCase().trim().split(/\s+/);
  const track=String(params.track??"");
  const categories:Record<string,string>={student:"교과",csat:"수능",holistic:"종합",essay:"논술",practical:"실기"};
  return catalog.filter(row=>{
    if(!ids.includes(row.universityId) || (params.phase && row.phase!==params.phase))return false;
    if(params.metrics!=="all" && !row.metrics.length)return false;
    if(track && !row.selectionCategory.includes(categories[track]??""))return false;
    const text=[row.universityName,row.recruitmentUnitName,row.recruitmentGroup,row.selectionName,row.selectionCategory].join(" ").toLowerCase();
    return words.every(w=>text.includes(w));
  });
}

// The server's existing pages are left in place. Fill the tail of the last page
// and subsequent pages, even when the API returns an empty out-of-range page.
export function appendOfficial(base:AdmissionPage, rows:AdmissionResult[], page:number, size:number):AdmissionPage {
  if(!rows.length)return base;
  const first=page*size-base.totalCount;
  const extra=rows.slice(Math.max(0,first),Math.max(0,first+size));
  const totalCount=base.totalCount+rows.length;
  const totalPages=Math.ceil(totalCount/size);
  return {...base,items:[...base.items,...extra],selectedYear:base.selectedYear??2026,
    totalCount,totalPages,page,size,hasNext:page+1<totalPages};
}

const key=(v:string)=>v.replace(/\s+/g,"");
export function addKbcMinimum(row: AdmissionResult): AdmissionResult {
  if(row.universityId!==33 || row.admissionYear!==2026 || row.phase!=="SUSI"
    || row.metrics.some(m=>/STUDENT.*(MIN|LOW|100_CUT)/.test(m.code)))return row;
  const mean=row.metrics.find(m=>m.code==="STUDENT_GRADE_MEAN")?.value;
  const match=kbc.find(([dept,track,rate,avg])=>key(String(dept))===key(row.recruitmentUnitName)
    && key(String(track))===key(row.selectionName) && rate===row.competitionRate && avg===mean);
  if(!match)return row;
  return {...row,sourceUrl:kbSource, metrics:[...row.metrics,
    {code:"STUDENT_GRADE_MIN",value:Number(match[4]),unit:"등급"}]};
}

export const formerNames:Record<string,string>={
  "고구려대학교":"나주대학교","인천재능대학교":"재능대학교","경주대학교":"신경주대학교","서라벌대학교":"신경주대학교",
  "원광보건대학교":"원광대학교","전남도립대학교":"국립목포대학교"
};
export function currentQuery(q:string){
  const [first,...rest]=q.split(/\s+/);
  const old=Object.keys(formerNames).find(n=>first===n||first===n.slice(0,-2));
  return old?[formerNames[old],...rest].join(" "):q;
}
export function currentDirectory(rows:University[]){
  const names=new Set(rows.map(r=>r.name));
  const ko=new Intl.Collator("ko");
  return rows.filter(r=>r.name!=="강원관광대학교"&&!names.has(formerNames[r.name]))
    .sort((a,b)=>ko.compare(a.name,b.name)||a.id-b.id);
}
