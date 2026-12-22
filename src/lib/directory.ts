import "server-only";
import { apiGet } from "./api";
import type { University } from "./types";
import { currentDirectory, formerNames } from "./official-results";
import { hasNonKoreanQuery, matchKoreanUniversityNames, translateSearchQueryToKorean } from "./i18n-search.mjs";
import { regionLabel } from "./regions.mjs";
import { careerMatch } from "./career-schools.mjs";
import { careerSchools } from "./careernet";
import { dataRanking } from "./rankings";

export type DirectorySchool = University & {
  universityType: string | null;
  establishmentType: string | null;
  unitCount: number;
  majorMatch: boolean;
  careerGroup?: string | null;
};

export async function directoryIndex(q = "") {
  const major = hasNonKoreanQuery(q) ? translateSearchQueryToKorean(q) : q;
  const query = major ? "?major=" + encodeURIComponent(major.slice(0, 100)) : "";
  const list = await apiGet<DirectorySchool[]>("/api/v1/universities/directory" + query);
  const index = new Map<number, DirectorySchool>();
  if (Array.isArray(list)) {
    const metadata = careerSchools();
    for (const school of currentDirectory(list) as DirectorySchool[]) {
      const match = careerMatch(metadata, school);
      index.set(school.id, match ? {
        ...school, careerGroup: match.group,
        establishmentType: school.establishmentType || match.owner,
        universityType: school.universityType || match.type || match.group,
      } : school);
    }
  }
  return index;
}

// Use the same published series as the employment ranking. Never substitute
// an older year's figure for a missing value or sort on a partial data set.
export async function employmentIndex() {
  const values = new Map<number, number>();
  const fetchPage = (page: number) => dataRanking("employment-rate", { page, size: 100 });
  const first = await fetchPage(0);
  if (!first?.items?.length || first.totalCount > 2000 || first.metric?.code !== "EMPLOYMENT_RATE") return values;
  const pages = [first, ...await Promise.all(Array.from(
    { length: Math.ceil(first.totalCount / 100) - 1 }, (_, i) => fetchPage(i + 1),
  ))];
  for (const part of pages) {
    if (!part || part.selectedYear !== first.selectedYear || part.totalCount !== first.totalCount) return new Map<number, number>();
    for (const row of part.items) {
      if (row.year === first.selectedYear && Number.isFinite(row.value) && row.value > 0 && row.value <= 100)
        values.set(row.universityId, row.value);
    }
  }
  return values.size === first.totalCount ? values : new Map<number, number>();
}

export type Filters = { q: string; region: string; owner: string; kind: string; sort: string };

export function filterSchools(rows: DirectorySchool[], { q, region, owner, kind, sort }: Filters, rates: Map<number, number>) {
  const key = q.toLowerCase();
  const aliases = new Set(Object.keys(formerNames).filter(n => n.includes(key)).map(n => formerNames[n]));
  const foreign = new Set(hasNonKoreanQuery(q) ? matchKoreanUniversityNames(q) : []);
  const matches = rows.filter(s => {
    if (region && s.region !== region) return false;
    const establishment = s.establishmentType ?? "";
    if (owner && !establishment.startsWith(owner)) return false;
    const type = s.careerGroup || s.universityType || "";
    if (kind && (!type || (/전문|기능|전공대학/.test(type) ? "college" : "four") !== kind)) return false;
    return !key || s.majorMatch || aliases.has(s.name) || foreign.has(s.name)
      || [s.name, s.shortName, s.region, regionLabel(s.region ?? "")].some(v => v?.toLowerCase().includes(key));
  });
  if (sort === "units") matches.sort((a, b) => b.unitCount - a.unitCount);
  if (sort === "jobs") matches.sort((a, b) => (rates.get(b.id) ?? -1) - (rates.get(a.id) ?? -1));
  return matches;
}
