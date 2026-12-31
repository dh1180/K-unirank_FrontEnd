"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useTransition, type MouseEvent } from "react";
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
  totalCount: number;
  pageSize: number;
  params: Record<string, string | number | undefined>;
  anchor?: string;
  locale?: SiteLocale;
};

export function Pagination({
  href,
  page,
  totalCount,
  pageSize,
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

  // Query pages are zero-based. Only the visible labels start at one.
  const count = Math.ceil(totalCount / pageSize);
  if (count < 2 && page === 0) return null;

  const last = Math.max(0, count - 1);
  const start = Math.max(0, Math.min(page - 2, last - 4));
  const pages = Array.from(new Set([
    0,
    ...Array.from({ length: Math.min(5, count) }, (_, i) => start + i),
    last,
  ]));

  function navigate(event: MouseEvent<HTMLAnchorElement>, index: number, url: string) {
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    requestedPage.current = index;
    startTransition(() => {
      router.push(url, { scroll: false });
    });
  }

  function pageLink(index: number, direction?: "prev" | "next") {
    const label = direction ? copy[direction] : copy.pageLabel(index + 1);
    const content = direction ? (
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={direction === "prev" ? "m15 6-6 6 6 6" : "m9 6 6 6-6 6"} />
      </svg>
    ) : index + 1;

    if (index < 0 || index > last) {
      return <span role="link" aria-label={label} aria-disabled="true">{content}</span>;
    }
    if (index === page) {
      return <span aria-current="page" aria-label={label}>{content}</span>;
    }
    const url = `${href}?${toQuery({ ...params, page: index })}#${anchor}`;
    return (
      <Link href={url} prefetch={false} rel={direction} aria-label={label}
        onClick={(event) => navigate(event, index, url)}>
        {content}
      </Link>
    );
  }

  return (
    <nav aria-label={copy.aria} className="pagination" aria-busy={pending}>
      {pageLink(Math.min(page - 1, last), "prev")}
      {pages.map((index, i) => (
        <Fragment key={index}>
          {i > 0 && index - pages[i - 1] > 1 && <span aria-hidden="true">…</span>}
          {pageLink(index)}
        </Fragment>
      ))}
      {pageLink(page + 1, "next")}
    </nav>
  );
}
