import { pageMetadata } from "@/lib/seo.mjs";
import { DataRanking } from "@/components/DataRanking";
import type { RankSearch } from "@/lib/rankings";
export const metadata = pageMetadata("대학 입결 순위 · 공개 입시결과 비교", "공개 입시결과를 바탕으로 대학 입결 순위를 비교하세요. 학년도·지역별로 조회하고 입결 지표의 종류와 원문 출처를 함께 확인할 수 있습니다.", "/admissions/ranking/");
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<RankSearch>;
}) {
  return <DataRanking slug="admissions" search={await searchParams} />;
}
