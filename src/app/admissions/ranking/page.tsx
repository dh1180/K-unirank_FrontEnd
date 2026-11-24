import { pageMetadata } from "@/lib/seo.mjs";
import { DataRanking } from "@/components/DataRanking";
import type { RankSearch } from "@/lib/rankings";
export const metadata = pageMetadata("2026 대학 입결 순위 · 4년제·전문대 수시·정시 비교", "2026 전국 4년제·전문대 수시 등급컷과 정시 백분위 순위를 비교하고 반영 기준·출처를 확인하세요.", "/admissions/ranking/", ["2026 대학 입결 순위", "4년제 수시 입결 순위", "4년제 정시 입결 순위", "전문대 입결 순위", "정시 백분위 순위", "수시 등급 순위"]);
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<RankSearch>;
}) {
  return <DataRanking slug="admissions" search={await searchParams} />;
}
