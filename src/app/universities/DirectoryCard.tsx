import Link from "next/link";
import { UniversityLogo } from "@/components/UniversityLogo";
import { SchoolActions } from "@/components/SchoolActions";
import { EstablishmentBadge } from "@/components/EstablishmentBadge";
import { localizePath, type SiteLocale } from "@/lib/i18n.mjs";
import { translateServerText, translateServerUniversity } from "@/lib/seo-server";
import { regionLabel } from "@/lib/regions.mjs";
import type { DirectorySchool } from "@/lib/directory";
import type { University } from "@/lib/types";

type Card = University & Partial<DirectorySchool>;
const labels = {
  ko: ["모집단위", "학과별 입결", "취업률", "미공개"],
  en: ["Programs", "Admissions", "Employment", "N/A"],
  ja: ["募集単位", "学科別入試", "就職率", "非公開"],
  zh: ["招生单位", "专业录取", "就业率", "未公开"],
};
export function DirectoryCard({ item, locale, rate, ratesAvailable }: {
  item: Card; locale: SiteLocale; rate?: number; ratesAvailable: boolean;
}) {
  const title = translateServerUniversity(item.name, locale);
  const sub = locale === "ko" ? translateServerUniversity(item.name, "en") : item.name;
  const t = (value: string) => translateServerText(value, locale);
  const [units, admissions, employment, unavailable] = labels[locale];
  const subtitle = sub !== title ? sub : (item.careerGroup || item.universityType);
  return <article className="school-card">
    <Link prefetch={false} className="ku-school-profile" href={localizePath(`/universities/${item.id}/`, locale)}
      data-ga-event="university_open" data-ga-param-university={item.name} data-ga-param-region={item.region ?? ""}>
      <UniversityLogo id={item.id} name={title} logoPath={item.logoPath} />
      <div>
        <h2>{title}</h2>
        {subtitle && <small lang={sub !== title && locale === "ko" ? "en" : undefined}>{t(subtitle)}</small>}
      </div>
    </Link>
    <div className="ku-school-meta">
      <span><EstablishmentBadge type={item.establishmentType} region={regionLabel(item.region || "")} locale={locale} /></span>
      {ratesAvailable && <strong>{employment} {rate == null ? unavailable : rate.toFixed(1) + "%"}</strong>}
    </div>
    <div className="ku-school-footer">
      <Link prefetch={false} href={localizePath(`/admissions/university/${item.id}/`, locale)}>
        {item.unitCount != null ? units + " " + item.unitCount : admissions}
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" stroke="currentColor" fill="none" strokeWidth="1.5"><path d="m6 3 5 5-5 5"/></svg>
      </Link>
      <SchoolActions id={item.id} name={title} locale={locale} />
    </div>
  </article>;
}
