export function computeGradeScale(
  myGrade: number,
  cut50: number | null | undefined,
  cut70: number | null | undefined,
  fallbackCut?: number | null,
) {
  const cuts = [cut50, cut70, fallbackCut].filter(
    (v): v is number => typeof v === "number" && Number.isFinite(v),
  );
  const points = [myGrade, ...cuts];
  const minVal = Math.min(...points);
  const maxVal = Math.max(...points);
  const pad = Math.max(0.45, (maxVal - minVal) * 0.45);
  const low = Math.max(1.0, Math.floor((minVal - pad) * 10) / 10);
  const high = Math.min(9.0, Math.ceil((maxVal + pad) * 10) / 10);
  const span = Math.max(0.5, high - low);
  const pct = (v: number) =>
    Math.min(98, Math.max(2, ((v - low) / span) * 100));
  return {
    low,
    high,
    myPct: pct(myGrade),
    cut50Pct: typeof cut50 === "number" && Number.isFinite(cut50) ? pct(cut50) : null,
    cut70Pct: typeof cut70 === "number" && Number.isFinite(cut70) ? pct(cut70) : null,
    fallbackPct:
      cut50 == null && cut70 == null && typeof fallbackCut === "number" && Number.isFinite(fallbackCut)
        ? pct(fallbackCut)
        : null,
  };
}

export function GradePositionBar({
  myGrade,
  cut50,
  cut70,
  fallbackCut,
  tone = "neutral",
}: {
  myGrade: number;
  cut50?: number | null;
  cut70?: number | null;
  fallbackCut?: number | null;
  tone?: string;
}) {
  const scale = computeGradeScale(myGrade, cut50, cut70, fallbackCut);
  const hasBand = scale.cut50Pct !== null && scale.cut70Pct !== null;
  const bandLeft = hasBand ? Math.min(scale.cut50Pct!, scale.cut70Pct!) : 0;
  const bandWidth = hasBand ? Math.max(3, Math.abs(scale.cut70Pct! - scale.cut50Pct!)) : 0;
  return (
    <div
      className="grade-pos-bar"
      aria-label={`내 등급 ${myGrade.toFixed(2)} 위치 비교 (${scale.low.toFixed(1)}~${scale.high.toFixed(1)}등급 범위)`}
    >
      <div className="grade-pos-track">
        {hasBand && (
          <span
            className="grade-pos-band"
            style={{ left: `${bandLeft}%`, width: `${bandWidth}%` }}
            title="50% ~ 70% 컷 구간"
          />
        )}
        {scale.cut50Pct !== null && (
          <span
            className="grade-pos-tick is-50"
            style={{ left: `${scale.cut50Pct}%` }}
            title={`50% 컷 ${cut50?.toFixed(2)}등급`}
          />
        )}
        {scale.cut70Pct !== null && (
          <span
            className="grade-pos-tick is-70"
            style={{ left: `${scale.cut70Pct}%` }}
            title={`70% 컷 ${cut70?.toFixed(2)}등급`}
          />
        )}
        {scale.fallbackPct !== null && (
          <span
            className="grade-pos-tick is-70"
            style={{ left: `${scale.fallbackPct}%` }}
            title={`기준 컷 ${fallbackCut?.toFixed(2)}등급`}
          />
        )}
        <span
          className={`grade-pos-pin tone-${tone}`}
          style={{ left: `${scale.myPct}%` }}
          title={`내 등급 ${myGrade.toFixed(2)}`}
        />
      </div>
      <div className="grade-pos-legend">
        <span>{scale.low.toFixed(1)}등급 (상위)</span>
        <span className="grade-pos-legend-keys">
          <i className={`grade-dot tone-${tone}`} />내 등급
          {scale.cut50Pct !== null && (
            <>
              <i className="grade-dot is-50" />
              50%
            </>
          )}
          {(scale.cut70Pct !== null || scale.fallbackPct !== null) && (
            <>
              <i className="grade-dot is-70" />
              70%
            </>
          )}
        </span>
        <span>{scale.high.toFixed(1)}등급</span>
      </div>
    </div>
  );
}
