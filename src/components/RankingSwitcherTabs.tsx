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
    key: "students-per-faculty",
    href: "/universities/indicators/students-per-faculty/",
    label: { ko: "교원당 학생 수", en: "Students per Faculty", ja: "教員あたり学生数", zh: "生师比" },
  },
  {
    key: "faculty-securing-rate",
    href: "/universities/indicators/faculty-securing-rate/",
    label: { ko: "전임교원 확보율", en: "Faculty Ratio", ja: "専任教員確保率", zh: "专任教师比例" },
  },
];

const COPY = {
  ko: ["대학 순위", "순위 기준", "공시 지표"],
  en: ["Rankings", "Ranking criteria", "Indicators"],
  ja: ["大学順位", "ランキング基準", "公示指標"],
  zh: ["大学排名", "排名标准", "公开指标"],
};

export function RankingSwitcherTabs({
  activeKey,
  locale = "ko",
  edition,
}: {
  activeKey: string;
  locale?: SiteLocale;
  edition?: string;
}) {
  const [parent, label, more] = COPY[locale];
  const current = TABS.find(tab => tab.key === activeKey);
  const primary = TABS.slice(0, 2);
  const indicators = TABS.slice(2);
  const indicator = indicators.find(tab => tab.key === activeKey);
  const tabLink = (tab: RankingTabItem) => (
    <Link
      prefetch={false}
      key={tab.key}
      href={localizePath(tab.href, locale)}
      data-ga-event="ranking_hub_open"
      data-ga-param-ranking={tab.key}
      aria-current={tab.key === activeKey ? "page" : undefined}
    >
      {tab.label[locale]}
    </Link>
  );
  return (
    <>
      <div className="rank-title">
        <Link prefetch={false} href={localizePath("/admissions/ranking/", locale)}>{parent}</Link>
        <span aria-hidden="true">/</span>
        <h1>{current?.label[locale] ?? more}</h1>
        {edition && <small>{edition}</small>}
      </div>
      <nav className="rank-sections" aria-label={label}>
        {primary.map(tabLink)}
        <div className="rank-indicators">{indicators.map(tabLink)}</div>
        <details className="rank-more-menu" key={activeKey}>
          <summary className={indicator ? "selected" : undefined}>
            {indicator?.label[locale] ?? more}
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>
          <div>{indicators.map(tabLink)}</div>
        </details>
      </nav>
    </>
  );
}
