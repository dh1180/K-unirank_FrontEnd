"use client";
import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="panel page-header">
      <p className="eyebrow">ERROR</p>
      <h1>일시적인 오류가 발생했습니다</h1>
      <p>페이지를 불러오는 중 문제가 생겼습니다. 다시 시도하거나 홈으로 이동해 주세요.</p>
      <div className="actions">
        <button type="button" className="button primary" onClick={() => reset()}>
          다시 시도
        </button>
        <Link className="button" href="/">
          입결 찾기로 이동
        </Link>
      </div>
    </section>
  );
}
