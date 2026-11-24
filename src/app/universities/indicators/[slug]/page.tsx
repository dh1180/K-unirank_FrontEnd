import { pageMetadata } from "@/lib/seo.mjs";
import { DataRanking } from "@/components/DataRanking";
import type { RankSearch } from "@/lib/rankings";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
const labels: Record<string,string> = {
  "employment-rate":"취업률",
  "average-tuition":"평균 등록금",
  "scholarship-per-student":"학생 1인당 장학금",
  "dormitory-capacity-rate":"기숙사 수용률",
  "education-cost-per-student":"학생 1인당 교육비",
  "students-per-faculty":"전임교원 1인당 학생 수",
  "faculty-securing-rate":"전임교원 확보율",
};
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata> {
  const {slug}=await params;
  if(!Object.hasOwn(labels,slug)) notFound();
  const label=labels[slug];
  if(!label) notFound();
  return pageMetadata(
    `2026 대학 ${label} 순위 · 대학알리미 공식 지표`,
    `대학알리미 공식 ${label} 지표를 전국 4년제·전문대, 연도·지역별로 한눈에 비교하세요.`,
    `/universities/indicators/${slug}/`,
    [`대학 ${label} 순위`, `2026 ${label}`, `대학알리미 ${label}`, "대학 순위"],
  );
}
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RankSearch>;
}) {
  const { slug } = await params;
  if (!Object.hasOwn(labels,slug)) notFound();
  return <DataRanking slug={slug} search={await searchParams} />;
}
