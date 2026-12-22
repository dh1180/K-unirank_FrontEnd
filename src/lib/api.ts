import "server-only";
import { currentDirectory, currentQuery, formerNames } from "./official-results";
import { notFound } from "next/navigation";
import { after } from "next/server";
import type {
  AdmissionPage,
  GradeComparison,
  RankingResult,
  University,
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
const PUBLIC_TTL = 300_000;
const NAV_MAX_AGE = 30 * 60_000;

// Only exact public defaults get dedicated slots. Search terms, grade comparisons
// and session data can neither displace these entries nor be served stale.
const REGIONS = "/api/v1/universities/regions";
const DEFAULT_RANKING = "/api/v1/rankings/admissions?kind=four&phase=SUSI&page=0&size=40";
const NAV_PATHS = new Set([
  "/api/v1/admissions/results?metrics=public&page=0&size=20",
  "/api/v1/admissions/results?metrics=all&size=1",
  DEFAULT_RANKING,
  REGIONS,
]);
type Snapshot = {
  base: string;
  value?: unknown;
  expiresAt: number;
  refreshAt: number;
  pending?: Promise<unknown>;
};
const snapshots = new Map<string, Snapshot>();

async function readSnapshot<T>(
  base: string, key: string, load: () => Promise<T | null>,
): Promise<T | null> {
  let entry = snapshots.get(key);
  if (!entry || entry.base !== base) {
    entry = { base, expiresAt: 0, refreshAt: 0 };
    snapshots.set(key, entry);
  }
  const now = Date.now();
  const usable = entry.expiresAt > now;
  if (usable && now < entry.refreshAt) return entry.value as T;

  if (!entry.pending) {
    entry.pending = load().then((value) => {
      if (value !== null) {
        entry.value = value;
        const loadedAt = Date.now();
        entry.refreshAt = loadedAt + PUBLIC_TTL;
        entry.expiresAt = loadedAt + NAV_MAX_AGE;
      } else if (usable) {
        // Back off on upstream errors without extending the hard expiry.
        entry.refreshAt = Date.now() + 15_000;
      }
      return value;
    }).finally(() => { entry.pending = undefined; });
    // Keep the refresh alive after this response, even if the next request
    // has already joined the same in-flight fetch.
    if (usable) after(entry.pending);
  }
  if (usable) return entry.value as T;
  return entry.pending as Promise<T | null>;
}

// The first visit after a deploy may reach a cold ranking or directory.
// Prime just those two public lookups once the landing response has finished.
let lastWarmup: { base: string; until: number } | undefined;
export function warmPublicNavigation() {
  const base = process.env.API_INTERNAL_URL;
  if (!base || (lastWarmup?.base === base && lastWarmup.until > Date.now())) return;
  lastWarmup = { base, until: Date.now() + PUBLIC_TTL };
  after(async () => {
    await Promise.all([apiGet(DEFAULT_RANKING), universityRegions()]);
  });
}

function cacheTtlMs(path: string): number {
  if (path.startsWith("/api/v1/boards/")) return 60_000;
  return PUBLIC_TTL;
}

/**
 * Next.js server fetches Spring Boot's API over the private network.
 * In an unconfigured preview, return null and show an explicit error.
 * We deliberately do NOT point an unconfigured preview at production Django.
 */
export async function apiGet<T>(path: string, missingIs404 = false): Promise<T | null> {
  const base = process.env.API_INTERNAL_URL;
  if (!base) return null;
  if (!missingIs404 && NAV_PATHS.has(path)) {
    return readSnapshot(base, path, async () => {
      const data = await fetchJson<T>(base, path);
      if (path === REGIONS) return Array.isArray(data) && data.every(r => typeof r === "string") ? data : null;
      const page = data as { items?: unknown; totalCount?: number } | null;
      return Array.isArray(page?.items) && Number.isSafeInteger(page?.totalCount) ? data : null;
    });
  }
  if (/^\/api\/v1\/(?:admissions\/compare|member|admin)(?:[/?]|$)/.test(path)) {
    return fetchJson<T>(base, path, missingIs404);
  }
  const cacheKey = `${base}|${path}`;
  const now = Date.now();
  const cached = API_CACHE.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.value as T;
  }
  const data = await fetchJson<T>(base, path, missingIs404);
  if (data !== null) {
    if (API_CACHE.size >= API_CACHE_MAX) {
      const oldestKey = API_CACHE.keys().next().value;
      if (oldestKey !== undefined) API_CACHE.delete(oldestKey);
    }
    API_CACHE.set(cacheKey, { value: data, expiresAt: Date.now() + cacheTtlMs(path) });
  }
  return data;
}

async function fetchJson<T>(base: string, path: string, missingIs404 = false): Promise<T | null> {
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
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function searchAdmissions(
  params: Record<string, string | number | undefined>,
): Promise<AdmissionPage | null> {
  const nextParams = { ...params };
  if (typeof nextParams.q === "string") {
    const q = currentQuery(nextParams.q.trim());
    nextParams.q = hasNonKoreanQuery(q) ? translateSearchQueryToKorean(q) : q;
  }
  return apiGet<AdmissionPage>(`/api/v1/admissions/results?${toQuery(nextParams)}`);
}

export function getUniversity(id: number): Promise<UniversityDetail | null> {
  return apiGet<UniversityDetail>(`/api/v1/universities/${id}`, true);
}
export function universityRegions():Promise<string[]|null> { return apiGet<string[]>(REGIONS); }

export async function universityOverview(
  id: number,
): Promise<UniversityOverview | null> {
  return apiGet<UniversityOverview>(`/api/v1/universities/${id}/overview`);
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

// Refresh every page together. A partial or inconsistent set must never replace
// a complete directory or suppress the successor of a renamed school.
async function loadDirectory(base: string): Promise<University[] | null> {
  const fetchPage=(index:number)=>fetchJson<UniversityPage>(
    base, `/api/v1/universities?${toQuery({page:index,size:100})}`
  );
  const first=await fetchPage(0);
  if (!first || !Array.isArray(first.items) || !Number.isSafeInteger(first.totalPages)
      || first.totalPages < 0 || first.totalPages > Math.max(1, first.totalCount)) return null;
  const rest=await Promise.all(Array.from({length:Math.max(0,first.totalPages-1)},(_,i)=>fetchPage(i+1)));
  if(rest.some(part=>!part || !Array.isArray(part.items) || part.totalCount!==first.totalCount))return null;
  const rows=[...first.items,...rest.flatMap(part=>part?.items??[])];
  if (rows.length !== first.totalCount || rows.some(r => !r || typeof r.name !== "string" || !Number.isSafeInteger(r.id))
      || new Set(rows.map(r=>r.id)).size!==rows.length) return null;
  return currentDirectory(rows);
}

export async function listUniversities(
  q: string,
  page: number,
  region?: string,
): Promise<UniversityPage | null> {
  const base = process.env.API_INTERNAL_URL;
  if (!base) return null;
  const rows = await readSnapshot(base, "directory", () => loadDirectory(base));
  if (!rows) return null;
  const raw=q.trim().toLowerCase();
  const aliases=new Set(Object.keys(formerNames).filter(n=>n.includes(raw)).map(n=>formerNames[n]));
  const intl=new Set(hasNonKoreanQuery(q)?matchKoreanUniversityNames(q):[]);
  const items=rows.filter(item=>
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
  return apiGet<AdmissionPage>(
    `/api/v1/admissions/universities/${id}?${toQuery({ ...nextFilters, page, size: 20, year, metrics })}`, true
  );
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
