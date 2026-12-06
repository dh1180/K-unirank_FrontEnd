"use client";

export type PortfolioMode = "jeongsi" | "susi";

export type PortfolioSavedItem = {
  resultId: number;
  unitId: number;
  universityId: number;
  universityName: string;
  unitName: string;
  phase: "SUSI" | "JEONGSI";
  group: string; // "가군" | "나군" | "다군" | ""
  selectionName: string;
  cut50: number | null;
  cut70: number | null;
  unit: string;
  addedAt: number;
};

export type PortfolioState = {
  items: PortfolioSavedItem[];
  jeongsiScore: string;
  susiGrade: string;
};

const STORAGE_KEY = "kunirank_portfolio_v1";
const VOTER_KEY = "kunirank_voter_v1";
export const PORTFOLIO_CHANGE_EVENT = "kunirank-portfolio-change";
const MAX_ITEMS = 16;

function safeParse(raw: string | null): PortfolioState {
  if (!raw) return { items: [], jeongsiScore: "", susiGrade: "" };
  try {
    const parsed = JSON.parse(raw) as Partial<PortfolioState>;
    const items = Array.isArray(parsed.items)
      ? parsed.items.filter((x) => x && typeof x.resultId === "number" && x.resultId > 0).slice(0, MAX_ITEMS)
      : [];
    return {
      items,
      jeongsiScore: typeof parsed.jeongsiScore === "string" ? parsed.jeongsiScore : "",
      susiGrade: typeof parsed.susiGrade === "string" ? parsed.susiGrade : "",
    };
  } catch {
    return { items: [], jeongsiScore: "", susiGrade: "" };
  }
}

export function readPortfolio(): PortfolioState {
  if (typeof window === "undefined") return { items: [], jeongsiScore: "", susiGrade: "" };
  return safeParse(window.localStorage.getItem(STORAGE_KEY));
}

export function writePortfolio(next: PortfolioState): void {
  if (typeof window === "undefined") return;
  const trimmed: PortfolioState = {
    ...next,
    items: next.items.slice(0, MAX_ITEMS),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    window.dispatchEvent(new CustomEvent(PORTFOLIO_CHANGE_EVENT, { detail: trimmed }));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export function hasPortfolioResult(resultId: number): boolean {
  return readPortfolio().items.some((i) => i.resultId === resultId);
}

export function togglePortfolioItem(item: Omit<PortfolioSavedItem, "addedAt">): { added: boolean; count: number } {
  const current = readPortfolio();
  const exists = current.items.some((i) => i.resultId === item.resultId);
  const nextItems = exists
    ? current.items.filter((i) => i.resultId !== item.resultId)
    : [...current.items, { ...item, addedAt: Date.now() }].slice(-MAX_ITEMS);
  writePortfolio({ ...current, items: nextItems });
  return { added: !exists, count: nextItems.length };
}

export function removePortfolioResult(resultId: number): void {
  const current = readPortfolio();
  writePortfolio({ ...current, items: current.items.filter((i) => i.resultId !== resultId) });
}

export function savePortfolioScores(jeongsiScore: string, susiGrade: string): void {
  const current = readPortfolio();
  writePortfolio({ ...current, jeongsiScore, susiGrade });
}

export function getOrCreateVoterKey(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.localStorage.getItem(VOTER_KEY);
    if (existing && /^[a-f0-9]{32}$/.test(existing)) return existing;
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    window.localStorage.setItem(VOTER_KEY, hex);
    return hex;
  } catch {
    return "00000000000000000000000000000001";
  }
}

export function buildPortfolioSig(mode: PortfolioMode, ids: number[]): string {
  const sorted = [...new Set(ids.filter((n) => n > 0))].sort((a, b) => a - b).slice(0, 12);
  if (!sorted.length) return "";
  return `${mode === "jeongsi" ? "j" : "s"}_${sorted.map((n) => n.toString(36)).join("-")}`;
}

export function buildShareQuery(params: {
  mode: PortfolioMode;
  ids: number[];
  score?: string;
}): string {
  const cleanIds = [...new Set(params.ids.filter((n) => n > 0))].slice(0, 12);
  const search = new URLSearchParams();
  search.set("mode", params.mode);
  search.set("ids", cleanIds.join(","));
  if (params.score && params.score.trim()) {
    search.set("score", params.score.trim());
  }
  return search.toString();
}

export function evaluateFit(
  score: number | null,
  cut50: number | null,
  cut70: number | null,
  isJeongsi: boolean,
): { tier: "SAFE" | "FIT" | "REACH" | "UPWARD" | "INFO"; label: string } {
  const ref = cut70 ?? cut50;
  if (score == null || !Number.isFinite(score) || ref == null) {
    return { tier: "INFO", label: "점수 미입력" };
  }
  const top = cut50 ?? ref;
  if (isJeongsi) {
    if (score >= top + 1.5) return { tier: "SAFE", label: "안정" };
    if (score >= ref) return { tier: "FIT", label: "적정" };
    if (score >= ref - 2.5) return { tier: "REACH", label: "소신" };
    return { tier: "UPWARD", label: "상향" };
  }
  if (score <= top - 0.25) return { tier: "SAFE", label: "안정" };
  if (score <= ref) return { tier: "FIT", label: "적정" };
  if (score <= ref + 0.35) return { tier: "REACH", label: "소신" };
  return { tier: "UPWARD", label: "상향" };
}
