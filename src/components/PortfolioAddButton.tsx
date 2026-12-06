"use client";

import { useEffect, useState } from "react";
import {
  PORTFOLIO_CHANGE_EVENT,
  hasPortfolioResult,
  togglePortfolioItem,
  type PortfolioSavedItem,
} from "@/lib/portfolio-store";

export function PortfolioAddButton({
  item,
  addLabel = "+ 원서함",
  savedLabel = "✓ 담김",
}: {
  item: Omit<PortfolioSavedItem, "addedAt">;
  addLabel?: string;
  savedLabel?: string;
}) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(hasPortfolioResult(item.resultId));
    sync();
    window.addEventListener(PORTFOLIO_CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PORTFOLIO_CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [item.resultId]);

  return (
    <button
      type="button"
      className={`portfolio-add-btn ${saved ? "is-saved" : ""}`}
      aria-pressed={saved}
      onClick={() => {
        const res = togglePortfolioItem(item);
        setSaved(res.added);
      }}
    >
      {saved ? savedLabel : addLabel}
    </button>
  );
}
