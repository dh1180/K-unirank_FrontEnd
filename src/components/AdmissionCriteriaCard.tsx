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
  const hasCriteriaText =
    Boolean(data.csatMinimum) ||
    Boolean(data.susiReflection) ||
    Boolean(data.jeongsiReflection) ||
    Boolean(data.susiSelectiveHold) ||
    Boolean(data.jeongsiSelectiveHold);

  if (!admissionsUrl && !guidePageUrl && pdfs.length === 0 && !hasCriteriaText) return null;

  return (
    <section className="panel criteria-card" aria-label="대학 공식 모집요강 및 반영 기준">
      <div className="criteria-head">
        <div>
          <p className="eyebrow">OFFICIAL ADMISSIONS · {data.year ?? 2026}</p>
          <h2>공식 입학처 모집요강 · 반영 기준</h2>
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

      {hasCriteriaText ? (
        <div className="criteria-grid">
          <article className="criteria-item">
            <div className="criteria-item-head">
              <h3>수능 최저학력기준</h3>
            </div>
            <p>{data.csatMinimum || "전형별 세부 기준은 대학 입학처 공식 모집요강을 확인해 주세요."}</p>
          </article>
          <article className="criteria-item">
            <div className="criteria-item-head">
              <h3>수시 학생부교과 반영 기준</h3>
              {data.susiSelectiveHold ? (
                <span className="criteria-hold-pill">선택 반영 · 순위 보류</span>
              ) : null}
            </div>
            {data.susiHoldReason ? (
              <p className="criteria-hold-reason">{data.susiHoldReason}</p>
            ) : null}
            <p>{data.susiReflection || "전형별 반영 과목은 대학 입학처 공식 모집요강을 확인해 주세요."}</p>
          </article>
          <article className="criteria-item">
            <div className="criteria-item-head">
              <h3>정시 수능 반영 기준</h3>
              {data.jeongsiSelectiveHold ? (
                <span className="criteria-hold-pill">선택 반영 · 순위 보류</span>
              ) : null}
            </div>
            {data.jeongsiHoldReason ? (
              <p className="criteria-hold-reason">{data.jeongsiHoldReason}</p>
            ) : null}
            <p>{data.jeongsiReflection || "전형별 반영 영역·비율은 대학 입학처 공식 모집요강을 확인해 주세요."}</p>
          </article>
        </div>
      ) : null}
    </section>
  );
}
