import Link from "next/link";
import { localizePath, type SiteLocale } from "@/lib/i18n.mjs";

const LABELS: Record<SiteLocale, { overview: string; admissions: string }> = {
  ko: { overview: "대학 개요 · 공시지표", admissions: "2026 수시·정시 학과별 입결" },
  en: { overview: "Overview & Official Indicators", admissions: "2026 Department Cutoffs" },
  ja: { overview: "大学概要・公示指標", admissions: "2026 学科別入試結果" },
  zh: { overview: "大学概况·公示指标", admissions: "2026 专业录取分数线" },
};

export function UniversityProfileTabs({
  id,
  active,
  locale = "ko",
}: {
  id: number | string;
  active: "overview" | "admissions";
  locale?: SiteLocale;
}) {
  const copy = LABELS[locale] ?? LABELS.ko;
  return (
    <nav className="unified-subtabs" aria-label="대학 상세 메뉴">
      <Link
        href={localizePath(`/universities/${id}/`, locale)}
        className={`unified-subtab ${active === "overview" ? "active" : ""}`}
        aria-current={active === "overview" ? "page" : undefined}
      >
        {copy.overview}
      </Link>
      <Link
        href={localizePath(`/admissions/university/${id}/`, locale)}
        className={`unified-subtab ${active === "admissions" ? "active" : ""}`}
        aria-current={active === "admissions" ? "page" : undefined}
      >
        {copy.admissions}
      </Link>
    </nav>
  );
}
