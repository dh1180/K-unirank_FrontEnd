"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition, type MouseEvent } from "react";
import { toQuery } from "@/lib/query.mjs";
import type { SiteLocale } from "@/lib/i18n.d.mts";

const PAGINATION_COPY: Record<
  SiteLocale,
  { aria: string; prev: string; next: string; pageLabel: (n: number) => string }
> = {
  ko: { aria: "페이지 이동", prev: "이전", next: "다음", pageLabel: (n) => `${n} 페이지` },
  en: { aria: "Pagination", prev: "Prev", next: "Next", pageLabel: (n) => `Page ${n}` },
  ja: { aria: "ページ移動", prev: "前へ", next: "次へ", pageLabel: (n) => `${n}ページ` },
  zh: { aria: "分页导航", prev: "上一页", next: "下一页", pageLabel: (n) => `第 ${n} 页` },
};

type Props = {
  href: string;
  page: number;
  hasNext: boolean;
  params: Record<string, string | number | undefined>;
  anchor?: string;
  locale?: SiteLocale;
};

export function Pagination({
  href,
  page,
  hasNext,
  params,
  anchor = "results",
  locale = "ko",
}: Props) {
  const copy = PAGINATION_COPY[locale] ?? PAGINATION_COPY.ko;
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const requestedPage = useRef<number | null>(null);

  // Wait for the new rows. Never animate through the entire previous list.
  useEffect(() => {
    if (pending || requestedPage.current === null) return;
    const arrived = page === requestedPage.current;
    requestedPage.current = null;
    if (!arrived) return;
    const target = document.getElementById(anchor);
    if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [anchor, page, pending]);

  const prev =
    page > 0
      ? `${href}?${toQuery({ ...params, page: page - 1 })}#${anchor}`
      : null;
  const next = hasNext
    ? `${href}?${toQuery({ ...params, page: page + 1 })}#${anchor}`
    : null;

  function navigate(event: MouseEvent<HTMLAnchorElement>, targetUrl: string) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    requestedPage.current = targetUrl === next ? page + 1 : page - 1;
    startTransition(() => {
      router.push(targetUrl, { scroll: false });
    });
  }

  return (
    <nav aria-label={copy.aria} className="pagination" aria-busy={pending}>
      {prev ? (
        <Link prefetch={false} href={prev} onClick={(e) => navigate(e, prev)}>
          {copy.prev}
        </Link>
      ) : (
        <span aria-disabled="true">{copy.prev}</span>
      )}
      <span>{copy.pageLabel(page + 1)}</span>
      {next ? (
        <Link prefetch={false} href={next} onClick={(e) => navigate(e, next)}>
          {copy.next}
        </Link>
      ) : (
        <span aria-disabled="true">{copy.next}</span>
      )}
    </nav>
  );
}
