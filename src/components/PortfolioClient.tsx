"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { PortfolioBatchItem } from "@/lib/types";
import { localizePath, type SiteLocale } from "@/lib/i18n.mjs";
import { formatForeignReference } from "@/lib/currency";
import {
  PORTFOLIO_CHANGE_EVENT,
  buildPortfolioSig,
  buildShareQuery,
  evaluateFit,
  getOrCreateVoterKey,
  readPortfolio,
  removePortfolioResult,
  savePortfolioScores,
  type PortfolioMode,
  type PortfolioSavedItem,
} from "@/lib/portfolio-store";
import { downloadPortfolioReceiptPng, type ReceiptRowInput } from "@/lib/share-canvas";
import { UniversityLogo } from "@/components/UniversityLogo";

type ReactionChoice = "ALL_PASS" | "SAFE_TWO" | "BALANCED" | "PRAY";
type ReactionSummary = {
  sig: string;
  counts: Record<ReactionChoice, number>;
  total: number;
  myChoice: ReactionChoice | null;
};

const REACTION_OPTIONS: Array<{ key: ReactionChoice; emoji: string; label: string }> = [
  { key: "ALL_PASS", emoji: "🔥", label: "3승 올합각" },
  { key: "SAFE_TWO", emoji: "✅", label: "2승 무난" },
  { key: "BALANCED", emoji: "⚡", label: "소신 적당" },
  { key: "PRAY", emoji: "🙏", label: "우주상향 기도메타" },
];

