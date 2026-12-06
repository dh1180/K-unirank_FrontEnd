"use client";

import { useState } from "react";
import { downloadRankingInfographicPng, type RankingExportRow } from "@/lib/share-canvas";

export function RankingImageExport({
  title,
  subtitle,
  rows,
  buttonLabel = "순위 이미지 저장 (TOP 20)",
}: {
  title: string;
  subtitle: string;
  rows: RankingExportRow[];
  buttonLabel?: string;
}) {
  const [busy, setBusy] = useState(false);
  if (!rows.length) return null;

  return (
    <button
      type="button"
      className="button ranking-export-btn"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          await downloadRankingInfographicPng({ title, subtitle, rows });
        } finally {
          setBusy(false);
        }
      }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
      <span>{busy ? "이미지 생성 중…" : buttonLabel}</span>
    </button>
  );
}
