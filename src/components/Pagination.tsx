"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition, type MouseEvent } from "react";
import { toQuery } from "@/lib/query.mjs";

type Props = {
  href: string;
  page: number;
  hasNext: boolean;
  params: Record<string, string | number | undefined>;
  anchor?: string;
};

export function Pagination({
  href,
  page,
  hasNext,
  params,
  anchor = "results",
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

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
    startTransition(() => {
      router.push(targetUrl, { scroll: false });
    });
    const el = document.getElementById(anchor);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <nav aria-label="페이지 이동" className="pagination" aria-busy={pending}>
      {prev ? (
        <Link href={prev} onClick={(e) => navigate(e, prev)}>
          이전
        </Link>
      ) : (
        <span aria-disabled="true">이전</span>
      )}
      <span>{page + 1} 페이지</span>
      {next ? (
        <Link href={next} onClick={(e) => navigate(e, next)}>
          다음
        </Link>
      ) : (
        <span aria-disabled="true">다음</span>
      )}
    </nav>
  );
}