export function PortfolioClient({
  sharedItems,
  sharedMode,
  sharedScore,
  isSharedView,
  memberEnabled,
  locale = "ko",
}: {
  sharedItems: PortfolioBatchItem[];
  sharedMode: PortfolioMode;
  sharedScore: string;
  isSharedView: boolean;
  memberEnabled: boolean;
  locale?: SiteLocale;
}) {
  const [mode, setMode] = useState<PortfolioMode>(sharedMode);
  const [localSaved, setLocalSaved] = useState<PortfolioSavedItem[]>([]);
  const [hydratedBatch, setHydratedBatch] = useState<PortfolioBatchItem[]>(sharedItems);
  const [jeongsiScore, setJeongsiScore] = useState(sharedMode === "jeongsi" ? sharedScore : "");
  const [susiGrade, setSusiGrade] = useState(sharedMode === "susi" ? sharedScore : "");
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [reactions, setReactions] = useState<ReactionSummary | null>(null);
  const [votingBusy, setVotingBusy] = useState(false);

  // Sync local portfolio when not viewing someone else's shared link
  useEffect(() => {
    if (isSharedView) return;
    const sync = () => {
      const state = readPortfolio();
      setLocalSaved(state.items);
      if (state.jeongsiScore) setJeongsiScore((prev) => prev || state.jeongsiScore);
      if (state.susiGrade) setSusiGrade((prev) => prev || state.susiGrade);
      // Auto-switch to susi if user only saved susi items
      if (state.items.length > 0) {
        const hasJeongsi = state.items.some((i) => i.phase === "JEONGSI");
        const hasSusi = state.items.some((i) => i.phase === "SUSI");
        if (!hasJeongsi && hasSusi) setMode("susi");
      }
    };
    sync();
    window.addEventListener(PORTFOLIO_CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PORTFOLIO_CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [isSharedView]);

  // Hydrate full metrics & university official indicators for local items
  const localIdsKey = useMemo(() => localSaved.map((i) => i.resultId).join(","), [localSaved]);
  useEffect(() => {
    if (isSharedView) return;
    if (!localIdsKey) {
      setHydratedBatch([]);
      return;
    }
    let alive = true;
    void fetch(`/api/portfolio/batch/?ids=${encodeURIComponent(localIdsKey)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then((list: PortfolioBatchItem[]) => {
        if (alive && Array.isArray(list)) setHydratedBatch(list);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [isSharedView, localIdsKey]);

  const activeItems = useMemo(() => {
    const targetPhase = mode === "jeongsi" ? "JEONGSI" : "SUSI";
    return hydratedBatch.filter((b) => b.result.phase === targetPhase);
  }, [hydratedBatch, mode]);

  const activeIds = useMemo(() => activeItems.map((b) => b.result.id), [activeItems]);
  const sig = useMemo(() => buildPortfolioSig(mode, activeIds), [mode, activeIds]);

  // Load anonymous prediction votes for this combination
  useEffect(() => {
    if (!sig) {
      setReactions(null);
      return;
    }
    let alive = true;
    const voter = getOrCreateVoterKey();
    void fetch(`/api/portfolio/reactions/?sig=${encodeURIComponent(sig)}&voter=${encodeURIComponent(voter)}`, {
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: ReactionSummary | null) => {
        if (alive && data) setReactions(data);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [sig]);

  const activeScoreStr = mode === "jeongsi" ? jeongsiScore : susiGrade;
  const parsedScore = useMemo(() => {
    if (!activeScoreStr.trim()) return null;
    const n = Number(activeScoreStr);
    if (!Number.isFinite(n)) return null;
    if (mode === "jeongsi" && (n < 0 || n > 100)) return null;
    if (mode === "susi" && (n < 1 || n > 9)) return null;
    return n;
  }, [activeScoreStr, mode]);

  function extractCuts(item: PortfolioBatchItem): { cut50: number | null; cut70: number | null; unit: string } {
    const ms = item.result.metrics ?? [];
    const m50 = ms.find((m) => m.code.includes("50_CUT"))?.value ?? null;
    const m70 = ms.find((m) => m.code.includes("70_CUT") || m.code.includes("AVERAGE"))?.value ?? null;
    const unit = mode === "jeongsi" ? "백분위" : "등급";
    return { cut50: m50, cut70: m70, unit };
  }

  // Group Jeongsi items into 가군 / 나군 / 다군 / 기타
  const jeongsiColumns = useMemo(() => {
    const cols: Record<"가군" | "나군" | "다군" | "기타", PortfolioBatchItem[]> = {
      가군: [],
      나군: [],
      다군: [],
      기타: [],
    };
    for (const item of activeItems) {
      const g = item.result.recruitmentGroup;
      if (g === "가군" || g === "나군" || g === "다군") cols[g].push(item);
      else cols.기타.push(item);
    }
    return cols;
  }, [activeItems]);

  async function handleCopyShareLink() {
    if (!activeIds.length || typeof window === "undefined") return;
    const query = buildShareQuery({ mode, ids: activeIds, score: activeScoreStr });
    const url = `${window.location.origin}${localizePath("/portfolio/", locale)}?${query}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  }

  async function handleExportReceipt() {
    if (!activeItems.length) return;
    setExporting(true);
    try {
      const rows: ReceiptRowInput[] = activeItems.slice(0, 6).map((entry, idx) => {
        const { cut50, cut70, unit } = extractCuts(entry);
        const fit = evaluateFit(parsedScore, cut50, cut70, mode === "jeongsi");
        const refVal = cut70 ?? cut50;
        const slotLabel =
          mode === "jeongsi"
            ? entry.result.recruitmentGroup || `후보 ${idx + 1}`
            : `수시 ${idx + 1}장`;
        return {
          slotLabel,
          universityName: entry.result.universityName,
          unitName: entry.result.recruitmentUnitName,
          selectionName: entry.result.selectionName || entry.result.selectionCategory,
          cutText: refVal != null ? `70%컷 ${refVal.toFixed(2)}${unit}` : "입결 미공개",
          competitionText:
            entry.result.competitionRate != null ? `${Number(entry.result.competitionRate).toFixed(2)}:1` : "—",
          fitTier: fit.tier,
          fitLabel: fit.label,
          tuitionKrw: entry.avgTuition,
        };
      });
      await downloadPortfolioReceiptPng({
        modeLabel: mode === "jeongsi" ? "2026 정시 가·나·다군" : "2026 수시 6장 조합",
        scoreSummary:
          parsedScore != null
            ? mode === "jeongsi"
              ? `기준 점수: 수능 평균 백분위 ${parsedScore.toFixed(2)}`
              : `기준 점수: 내신 평균 ${parsedScore.toFixed(2)}등급`
            : "기준 점수 미입력 · 공식 50%·70% 공개 입결 기준",
        rows,
      });
    } finally {
      setExporting(false);
    }
  }

  async function handleVoteReaction(choice: ReactionChoice) {
    if (!sig || votingBusy) return;
    setVotingBusy(true);
    try {
      const voter = getOrCreateVoterKey();
      const res = await fetch("/api/portfolio/reactions/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sig, choice, voter }),
      });
      if (res.ok) {
        setReactions((await res.json()) as ReactionSummary);
      }
    } finally {
      setVotingBusy(false);
    }
  }

  function renderCard(entry: PortfolioBatchItem, slotBadge: string) {
    const { cut50, cut70, unit } = extractCuts(entry);
    const fit = evaluateFit(parsedScore, cut50, cut70, mode === "jeongsi");
    const fxTuition = formatForeignReference(entry.avgTuition, locale);
    return (
      <article className="portfolio-slot-card" key={entry.result.id}>
        <div className="portfolio-card-head">
          <span className="portfolio-slot-tag">{slotBadge}</span>
          <div className="portfolio-card-head-right">
            <span className={`fit-pill tier-${fit.tier.toLowerCase()}`}>{fit.label}</span>
            {!isSharedView && (
              <button
                type="button"
                className="portfolio-remove-btn"
                aria-label="원서함에서 제거"
                onClick={() => removePortfolioResult(entry.result.id)}
              >
                ✕
              </button>
            )}
          </div>
        </div>
        <div className="portfolio-card-identity">
          <UniversityLogo id={entry.result.universityId} name={entry.result.universityName} size="small" />
          <div>
            <Link href={localizePath(`/universities/${entry.result.universityId}/`, locale)} className="portfolio-univ-link">
              {entry.result.universityName}
            </Link>
            <Link href={localizePath(`/admissions/unit/${entry.result.recruitmentUnitId}/`, locale)} className="portfolio-unit-link">
              {entry.result.recruitmentUnitName}
            </Link>
            <small>{entry.result.selectionName || entry.result.selectionCategory}</small>
          </div>
        </div>
        <dl className="portfolio-card-stats">
          <div>
            <dt>50% / 70% 컷</dt>
            <dd>
              {cut50 != null ? cut50.toFixed(2) : "—"} / <b>{cut70 != null ? cut70.toFixed(2) : "—"}</b>{" "}
              <small>{unit}</small>
            </dd>
          </div>
          <div>
            <dt>모집 · 경쟁률</dt>
            <dd>
              {entry.result.recruitmentCount != null ? `${entry.result.recruitmentCount}명` : "—"} ·{" "}
              <b>{entry.result.competitionRate != null ? `${Number(entry.result.competitionRate).toFixed(2)}:1` : "—"}</b>
            </dd>
          </div>
          <div>
            <dt>평균 등록금</dt>
            <dd>
              {entry.avgTuition != null ? `${Math.round(entry.avgTuition / 10000).toLocaleString("ko-KR")}만원` : "—"}
              {fxTuition ? <small className="fx-inline"> ({fxTuition})</small> : null}
            </dd>
          </div>
          <div>
            <dt>취업률 · 기숙사</dt>
            <dd>
              {entry.employmentRate != null ? `${Number(entry.employmentRate).toFixed(1)}%` : "—"} ·{" "}
              {entry.dormitoryRate != null ? `${Number(entry.dormitoryRate).toFixed(1)}%` : "—"}
            </dd>
          </div>
        </dl>
      </article>
    );
  }

  const compareHref = localizePath("/admissions/compare/", locale);

  return (
    <div className="portfolio-board-wrap">
      {isSharedView && (
        <div className="portfolio-shared-banner">
          <div>
            <strong>👀 공유된 원서 조합을 보고 계십니다</strong>
            <p>아래에서 몇 승 예상 투표를 눌러주시거나, 내 점수로 직접 원서함을 만들어 보세요!</p>
          </div>
          <Link className="button primary" href={localizePath("/portfolio/", locale)}>
            내 원서함 만들기 →
          </Link>
        </div>
      )}

      <div className="portfolio-top-controls panel">
        <div className="compare-mode-seg portfolio-mode-tabs" role="tablist">
          <button
            type="button"
            className={`compare-mode-pill ${mode === "jeongsi" ? "active" : ""}`}
            onClick={() => setMode("jeongsi")}
          >
            <strong>정시 가·나·다군 (3장)</strong>
            <span>수능 백분위 기준</span>
          </button>
          <button
            type="button"
            className={`compare-mode-pill ${mode === "susi" ? "active" : ""}`}
            onClick={() => setMode("susi")}
          >
            <strong>수시 포트폴리오 (6장)</strong>
            <span>내신 등급 기준</span>
          </button>
        </div>

        <div className="portfolio-score-bar">
          <label>
            {mode === "jeongsi" ? "내 수능 평균 백분위" : "내 내신 평균등급"}
            <input
              type="number"
              min={mode === "jeongsi" ? "0" : "1"}
              max={mode === "jeongsi" ? "100" : "9"}
              step="0.01"
              value={activeScoreStr}
              disabled={isSharedView}
              placeholder={mode === "jeongsi" ? "예: 85.5 (입력 시 안정·적정 자동 판정)" : "예: 2.8 (입력 시 안정·적정 자동 판정)"}
              onChange={(e) => {
                const v = e.target.value;
                if (mode === "jeongsi") {
                  setJeongsiScore(v);
                  savePortfolioScores(v, susiGrade);
                } else {
                  setSusiGrade(v);
                  savePortfolioScores(jeongsiScore, v);
                }
              }}
            />
          </label>
          <div className="portfolio-share-actions">
            <button
              type="button"
              className="button"
              disabled={!activeItems.length || exporting}
              onClick={handleExportReceipt}
            >
              🧾 {exporting ? "생성 중…" : "원서 영수증 PNG 저장"}
            </button>
            <button
              type="button"
              className="button primary"
              disabled={!activeItems.length}
              onClick={handleCopyShareLink}
            >
              🔗 {copied ? "공유 링크 복사 완료!" : "상담·투표용 링크 복사"}
            </button>
          </div>
        </div>
      </div>

      {!activeItems.length ? (
        <section className="panel portfolio-empty">
          <h2>아직 {mode === "jeongsi" ? "정시(가·나·다군)" : "수시"} 원서함에 담긴 학과가 없어요</h2>
          <p>
            로그인 없이도 입결 검색 표나 ‘내 점수’ 결과에서 <b>[+ 원서함]</b> 버튼을 누르면 이곳에 바로 모여 입결·등록금·취업률을 한눈에 비교할 수 있습니다.
          </p>
          <div className="portfolio-empty-links">
            <Link className="button primary" href={`${compareHref}?mode=${mode}`}>
              내 점수로 학과 찾아 담기 →
            </Link>
            <Link className="button" href={localizePath("/", locale)}>
              전체 학과 입결 검색하기
            </Link>
          </div>
        </section>
      ) : mode === "jeongsi" ? (
        <>
          <div className="portfolio-gun-grid">
            {(["가군", "나군", "다군"] as const).map((gun) => (
              <section className="portfolio-gun-col" key={gun}>
                <header className="portfolio-gun-head">
                  <h3>{gun}</h3>
                  <span>{jeongsiColumns[gun].length}개 후보</span>
                </header>
                {jeongsiColumns[gun].length ? (
                  <div className="portfolio-gun-cards">
                    {jeongsiColumns[gun].map((item, idx) =>
                      renderCard(item, idx === 0 ? `${gun} 1순위` : `${gun} 예비`),
                    )}
                  </div>
                ) : (
                  <div className="portfolio-gun-placeholder">
                    <p>{gun} 학과가 비어 있습니다.</p>
                    <Link href={`${compareHref}?mode=jeongsi&group=${gun.replace("군", "")}${parsedScore != null ? `&grade=${parsedScore}` : ""}#comparison-results`}>
                      + {gun} 학과 찾기
                    </Link>
                  </div>
                )}
              </section>
            ))}
          </div>
          {jeongsiColumns.기타.length > 0 && (
            <section className="panel portfolio-extra-shelf">
              <h3>모집군 미지정 / 전문대 정시 후보 ({jeongsiColumns.기타.length})</h3>
              <div className="portfolio-susi-grid">
                {jeongsiColumns.기타.map((item, idx) => renderCard(item, `정시 후보 ${idx + 1}`))}
              </div>
            </section>
          )}
        </>
      ) : (
        <div className="portfolio-susi-grid">
          {activeItems.map((item, idx) =>
            renderCard(item, idx < 6 ? `수시 ${idx + 1}장` : `예비 후보 ${idx - 5}`),
          )}
        </div>
      )}

      {activeItems.length > 0 && sig && (
        <section className="panel portfolio-reaction-box" aria-label="익명 몇 승 예상 투표">
          <div className="portfolio-reaction-head">
            <div>
              <p className="eyebrow">ANONYMOUS PREDICTION VOTE</p>
              <h2>이 원서 조합, 몇 승 예상하시나요?</h2>
              <p>공유 링크를 친구·단톡방·입시 커뮤니티에 보내 익명 예측 투표를 받아보세요!</p>
            </div>
            <span className="portfolio-vote-total">
              총 <b>{reactions?.total ?? 0}</b>명 참여
            </span>
          </div>
          <div className="portfolio-reaction-grid">
            {REACTION_OPTIONS.map((opt) => {
              const cnt = reactions?.counts?.[opt.key] ?? 0;
              const total = reactions?.total ?? 0;
              const pct = total > 0 ? Math.round((cnt / total) * 100) : 0;
              const selected = reactions?.myChoice === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  disabled={votingBusy}
                  className={`portfolio-reaction-btn ${selected ? "selected" : ""}`}
                  onClick={() => handleVoteReaction(opt.key)}
                >
                  <span className="rx-emoji">{opt.emoji}</span>
                  <strong>{opt.label}</strong>
                  <span className="rx-stat">
                    <b>{pct}%</b> ({cnt}표)
                  </span>
                  <span className="rx-bar">
                    <i style={{ width: `${pct}%` }} />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {memberEnabled && !isSharedView && (
        <div className="portfolio-sync-callout">
          <span>💡 현재 기기 브라우저에 자동 저장 중입니다. 관심 대학·학과를 계정에 영구 보관하려면 마이페이지를 이용해 보세요.</span>
          <Link className="button" href="/mypage/">
            마이페이지 →
          </Link>
        </div>
      )}
    </div>
  );
}
