"use client";

import Link from "next/link";
import { Icon } from "@/components/Icon";
import { comparePath, useSchoolIds } from "@/components/SchoolActions";
import { localizePath, type SiteLocale } from "@/lib/i18n.mjs";
import type { Filters } from "@/lib/directory";

const words = {
  ko: {
    tabs: ["대학", "관심 대학", "대학 비교"], search: "검색", hint: "대학명, 학과명, 지역을 검색하세요",
    owner: "설립 유형", owners: ["전체", "국립", "공립", "사립"], region: "전국",
    types: ["전체 대학군", "4년제", "전문대"], sort: ["대학명순", "모집단위 많은 순", "취업률 높은 순"],
  },
  en: {
    tabs: ["Universities", "Favorites", "Compare"], search: "Search", hint: "University, major or region",
    owner: "Ownership", owners: ["All", "National", "Public", "Private"], region: "All regions",
    types: ["All types", "4-year", "College"], sort: ["Name", "Most programs", "Employment rate"],
  },
  ja: {
    tabs: ["大学", "お気に入り", "大学比較"], search: "検索", hint: "大学名、学科、地域で検索",
    owner: "設立区分", owners: ["すべて", "国立", "公立", "私立"], region: "全国",
    types: ["全大学", "4年制", "専門大学"], sort: ["大学名順", "募集単位数順", "就職率順"],
  },
  zh: {
    tabs: ["大学", "收藏大学", "大学比较"], search: "搜索", hint: "搜索大学、专业或地区",
    owner: "办学类型", owners: ["全部", "国立", "公立", "私立"], region: "全国",
    types: ["全部大学", "四年制", "专科"], sort: ["大学名称", "招生单位数量", "就业率"],
  },
};

type Props = { locale: SiteLocale; view: string };
export function DirectoryTabs({ locale, view }: Props) {
  const base = localizePath("/universities/", locale);
  const ids = useSchoolIds();
  const hrefs = [base, base + "?view=favorites", comparePath(locale, ids)];
  return <nav className="ku-school-tabs" aria-label={words[locale].tabs[0]}>
    {words[locale].tabs.map((label, i) => <Link key={label} prefetch={false} href={hrefs[i]}
      aria-current={view === ["", "favorites", "compare"][i] ? "page" : undefined}>{label}</Link>)}
  </nav>;
}

export function DirectoryFilters({ locale, view, filters, regions, withRates, limited }: Props & {
  filters: Filters; regions: string[][]; withRates: boolean; limited: boolean;
}) {
  const t = words[locale];
  const { q, region, owner, kind, sort } = filters;
  return <form action={localizePath("/universities/", locale)} method="get"
    data-ga-submit="university_search" data-ga-search-field="q" data-async-scroll="false"
    className="ku-school-filters" aria-label={t.hint}>
    {view && <input type="hidden" name="view" value={view} />}
    <div className="ku-school-search">
      <Icon name="search" size={20} />
      <input id="university-q" name="q" type="search" aria-label={t.hint}
        defaultValue={q} placeholder={t.hint} maxLength={100} />
      <button type="submit">{t.search}</button>
    </div>
    <div className="ku-school-options" onChange={e => e.currentTarget.closest("form")?.requestSubmit()}>
      <div role="radiogroup" aria-label={t.owner} className="ku-school-owners">
        {["", "국립", "공립", "사립"].map((value, i) => <label key={value}>
          <input type="radio" name="owner" value={value} disabled={limited} defaultChecked={value === owner} />
          <span>{t.owners[i]}</span>
        </label>)}
      </div>
      <select aria-label={t.region} name="region" defaultValue={region}>
        <option value="">{t.region}</option>
        {regions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
      </select>
      <select aria-label={t.types[0]} name="kind" defaultValue={kind} disabled={limited}>
        {["", "four", "college"].map((v, i) => <option value={v} key={v}>{t.types[i]}</option>)}
      </select>
      <select name="sort" aria-label={t.sort[0]} defaultValue={sort} disabled={limited}>
        {["", "units", "jobs"].map((v, i) => <option value={v} key={v}
          disabled={v === "jobs" && !withRates}>{t.sort[i]}</option>)}
      </select>
    </div>
  </form>;
}
