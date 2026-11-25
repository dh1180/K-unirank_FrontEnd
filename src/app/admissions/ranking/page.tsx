import { localizedPageMetadata } from "@/lib/seo-server";
import type { Metadata } from "next";
import { DataRanking } from "@/components/DataRanking";
import type { RankSearch } from "@/lib/rankings";

export async function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata(
    {
      ko: {
        title: "2026 대학 입결 순위 · 4년제·전문대 수시·정시 비교",
        description: "2026 전국 4년제·전문대 수시 등급컷과 정시 백분위 순위를 비교하고 반영 기준·출처를 확인하세요.",
        keywords: ["2026 대학 입결 순위", "4년제 수시 입결 순위", "4년제 정시 입결 순위", "전문대 입결 순위", "정시 백분위 순위", "수시 등급 순위"],
      },
      en: {
        title: "2026 South Korea University Admission Cutoff Rankings · Susi & Jeongsi",
        description: "Compare 2026 official Susi GPA and Jeongsi CSAT percentile rankings across Korean 4-year universities and colleges with source criteria.",
        keywords: ["Korea university admission cutoff ranking", "Korean CSAT ranking", "Susi GPA ranking", "2026 Korea university cutoffs"],
      },
      ja: {
        title: "2026 韓国大学入試結果ランキング・随時等級・定時百分位比較",
        description: "2026年韓国4年制・専門大学の随時内申等級カットと定時修能百分位ランキングを反映基準・公式出典とともに比較できます。",
        keywords: ["韓国大学 入試順位", "韓国 4年制 随時 定時 ランキング", "修能百分位 順位"],
      },
      zh: {
        title: "2026 韩国大学录取分数线排名 · 四年制·专科随时与定时对比",
        description: "对比2026年韩国四年制与专科高校随时内申等级线及定时修能百分位排名，附带官方反映标准与数据来源。",
        keywords: ["2026韩国大学录取分数线排名", "韩国修能百分位排名", "韩国随时等级线排名"],
      },
    },
    "/admissions/ranking/",
  );
}
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<RankSearch>;
}) {
  return <DataRanking slug="admissions" search={await searchParams} />;
}
