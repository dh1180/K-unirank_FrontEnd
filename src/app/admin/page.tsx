import type {Metadata} from "next";
import { WorkspaceGate } from "@/components/WorkspaceGate";
import "../workspace.css";
import {memberRead,type Member} from "@/lib/member-server";
import {AdminDashboard,type AdminOverview,type AdminListing} from "@/components/AdminDashboard";
import {adminServiceHealth} from "@/lib/admin-server";
export const metadata:Metadata={title:"관리자",robots:{index:false,follow:false}};
export const dynamic="force-dynamic";
export default async function AdminPage({searchParams}:{searchParams?:Promise<Record<string,string|string[]|undefined>>}={}) {
  const result=await memberRead("/api/v1/member/me");
  if (!result?.ok) return <WorkspaceGate admin unavailable={result?.status !== 401}/>;
  const member=await result.json() as Member;
  if (!member.admin) return <WorkspaceGate admin denied/>;
  const params=await searchParams??{};
  const value=(key:string)=>typeof params[key]==="string"?params[key] as string:"";
  const tab=["overview","ai","members","quality"].includes(value("tab"))?value("tab"):"overview";
  const q=value("q").slice(0,80),state=["active","inactive","admin"].includes(value("state"))?value("state"):"all";
  const kind=["sentinel","shingyeongju","range"].includes(value("kind"))?value("kind"):"sentinel";
  const status = ["success","input","error"].includes(value("status")) ? value("status") : "all";
  const order = value("order") === "slow" ? "slow" : "recent";
  const page=Math.min(10000,Math.max(0,Number.parseInt(value("page"))||0));
  const [response, services] = await Promise.all([
    memberRead("/api/v1/admin/overview"),
    tab === "overview" ? adminServiceHealth() : Promise.resolve([]),
  ]);
  if (!response?.ok) return <WorkspaceGate admin unavailable/>;
  let listing:AdminListing|null=null;
  if(tab==="members"||tab==="quality") {
    const search=new URLSearchParams(tab==="members"?{q,state,page:String(page)}:{kind,page:String(page)});
    const rows=await memberRead(`/api/v1/admin/${tab}?${search}`);
    if(rows?.ok)listing=await rows.json() as AdminListing;
  }
  return <AdminDashboard data={await response.json() as AdminOverview} services={services} listing={listing} tab={tab} q={q} state={state} kind={kind} status={status} order={order} page={page}/>;
}
