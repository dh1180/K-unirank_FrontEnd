import Link from "next/link";
import { localizePath, type SiteLocale } from "@/lib/i18n.mjs";

type RankingTabItem = {
  key: string;
  href: string;
  label: Record<SiteLocale, string>;
};

const TABS: RankingTabItem[] = [
  {
    key: "admissions",
    href: "/admissions/ranking/",
    label: { ko: "입결 순위", en: "Admissions", ja: "入試順位", zh: "录取线排名" },
  },
  {
    key: "preference",
    href: "/ranking/",
    label: { ko: "선호도 순위", en: "Preference", ja: "選好度順位", zh: "偏好度排名" },
  },
  {
    key: "employment-rate",
    href: "/universities/indicators/employment-rate/",
    label: { ko: "취업률", en: "Employment", ja: "就職率", zh: "就业率" },
  },
  {
    key: "average-tuition",
    href: "/universities/indicators/average-tuition/",
    label: { ko: "평균 등록금", en: "Tuition", ja: "平均学費", zh: "平均学费" },
  },
  {
    key: "scholarship-per-student",
    href: "/universities/indicators/scholarship-per-student/",
    label: { ko: "장학금", en: "Scholarship", ja: "奨学金", zh: "奖学金" },
  },
  {
    key: "dormitory-capacity-rate",
    href: "/universities/indicators/dormitory-capacity-rate/",
    label: { ko: "기숙사 수용률", en: "Dormitory", ja: "寮収容率", zh: "宿舍容纳率" },
  },
  {
    key: "education-cost-per-student",
    href: "/universities/indicators/education-cost-per-student/",
    label: { ko: "1인당 교육비", en: "Edu Spend", ja: "教育費", zh: "生均教育费" },
  },
  {
    key: "hub",
    href: "/rankings/",
    label: { ko: "전체 기준", en: "All Metrics", ja: "全指標一覧", zh: "全部榜单" },
  },
];

export function RankingSwitcherTabs({
  activeKey,
  locale = "ko",
}: {
  activeKey: string;
  locale?: SiteLocale;
}) {
  return (
    <nav className="unified-subtabs ranking-switcher-tabs" aria-label="순위 기준 빠른 전환">
      {TABS.map((tab) => {
        const isActive = tab.key === activeKey;
        return (
          <Link
            key={tab.key}
            href={localizePath(tab.href, locale)}
            className={`unified-subtab ${isActive ? "active" : ""}`}
            aria-current={isActive ? "page" : undefined}
          >
            {tab.label[locale] ?? tab.label.ko}
          </Link>
        );
      })}
    </nav>
  );
}
