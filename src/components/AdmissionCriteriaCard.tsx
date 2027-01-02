import type { OfficialPdf, UniversityCriteria } from "@/lib/api";
import type { SiteLocale } from "@/lib/i18n.mjs";

const copy = {
  ko: { title: "모집요강", materials: "입시 자료", early: "수시 PDF", regular: "정시 PDF", guide: "모집요강 안내", results: "공식 입시결과", ref: "어디가", more: "더보기" },
  en: { title: "Admissions guides", materials: "Admissions", early: "Early PDF", regular: "Regular PDF", guide: "Guide", results: "Official results", ref: "Adiga", more: "More" },
  ja: { title: "募集要項", materials: "入試資料", early: "随時 PDF", regular: "定時 PDF", guide: "募集要項案内", results: "公式入試結果", ref: "Adiga", more: "その他" },
  zh: { title: "招生简章", materials: "招生资料", early: "提前 PDF", regular: "常规 PDF", guide: "招生简章说明", results: "官方录取结果", ref: "Adiga", more: "更多" },
};

function safeHttp(url?: string | null) {
  if (!url || !/^https?:\/\//i.test(url.trim())) return null;
  try {
    return new URL(url).href;
  } catch {
    return null;
  }
}

// Publication year and admissions results year can differ. Only shorten
// titles when both the guide's year and the application round are clear.
function guideInfo(pdf: OfficialPdf) {
  const title = (pdf.title || "").replace(/[\s._-]/g, "");
  if (!title.includes("모집요강") || /시행계획|입시결과|편입|외국인|재외국민|전공심화|특별전형|추가모집/.test(title)) return null;
  const year = Number(title.match(/20\d{2}(?=학년)/)?.[0] ?? pdf.year);
  if (!(year >= 2000 && year < 2100)) return null;
  const early = title.includes("수시"), regular = title.includes("정시");
  if (early && regular) return null;
  const phase = early ? "SUSI" : regular ? "JEONGSI" : pdf.phase?.toUpperCase();
  return phase === "SUSI" || phase === "JEONGSI" ? { year, phase } : null;
}

type Resource = { url: string; label: string; title?: string };

function resourceLink({ url, label, title }: Resource) {
  return (
    <a key={url} href={url} title={title} target="_blank" rel="noopener noreferrer">
      {label}<span aria-hidden="true">↗</span>
    </a>
  );
}

export function AdmissionCriteriaCard({ data, locale = "ko", showHold = true }: {
  data: UniversityCriteria | null;
  locale?: SiteLocale;
  showHold?: boolean;
}) {
  if (!data?.available) return null;
  const t = copy[locale];
  const hasHoldNotice = showHold && (data.susiSelectiveHold || data.jeongsiSelectiveHold);
  // The university header already links to the admissions office.
  const seen = new Set([safeHttp(data.admissionsUrl)]);
  const docs = (data.officialPdfs ?? []).flatMap(pdf => {
    const url = safeHttp(pdf.url);
    if (!url || seen.has(url)) return [];
    seen.add(url);
    return [{ url, title: pdf.title || "PDF", info: guideInfo(pdf) }];
  });
  const year = Math.max(0, ...docs.map(doc => doc.info?.year ?? 0));
  const primary: Resource[] = [];
  const more: Resource[] = [];
  for (const phase of ["SUSI", "JEONGSI"]) {
    const doc = docs.find(d => d.info?.year === year && d.info.phase === phase);
    if (doc) primary.push({ url: doc.url, title: doc.title, label: phase === "SUSI" ? t.early : t.regular });
  }
  for (const doc of docs) {
    if (!primary.some(link => link.url === doc.url)) more.push({ url: doc.url, label: doc.title });
  }
  function add(target: Resource[], href: string | null | undefined, label: string) {
    const url = safeHttp(href);
    if (!url || seen.has(url)) return;
    seen.add(url);
    target.push({ url, label });
  }
  const bothGuides = primary.length === 2;
  add(primary, data.resultsPageUrl, t.results);
  add(bothGuides ? more : primary, data.guidePageUrl, t.guide);
  add(primary.length || more.length ? more : primary, data.sourceUrl, t.ref);
  if (!primary.length && !more.length && !hasHoldNotice) return null;

  return (
    <section className="guide-panel">
      {primary.length || more.length ? (
        <div className="guide-links">
          <h2>{year ? year + " " + t.title : t.materials}</h2>
          {primary.length ? <div className="guide-main">{primary.map(resourceLink)}</div> : null}
          {more.length ? (
            <details className="guide-more">
              <summary>{t.more}</summary>
              <div>{more.map(resourceLink)}</div>
            </details>
          ) : null}
        </div>
      ) : null}
      {hasHoldNotice ? (
        <div className="criteria-hold-strip" role="note">
          {data.susiSelectiveHold ? (
            <p className="criteria-hold-reason">
              <span className="criteria-hold-pill">수시 선택 반영 · 순위 보류</span>
              <span className="criteria-hold-text">
                {data.susiHoldReason || "학생부교과 일부 과목 선택 반영 방식으로 대학 전체 순위에서 보류되었습니다."}
              </span>
            </p>
          ) : null}
          {data.jeongsiSelectiveHold ? (
            <p className="criteria-hold-reason">
              <span className="criteria-hold-pill">정시 선택 반영 · 순위 보류</span>
              <span className="criteria-hold-text">
                {data.jeongsiHoldReason || "수능 일부 영역 선택 반영 방식으로 대학 전체 순위에서 보류되었습니다."}
              </span>
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
