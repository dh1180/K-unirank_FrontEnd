"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { toQuery } from "@/lib/query.mjs";
import type { SiteLocale } from "@/lib/i18n.mjs";

// Preserve a shareable link without JS. For a normal tap, submit the live
// form so track and filter changes made since the last search also apply.
function selectGrade(event: MouseEvent<HTMLAnchorElement>, grade: string) {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
      event.metaKey || event.shiftKey || event.altKey) return;
  const form = event.currentTarget.closest("form");
  const input = form?.elements.namedItem("grade");
  if (!form?.requestSubmit || !(input instanceof HTMLInputElement)) return;
  event.preventDefault();
  input.value = grade;
  form.requestSubmit();
}

export function CompareGradePresets({ base, params, locale }: {
  base: string;
  params: Record<string, string | number | undefined>;
  locale: SiteLocale;
}) {
  const label = { ko: "등급으로 바로 검색", en: "Search by grade", ja: "等級で検索", zh: "按等级搜索" }[locale];
  return (
    <div className="grade-shortcuts" role="group" aria-label={label}>
      <span>{label}</span>
      <div>
        {["1.5", "2.0", "2.5", "3.0", "3.5", "4.0", "5.0"].map((g) => (
          <Link
            key={g}
            prefetch={false}
            aria-label={`${label} ${g}`}
            aria-current={Number(params.grade) === Number(g) ? "true" : undefined}
            href={`${base}?${toQuery({ ...params, grade: g })}#comparison-results`}
            onClick={(event) => selectGrade(event, g)}
          >
            {g}
          </Link>
        ))}
      </div>
    </div>
  );
}
