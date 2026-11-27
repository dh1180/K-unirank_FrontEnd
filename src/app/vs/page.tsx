import type { Metadata } from "next";
import VsClient from "@/components/VsClient";
import { DisplayAd } from "@/components/DisplayAd";
import { localizedPageMetadata } from "@/lib/seo-server";

export async function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata(
    {
      ko: {
        title: "대학 VS 투표 · 1:1 대학 선호도 대결·나만의 TOP10",
        description: "전국 363개 대학 중 두 대학을 1:1로 비교 선택하고, 내 취향이 반영된 대학 TOP10과 실시간 선호도 순위를 확인하세요.",
        keywords: ["대학 VS 투표", "대학 월드컵", "대학 선호도 투표", "나만의 대학 순위"],
      },
      en: {
        title: "South Korea University VS Vote · 1:1 Preference Battle",
        description: "Vote 1-on-1 between 363 South Korean universities, compare admission cutoffs side-by-side, and build your personal TOP 10.",
        keywords: ["Korea university VS vote", "South Korea university battle", "Korean university preference"],
      },
      ja: {
        title: "韓国大学VS投票・1対1選好度バトル・自分だけのTOP10",
        description: "韓国363大学から2校を1対1で比較投票し、入試結果を参考にしながら自分だけの韓国大学TOP10を作成できます。",
        keywords: ["韓国大学 VS投票", "韓国大学 選好度", "韓国大学 TOP10"],
      },
      zh: {
        title: "韩国大学VS投票 · 1对1偏好度对决与专属TOP10",
        description: "在韩国363所大学中进行1对1趣味对比投票，边看参考录取线边生成你的专属韩国大学TOP10榜单。",
        keywords: ["韩国大学VS投票", "韩国大学偏好度", "韩国大学TOP10"],
      },
    },
    "/vs/",
  );
}

export default function VotingPage() {
  return (
    <>
      <VsClient />
      <DisplayAd />
    </>
  );
}
