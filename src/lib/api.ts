import "server-only";
import { notFound } from "next/navigation";
import type {
  AdmissionPage,
  GradeComparison,
  PortfolioBatchItem,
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

export async function searchAdmissions(
  params: Record<string, string | number | undefined>,
): Promise<AdmissionPage | null> {
  const nextParams = { ...params };
  if (typeof nextParams.q === "string" && hasNonKoreanQuery(nextParams.q)) {
    nextParams.q = translateSearchQueryToKorean(nextParams.q);
  }
  const direct = await apiGet<AdmissionPage>(`/api/v1/admissions/results?${toQuery(nextParams)}`);
  if (direct && direct.items.length === 0 && typeof nextParams.q === "string") {
    const tokens = nextParams.q.trim().split(/\s+/).filter(Boolean);
    if (tokens.length >= 2) {
      const [first, ...rest] = tokens;
      const expanded = await apiGet<AdmissionPage>(
        `/api/v1/admissions/results?${toQuery({ ...nextParams, q: first, page: 0, size: 100 })}`,
      );
      if (expanded && expanded.items.length > 0) {
        const needles = rest.map((t) => t.toLowerCase());
        const filtered = expanded.items.filter((item) => {
          const hay = `${item.universityName} ${item.recruitmentUnitName} ${item.selectionName} ${item.selectionCategory}`.toLowerCase();
          return needles.every((n) => hay.includes(n));
        });
        const size = Number(nextParams.size ?? 20) || 20;
        const page = Math.max(0, Number(nextParams.page ?? 0) || 0);
        return {
          ...expanded,
          items: filtered.slice(page * size, (page + 1) * size),
          page,
          size,
          totalCount: filtered.length,
          totalPages: Math.max(1, Math.ceil(filtered.length / size)),
        };
      }
    }
  }
  return direct;
}

export function getUniversity(id: number): Promise<UniversityDetail | null> {
  return apiGet<UniversityDetail>(`/api/v1/universities/${id}`, true);
}
export function universityRegions():Promise<string[]|null> { return apiGet<string[]>("/api/v1/universities/regions"); }

export function universityOverview(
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

export async function listUniversities(
  q: string,
  page: number,
  region?: string,
): Promise<UniversityPage | null> {
  if (hasNonKoreanQuery(q)) {
    const matchedNames = matchKoreanUniversityNames(q);
    if (matchedNames.length > 0) {
      const first = await apiGet<UniversityPage>(
        `/api/v1/universities?${toQuery({ page: 0, region, size: 100 })}`,
      );
      if (!first) return null;
      let allItems = [...first.items];
      if (first.totalPages > 1) {
        const rest = await Promise.all(
          Array.from({ length: first.totalPages - 1 }, (_, i) =>
            apiGet<UniversityPage>(
              `/api/v1/universities?${toQuery({ page: i + 1, region, size: 100 })}`,
            ),
          ),
        );
        for (const p of rest) {
          if (p?.items) allItems = allItems.concat(p.items);
        }
      }
      const rank = new Map(matchedNames.map((name, idx) => [name, idx]));
      const filtered = allItems
        .filter((item) => rank.has(item.name))
        .sort((a, b) => (rank.get(a.name) ?? 9999) - (rank.get(b.name) ?? 9999));
      const size = 20;
      const safePage = Math.max(0, page);
      const start = safePage * size;
      return {
        ...first,
        items: filtered.slice(start, start + size),
        page: safePage,
        size,
        totalCount: filtered.length,
        totalPages: Math.max(1, Math.ceil(filtered.length / size)),
      };
    }
  }
  return apiGet<UniversityPage>(
    `/api/v1/universities?${toQuery({ q, page, region, size: 20 })}`,
  );
}

export function compareGrades(
  params: Record<string, string | number | undefined>,
): Promise<GradeComparison | null> {
  return apiGet<GradeComparison>(
    `/api/v1/admissions/compare?${toQuery(params)}`,
  );
}

export function batchAdmissions(ids: number[]): Promise<PortfolioBatchItem[] | null> {
  const clean = [...new Set(ids.filter((n) => Number.isInteger(n) && n > 0))].slice(0, 16);
  if (!clean.length) return Promise.resolve([]);
  return apiGet<PortfolioBatchItem[]>(`/api/v1/admissions/batch?ids=${clean.join(",")}`);
}

export function universityAdmissions(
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
    `/api/v1/admissions/universities/${id}?${toQuery({ ...nextFilters, page, size: 20, year, metrics })}`,
    true,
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
