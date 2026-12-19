import Link from "next/link";
import type { UniversityCriteria } from "@/lib/api";

function safeHttp(url?: string | null): string | null {
  if (!url) return null;
  return url.startsWith("https://") || url.startsWith("http://") ? url : null;
}

export function AdmissionCriteriaCard({ data }: { data: UniversityCriteria | null }) {
  if (!data || !data.available) return null;
  const admissionsUrl = safeHttp(data.admissionsUrl);
  const guidePageUrl = safeHttp(data.guidePageUrl);
  const resultsPageUrl = safeHttp(data.resultsPageUrl);
  const adigaUrl = safeHttp(data.sourceUrl);
  const pdfs = (data.officialPdfs ?? []).filter((p) => Boolean(safeHttp(p.url)));
  const hasHoldNotice = Boolean(data.susiSelectiveHold) || Boolean(data.jeongsiSelectiveHold);

  if (!admissionsUrl && !guidePageUrl && !resultsPageUrl && !adigaUrl && pdfs.length === 0 && !hasHoldNotice) {
    return null;
  }

  const aiQuery = data.university
    ? `${data.university} 2027 수능최저 반영비율 알려줘`
    : "2027 모집요강 수능최저 알려줘";

  return (
    <section className="panel criteria-card" aria-label="대학 공식 모집요강 및 입학처 자료">
      <div className="criteria-head">
        <div>
          <p className="eyebrow">OFFICIAL ADMISSIONS · {data.year ?? 2026}</p>
          <h2>공식 입학처 · 모집요강 자료</h2>
        </div>
        <div className="criteria-actions">
          {admissionsUrl ? (
            <a
              className="button primary"
              href={admissionsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              대학 입학처 공식 홈페이지 ↗
            </a>
          ) : null}
          {guidePageUrl && guidePageUrl !== admissionsUrl ? (
            <a
              className="button"
              href={guidePageUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              모집요강 안내 ↗
            </a>
          ) : null}
          {resultsPageUrl && resultsPageUrl !== admissionsUrl && resultsPageUrl !== guidePageUrl ? (
            <a
              className="button"
              href={resultsPageUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              공식 입시결과 ↗
            </a>
          ) : null}
          {process.env.AI_FRONTEND_ENABLED === "true" ? (
            <Link
              className="button"
              href={`/ai/?q=${encodeURIComponent(aiQuery)}`}
            >
              AI 입결에 모집요강 물어보기 →
            </Link>
          ) : null}
          {adigaUrl ? (
            <a
              className="text-link"
              href={adigaUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              어디가 참고 자료 ↗
            </a>
          ) : null}
        </div>
      </div>

      {pdfs.length > 0 ? (
        <div className="criteria-pdf-strip" aria-label="공식 모집요강 PDF 다운로드">
          <span className="criteria-pdf-label">대학 공식 모집요강 PDF</span>
          <div className="criteria-pdf-list">
            {pdfs.map((pdf) => (
              <a
                key={pdf.url}
                className="criteria-pdf-chip"
                href={pdf.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {pdf.year ? <span className="criteria-pdf-year">{pdf.year}</span> : null}
                <span>{pdf.title}</span>
                <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </div>
      ) : null}

      {hasHoldNotice ? (
        <div className="criteria-hold-strip" role="note">
          {data.susiSelectiveHold ? (
            <p className="criteria-hold-reason">
              <span className="criteria-hold-pill">수시 선택 반영 · 순위 보류</span>{" "}
              {data.susiHoldReason || "학생부교과 일부 과목 선택 반영 방식으로 대학 전체 순위에서 보류되었습니다."}
            </p>
          ) : null}
          {data.jeongsiSelectiveHold ? (
            <p className="criteria-hold-reason">
              <span className="criteria-hold-pill">정시 선택 반영 · 순위 보류</span>{" "}
              {data.jeongsiHoldReason || "수능 일부 영역 선택 반영 방식으로 대학 전체 순위에서 보류되었습니다."}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
