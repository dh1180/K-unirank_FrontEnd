import type { Metadata } from "next";
import { memberRead, type Member } from "@/lib/member-server";
import { MyPageClient, type Favorite, type FavoriteUnit } from "@/components/MyPageClient";
import { WorkspaceGate } from "@/components/WorkspaceGate";
import "../workspace.css";

export const metadata: Metadata = { title: "마이페이지", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

async function favorites<T>(response: Response | null): Promise<T[] | null> {
  if (!response?.ok) return null;
  const items = await response.json().catch(() => null);
  return Array.isArray(items) ? items : null;
}

export default async function MyPage() {
  const profile = await memberRead("/api/v1/member/me");
  if (!profile?.ok) return <WorkspaceGate unavailable={profile?.status !== 401}/>;
  const member = await profile.json() as Member;
  const [universities, units] = await Promise.all([
    memberRead("/api/v1/member/favorites/universities"),
    memberRead("/api/v1/member/favorites/units"),
  ]);
  if (universities?.status === 401 || units?.status === 401) return <WorkspaceGate/>;
  return <MyPageClient key={member.id} profile={member}
    universities={await favorites<Favorite>(universities)}
    units={await favorites<FavoriteUnit>(units)}/>;
}
