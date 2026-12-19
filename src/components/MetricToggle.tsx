"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toQuery } from "@/lib/query.mjs";
import type { SiteLocale } from "@/lib/i18n.d.mts";

const TOGGLE_LABEL: Record<SiteLocale, string> = {
  ko: "입결 지표 있는 결과만 보기",
  en: "Show results with published cutoffs only",
  ja: "公開カットのある結果のみ表示",
  zh: "仅显示有公开分数线的结果",
};

export function MetricToggle({
  href,
  params,
  publicOnly,
  locale = "ko",
}: {
  href: string;
  params: Record<string, string | number | undefined>;
  publicOnly: boolean;
  locale?: SiteLocale;
}) {
  const router = useRouter();
  const [checked, setChecked] = useState(publicOnly);
  const [pending, startTransition] = useTransition();
  useEffect(() => setChecked(publicOnly), [publicOnly]);
  return (
    <label className="metric-toggle" aria-busy={pending}>
      <input
        type="checkbox"
        aria-label={TOGGLE_LABEL[locale] ?? TOGGLE_LABEL.ko}
        checked={checked}
        disabled={pending}
        onChange={(event) => {
          const next = event.target.checked;
          setChecked(next);
          startTransition(() =>
            router.push(
              `${href}?${toQuery({ ...params, metrics: next ? "public" : "all", page: 0 })}`,
              { scroll: false },
            ),
          );
        }}
      />
      <span>{locale === "ko" ? "입결 공개만 보기" : TOGGLE_LABEL[locale]}</span>
    </label>
  );
}
