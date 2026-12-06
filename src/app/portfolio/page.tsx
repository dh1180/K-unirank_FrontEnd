import type { Metadata } from "next";
import { batchAdmissions } from "@/lib/api";
import { getRequestLocale, localizedPageMetadata } from "@/lib/seo-server";
import { PortfolioClient } from "@/components/PortfolioClient";
import { DisplayAd } from "@/components/DisplayAd";

export async function generateMetadata(): Promise<Metadata> {
  const base = await localizedPageMetadata(
    {
      ko: {
        title: "내 원서함 · 2026 정시 가·나·다군 & 수시 6장 시뮬레이션",
        description: "로그인 없이 가·나·다군 3장과 수시 6장 지원 후보 학과의 50%·70% 컷, 등록금, 취업률을 한눈에 비교하고 원서 영수증을 공유하세요.",
      },
      en: {
        title: "My Application Picks · Compare Korean University Majors",
        description: "Compare saved Korean university majors side by side across admission cutoffs, tuition, and employment rates.",
      },
      ja: {
        title: "出願リスト · 韓国大学 志望学科比較ボード",
        description: "保存した韓国大学の学科別カット・学費・就職率を一覧比較できます。",
      },
      zh: {
        title: "志愿清单 · 韩国大学志愿专业对比与录取线模拟",
        description: "一键对比收藏的韩国大学与专业录取分数线、平均学费及就业率。",
      },
    },
    "/portfolio/",
  );
  return {
    ...base,
    robots: { index: false, follow: true },
  };
}

type Search = {
  mode?: string;
  ids?: string;
  score?: string;
};

export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const [raw, locale] = await Promise.all([searchParams, getRequestLocale()]);
  const rawIds = typeof raw.ids === "string" ? raw.ids : "";
  const parsedIds = rawIds
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isInteger(n) && n > 0)
    .slice(0, 12);

  const isSharedView = parsedIds.length > 0;
  const sharedItems = isSharedView ? ((await batchAdmissions(parsedIds)) ?? []) : [];
  const sharedMode = raw.mode === "susi" ? "susi" : "jeongsi";
  const sharedScore = typeof raw.score === "string" ? raw.score.slice(0, 10) : "";

  return (
    <div className="portfolio-page">
      <section className="directory-heading">
        <div>
          <p className="eyebrow">MY APPLICATION PORTFOLIO</p>
          <h1>내 원서함</h1>
          <p>정시 가·나·다군 3장과 수시 6장 후보를 나란히 비교하고, 원서 영수증과 익명 예측 투표로 점검해 보세요.</p>
        </div>
      </section>
      <PortfolioClient
        sharedItems={sharedItems}
        sharedMode={sharedMode}
        sharedScore={sharedScore}
        isSharedView={isSharedView}
        memberEnabled={process.env.MEMBER_FRONTEND_ENABLED === "true"}
        locale={locale}
      />
      <DisplayAd />
    </div>
  );
}
