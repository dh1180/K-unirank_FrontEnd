import type { SiteLocale } from "@/lib/i18n.mjs";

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

function computePercentileScale(
  myScore: number,
  cut50: number | null | undefined,
  cut70: number | null | undefined,
  fallbackCut?: number | null,
) {
  const cuts = [cut50, cut70, fallbackCut].filter(
    (v): v is number => typeof v === "number" && Number.isFinite(v),
  );
  const points = [myScore, ...cuts];
  const minVal = Math.min(...points);
  const maxVal = Math.max(...points);
  const pad = Math.max(3.5, (maxVal - minVal) * 0.45);
  const low = Math.max(0, Math.floor(minVal - pad));
  const high = Math.min(100, Math.ceil(maxVal + pad));
  const span = Math.max(5, high - low);
  // Left = higher percentile (stronger), matching Susi where left = 1.0 grade (stronger)
  const pct = (v: number) => Math.min(98, Math.max(2, ((high - v) / span) * 100));
  return {
    low: high, // left edge (stronger)
    high: low, // right edge (lower)
    myPct: pct(myScore),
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
  locale = "ko",
  mode = "susi",
}: {
  myGrade: number;
  cut50?: number | null;
  cut70?: number | null;
  fallbackCut?: number | null;
  tone?: string;
  locale?: SiteLocale;
  mode?: "susi" | "jeongsi";
}) {
  const isJeongsi = mode === "jeongsi";
  const scale = isJeongsi
    ? computePercentileScale(myGrade, cut50, cut70, fallbackCut)
    : computeGradeScale(myGrade, cut50, cut70, fallbackCut);
  const hasBand = scale.cut50Pct !== null && scale.cut70Pct !== null;
  const bandLeft = hasBand ? Math.min(scale.cut50Pct!, scale.cut70Pct!) : 0;
  const bandWidth = hasBand ? Math.max(3, Math.abs(scale.cut70Pct! - scale.cut50Pct!)) : 0;

  const lowLabel = isJeongsi
    ? locale === "en"
      ? `${scale.low}% (Top)`
      : locale === "ja"
        ? `百分位${scale.low} (上位)`
        : locale === "zh"
          ? `百分位${scale.low} (高)`
          : `백분위 ${scale.low} (상위)`
    : locale === "en"
      ? `${scale.low.toFixed(1)} (Top)`
      : locale === "ja"
        ? `${scale.low.toFixed(1)}等級 (上位)`
        : locale === "zh"
          ? `${scale.low.toFixed(1)}级 (前)`
          : `${scale.low.toFixed(1)}등급 (상위)`;

  const highLabel = isJeongsi
    ? locale === "en"
      ? `${scale.high}%`
      : `백분위 ${scale.high}`
    : locale === "en"
      ? `${scale.high.toFixed(1)} Grade`
      : locale === "ja"
        ? `${scale.high.toFixed(1)}等級`
        : locale === "zh"
          ? `${scale.high.toFixed(1)}级`
          : `${scale.high.toFixed(1)}등급`;

  const myLabel = isJeongsi
    ? locale === "en"
      ? "My Score"
      : locale === "ja"
        ? "自分の点数"
        : locale === "zh"
          ? "我的分数"
          : "내 백분위"
    : locale === "en"
      ? "My Grade"
      : locale === "ja"
        ? "自分の等級"
        : locale === "zh"
          ? "我的等级"
          : "내 등급";

  return (
    <div
      className="grade-pos-bar"
      aria-label={`${myLabel} ${myGrade.toFixed(2)}`}
    >
      <div className="grade-pos-track">
        {hasBand && (
          <span
            className="grade-pos-band"
            style={{ left: `${bandLeft}%`, width: `${bandWidth}%` }}
            title="50% ~ 70%"
          />
        )}
        {scale.cut50Pct !== null && (
          <span
            className="grade-pos-tick is-50"
            style={{ left: `${scale.cut50Pct}%` }}
            title={`50% ${cut50?.toFixed(2)}`}
          />
        )}
        {scale.cut70Pct !== null && (
          <span
            className="grade-pos-tick is-70"
            style={{ left: `${scale.cut70Pct}%` }}
            title={`70% ${cut70?.toFixed(2)}`}
          />
        )}
        {scale.fallbackPct !== null && (
          <span
            className="grade-pos-tick is-70"
            style={{ left: `${scale.fallbackPct}%` }}
            title={`${fallbackCut?.toFixed(2)}`}
          />
        )}
        <span
          className={`grade-pos-pin tone-${tone}`}
          style={{ left: `${scale.myPct}%` }}
          title={`${myLabel} ${myGrade.toFixed(2)}`}
        />
      </div>
      <div className="grade-pos-legend">
        <span>{lowLabel}</span>
        <span className="grade-pos-legend-keys">
          <i className={`grade-dot tone-${tone}`} />
          {myLabel}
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
        <span>{highLabel}</span>
      </div>
    </div>
  );
}
