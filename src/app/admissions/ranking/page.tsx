import { pageMetadata } from "@/lib/seo.mjs";
import { DataRanking } from "@/components/DataRanking";
import type { RankSearch } from "@/lib/rankings";
export const metadata = pageMetadata("대학 입결 순위 · 공개 입시결과 비교", "공개 입시결과 기반 대학 입결 순위를 학년도·지역별로 비교하고 지표 종류와 원문 출처를 확인하세요.", "/admissions/ranking/");
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<RankSearch>;
}) {
  return <DataRanking slug="admissions" search={await searchParams} />;
}
