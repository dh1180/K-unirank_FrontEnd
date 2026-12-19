import "server-only";
import { cache } from "react";
import { appendOfficial, currentDirectory, currentQuery, formerNames, selectOfficial, supplementIds } from "./official-results";
import { notFound } from "next/navigation";
import type {
  AdmissionPage,
  GradeComparison,
  RankingResult,
  UniversityPage,
  UniversityDetail,
  UniversityOverview,
} from "@/lib/types";
import { toQuery } from "@/lib/query.mjs";
import {
  hasNonKoreanQuery,
  matchKoreanUniversityNames,
  translateSearchQueryToKorean,
} from "@/lib/i18n-search.mjs";

const API_CACHE_MAX = 200;
const API_CACHE = new Map<string, { value: unknown; expiresAt: number }>();

function cacheTtlMs(path: string): number {
  if (path.startsWith("/api/v1/boards/")) return 60_000;
  return 300_000;
}

/**
 * Next.js server fetches Spring Boot's API over the private network.
 * In an unconfigured preview, return null and show an explicit error.
 * We deliberately do NOT point an unconfigured preview at production Django.
 */
export async function apiGet<T>(path: string, missingIs404 = false): Promise<T | null> {
  const base = process.env.API_INTERNAL_URL;
  if (!base) return null;
  const cacheKey = `${base}|${path}`;
  const now = Date.now();
  const cached = API_CACHE.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.value as T;
  }
  let response: Response;
  try {
    const url = new URL(path, base);
    response = await fetch(url, {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return null;
  }
  // An upstream 404 is different from a network outage or invalid JSON.
  if (missingIs404 && response.status === 404) notFound();
  if (!response.ok) return null;
  try {
    const data = (await response.json()) as T;
    if (API_CACHE.size >= API_CACHE_MAX) {
      const oldestKey = API_CACHE.keys().next().value;
      if (oldestKey !== undefined) API_CACHE.delete(oldestKey);
    }
    API_CACHE.set(cacheKey, { value: data, expiresAt: Date.now() + cacheTtlMs(path) });
    return data;
  } catch {
    return null;
  }
}

// KBC already has rolling admissions. Only its 2026 regular table is supplemental.
// Retire each table based on the entire publication scope, never a search result.
const needsSupplement = cache(async (id:number) => {
  if(!supplementIds.includes(id))return false;
  const phase = id===33 ? "&phase=JEONGSI" : "";
  const existing = await apiGet<AdmissionPage>(
    `/api/v1/admissions/universities/${id}?page=0&size=1&year=2026&metrics=all${phase}`
  );
  return existing?.totalCount===0;
});

export async function searchAdmissions(
  params: Record<string, string | number | undefined>,
): Promise<AdmissionPage | null> {
  const nextParams = { ...params };
  if (typeof nextParams.q === "string") {
    const q = currentQuery(nextParams.q.trim());
    nextParams.q = hasNonKoreanQuery(q) ? translateSearchQueryToKorean(q) : q;
  }
  const [direct, enabled] = await Promise.all([
    apiGet<AdmissionPage>(`/api/v1/admissions/results?${toQuery(nextParams)}`),
    Promise.all(supplementIds.map(id=>needsSupplement(id))),
  ]);
  if (!direct || (direct.selectedYear && direct.selectedYear !== 2026))return direct;
  const rows = selectOfficial(supplementIds.filter((_,i)=>enabled[i]),nextParams);
  return appendOfficial(direct, rows, Number(params.page??0), Number(params.size??60));
}

export function getUniversity(id: number): Promise<UniversityDetail | null> {
  return apiGet<UniversityDetail>(`/api/v1/universities/${id}`, true);
}
export function universityRegions():Promise<string[]|null> { return apiGet<string[]>("/api/v1/universities/regions"); }

export async function universityOverview(
  id: number,
): Promise<UniversityOverview | null> {
  const [overview, enabled]=await Promise.all([
    apiGet<UniversityOverview>(`/api/v1/universities/${id}/overview`), needsSupplement(id)
  ]);
  if(!overview || !enabled)return overview;
  const existing = overview.admissions;
  if(existing?.year && existing.year!==2026)return overview;
  if(id===33 && existing?.resultCount){
    if(existing.jeongsiCount!==0)return overview;
    const extra=selectOfficial([id],{phase:"JEONGSI"}).length;
    return {...overview,admissions:{...existing,resultCount:existing.resultCount+extra,jeongsiCount:extra}};
  }
  if(existing?.resultCount)return overview;
  const rows=selectOfficial([id],{});
  const susiCount=rows.filter(r=>r.phase==="SUSI").length;
  return {...overview,admissions:{year:2026,resultCount:rows.length,susiCount,
    jeongsiCount:rows.length-susiCount,ranges:[]}};
}

export type OfficialPdf = {
  title: string;
  url: string;
  year?: number | null;
  phase?: string | null;
};

export type UniversityCriteria = {
  available: boolean;
  universityId: number;
  university?: string;
  year?: number;
  admissionsUrl?: string | null;
  guidePageUrl?: string | null;
  resultsPageUrl?: string | null;
  officialPdfs?: OfficialPdf[];
  sourceUrl?: string | null;
  csatMinimum?: string;
  susiReflection?: string;
  jeongsiReflection?: string;
  susiSelectiveHold?: boolean;
  susiHoldReason?: string | null;
  jeongsiSelectiveHold?: boolean;
  jeongsiHoldReason?: string | null;
};

export function universityCriteria(
  id: number,
): Promise<UniversityCriteria | null> {
  return apiGet<UniversityCriteria>(`/api/v1/universities/${id}/criteria`);
}

export async function listUniversities(
  q: string,
  page: number,
  region?: string,
): Promise<UniversityPage | null> {
  // Sort the complete directory before slicing. An incomplete page set must not
  // silently shrink the directory or suppress the successor of an old school.
  const fetchPage=(index:number)=>apiGet<UniversityPage>(
    `/api/v1/universities?${toQuery({page:index,size:100})}`
  );
  const first=await fetchPage(0);
  if (!first)return null;
  const rest=await Promise.all(Array.from({length:Math.max(0,first.totalPages-1)},(_,i)=>fetchPage(i+1)));
  if(rest.some(part=>!part || part.totalCount!==first.totalCount))return null;
  const rows=[...first.items,...rest.flatMap(part=>part?.items??[])];
  if(rows.length!==first.totalCount || new Set(rows.map(r=>r.id)).size!==rows.length)return null;
  const raw=q.trim().toLowerCase();
  const aliases=new Set(Object.keys(formerNames).filter(n=>n.includes(raw)).map(n=>formerNames[n]));
  const intl=new Set(hasNonKoreanQuery(q)?matchKoreanUniversityNames(q):[]);
  const items=currentDirectory(rows).filter(item=>
    (!region || item.region===region) && (!raw || item.name.toLowerCase().includes(raw)
      || aliases.has(item.name) || intl.has(item.name))
  );
  const size=20, totalCount=items.length, start=page*size;
  return {items:items.slice(start,start+size),page,size,totalCount,
    totalPages:Math.ceil(totalCount/size),hasNext:start+size<totalCount};
}

export function compareGrades(
  params: Record<string, string | number | undefined>,
): Promise<GradeComparison | null> {
  return apiGet<GradeComparison>(
    `/api/v1/admissions/compare?${toQuery(params)}`,
  );
}

export async function universityAdmissions(
  id: number,
  page: number,
  year?: number,
  metrics: string = "public",
  filters: { q?: string; phase?: string; track?: string } = {},
): Promise<AdmissionPage | null> {
  const nextFilters = { ...filters };
  if (nextFilters.q && hasNonKoreanQuery(nextFilters.q)) {
    nextFilters.q = translateSearchQueryToKorean(nextFilters.q);
  }
  const [direct,enabled]=await Promise.all([
    apiGet<AdmissionPage>(
      `/api/v1/admissions/universities/${id}?${toQuery({ ...nextFilters, page, size: 20, year, metrics })}`, true
    ), needsSupplement(id)
  ]);
  if(!direct || !enabled || (direct.selectedYear && direct.selectedYear!==2026))return direct;
  const rows=selectOfficial([id],{...nextFilters,year,metrics});
  return appendOfficial(direct,rows,page,20);
}

export function unitAdmissions(
  id: number,
  page: number,
  year?: number,
  metrics: string = "public",
): Promise<AdmissionPage | null> {
  return apiGet<AdmissionPage>(
    `/api/v1/admissions/units/${id}?${toQuery({ page, size: 20, year, metrics })}`,
    true,
  );
}

export function ranking(
  slug: string,
  limit: number,
  kind?: "four" | "college" | "all",
): Promise<RankingResult | null> {
  const safeSlug = encodeURIComponent(slug);
  const capped = Math.min(500, Math.max(1, limit));
  const kindParam = kind && ["four", "college", "all"].includes(kind) ? `&kind=${kind}` : "";
  return apiGet<RankingResult>(
    `/api/v1/boards/${safeSlug}/ranking?limit=${capped}${kindParam}`,
  );
}
