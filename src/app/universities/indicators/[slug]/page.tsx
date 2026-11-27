import { pageMetadata } from "@/lib/seo.mjs";
import { getRequestLocale } from "@/lib/seo-server";
import { DataRanking } from "@/components/DataRanking";
import type { RankSearch } from "@/lib/rankings";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

const labels: Record<string, { ko: string; en: string; ja: string; zh: string }> = {
  "employment-rate": {
    ko: "취업률",
    en: "Employment Rate",
    ja: "就職率",
    zh: "就业率",
  },
  "average-tuition": {
    ko: "평균 등록금",
    en: "Average Tuition",
    ja: "平均学費",
    zh: "平均学费",
  },
  "scholarship-per-student": {
    ko: "학생 1인당 장학금",
    en: "Scholarship per Student",
    ja: "学生1人当たり奨学金",
    zh: "人均奖学金",
  },
  "dormitory-capacity-rate": {
    ko: "기숙사 수용률",
    en: "Dormitory Capacity Rate",
    ja: "寮収容率",
    zh: "宿舍容纳率",
  },
  "education-cost-per-student": {
    ko: "학생 1인당 교육비",
    en: "Education Cost per Student",
    ja: "学生1人当たり教育費",
    zh: "生均教育费",
  },
  "students-per-faculty": {
    ko: "전임교원 1인당 학생 수",
    en: "Students per Faculty",
    ja: "専任教員1人当たり学生数",
    zh: "生师比",
  },
  "faculty-securing-rate": {
    ko: "전임교원 확보율",
    en: "Full-Time Faculty Ratio",
    ja: "専任教員確保率",
    zh: "专任教师比例",
  },
};

export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getRequestLocale()]);
  if(!Object.hasOwn(labels,slug)) notFound();
  const entry = labels[slug];
  if(!entry) notFound();
  const path = `/universities/indicators/${slug}/`;
  if (locale === "en") {
    return pageMetadata(
      `2026 South Korea University ${entry.en} Rankings`,
      `Compare official Higher Education in Korea ${entry.en.toLowerCase()} across 360+ Korean 4-year universities and colleges by year and region.`,
      path,
      [`Korea university ${entry.en.toLowerCase()}`, `South Korea ${entry.en.toLowerCase()} ranking`, "Korea university rankings"],
      "en",
    );
  }
  if (locale === "ja") {
    return pageMetadata(
      `2026 韓国大学 ${entry.ja}ランキング・大学アリミ公式指標`,
      `韓国大学アリミ公式の${entry.ja}データを全国4年制・専門大学、年度・地域別に一目で比較できます。`,
      path,
      [`韓国大学 ${entry.ja} ランキング`, `2026 韓国大学 ${entry.ja}`, "韓国大学ランキング"],
      "ja",
    );
  }
  if (locale === "zh") {
    return pageMetadata(
      `2026 韩国大学${entry.zh}排名 · 官方公示指标`,
      `对比韩国大学信息公示网官方${entry.zh}数据，按四年制·专科、年份与地区查看韩国360余所高校排名。`,
      path,
      [`韩国大学${entry.zh}排名`, `2026韩国高校${entry.zh}`, "韩国大学排名"],
      "zh",
    );
  }
  return pageMetadata(
    `2026 대학 ${entry.ko} 순위 · 대학알리미 공식 지표`,
    `2026 전국 4년제·전문대 대학알리미 공식 ${entry.ko} 순위를 연도·지역별로 비교하고 원문 출처를 확인하세요.`,
    path,
    [`대학 ${entry.ko} 순위`, `2026 ${entry.ko}`, `대학알리미 ${entry.ko}`, "대학 순위"],
    "ko",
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
