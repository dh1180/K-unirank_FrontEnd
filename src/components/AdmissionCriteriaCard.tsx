import type { UniversityCriteria } from "@/lib/api";

export function AdmissionCriteriaCard({ data }: { data: UniversityCriteria | null }) {
  if (!data || !data.available) return null;
  const hasAny =
    Boolean(data.csatMinimum) ||
    Boolean(data.susiReflection) ||
    Boolean(data.jeongsiReflection) ||
    Boolean(data.susiSelectiveHold) ||
    Boolean(data.jeongsiSelectiveHold);
  if (!hasAny) return null;

  return (
    <section className="panel criteria-card" aria-label="수시·정시 반영 기준 및 수능 최저">
      <div className="criteria-head">
        <div>
          <p className="eyebrow">ADMISSION CRITERIA · {data.year ?? 2026}</p>
          <h2>{data.year ?? 2026}학년도 수시·정시 반영 기준 · 수능 최저</h2>
        </div>
        {data.sourceUrl?.startsWith("https://") ? (
          <a
            className="text-link"
            href={data.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            어디가 공식 원문 ↗
          </a>
        ) : null}
      </div>
      <div className="criteria-grid">
        <article className="criteria-item">
          <div className="criteria-item-head">
            <h3>수능 최저학력기준</h3>
          </div>
          <p>{data.csatMinimum || "공식 모집요강 및 어디가 원문에서 전형별 기준을 확인해 주세요."}</p>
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
          <p>{data.susiReflection || "전형별 반영 과목은 공식 어디가 원문을 확인해 주세요."}</p>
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
          <p>{data.jeongsiReflection || "전형별 반영 영역·비율은 공식 어디가 원문을 확인해 주세요."}</p>
        </article>
      </div>
    </section>
  );
}
