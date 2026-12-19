"use client";

import { useEffect, useState } from "react";

const BACK_TO_TOP_LABEL: Record<string, string> = {
  ko: "맨 위로 이동",
  en: "Back to top",
  ja: "トップへ戻る",
  zh: "返回顶部",
};

export function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState("맨 위로 이동");

  useEffect(() => {
    const loc = document.documentElement.dataset.siteLocale || "ko";
    setLabel(BACK_TO_TOP_LABEL[loc] ?? BACK_TO_TOP_LABEL.ko);
    const onScroll = () => setVisible(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      className="scroll-top-fab"
      aria-label={label}
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
