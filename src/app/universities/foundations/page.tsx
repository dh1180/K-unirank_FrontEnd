import type { Metadata } from "next";
import Link from "next/link";
import {
  FOUNDATION_CATEGORIES,
  FOUNDATION_UNIVERSITIES,
  type FoundationCategory,
} from "@/lib/foundations";
import { dataRanking } from "@/lib/rankings";
import {
  getRequestLocale,
  localizedPageMetadata,
  translateServerText,
  translateServerUniversity,
} from "@/lib/seo-server";
import { localizePath } from "@/lib/i18n.mjs";
import { formatForeignReference } from "@/lib/currency";
import { SITE_ORIGIN } from "@/lib/site-policy.mjs";
import { StructuredData } from "@/components/StructuredData";
import { UniversityLogo } from "@/components/UniversityLogo";
import { DisplayAd } from "@/components/DisplayAd";
import { Icon } from "@/components/Icon";

export async function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata(
    {
      ko: {
        title: "2026 대기업·기업 재단 대학교 리스트 · 취업률·장학금·등록금 비교",
        description:
          "삼성(성균관대)·두산(중앙대)·포스코(포스텍)·한진(인하대·항공대)·HD현대(울산대)·LG(연암공대) 등 기업·의료·공기업 출연 재단 대학교의 공식 취업률, 1인당 장학금, 평균 등록금과 입결을 한눈에 비교하세요.",
        keywords: [
          "대기업 재단 대학교",
          "기업 재단 대학 리스트",
          "삼성 재단 대학",
          "한진 재단 대학",
          "현대 재단 대학",
          "LG 재단 대학",
          "의료 재단 대학교",
          "공기업 출연 대학",
        ],
      },
      en: {
        title: "2026 Corporate & Medical Foundation Universities in South Korea",
        description:
          "Explore South Korean universities backed by major conglomerates (Samsung, Doosan, POSCO, Hanjin, HD Hyundai, LG), hospital foundations, and public corporations with official employment rate, tuition, and scholarship data.",
        keywords: [
          "Korean corporate foundation universities",
          "Samsung university Korea",
          "chaebol universities Korea",
          "Korea university scholarships",
        ],
      },
      ja: {
        title: "2026 韓国の大企業・医療・公企業財団の大学一覧・就職率・奨学金比較",
        description:
          "サムスン（成均館大）・斗山（中央大）・ポスコ（POSTECH）・韓進（仁荷大）・HD現代（蔚山大）・LGなど企業・医療・公企業系財団大学の公式就職率・奨学金・学費を比較できます。",
        keywords: ["韓国 財団 大学", "サムスン 成均館大学", "韓国 大学 奨学金 就職率"],
      },
      zh: {
        title: "2026 韩国大企业·医疗·公企财团大学名单 · 就业率·奖学金·学费对比",
        description:
          "汇总三星（成均馆大学）、斗山（中央大学）、浦项（POSTECH）、韩进（仁荷大学）、HD现代（蔚山大学）、LG等韩国企业及医疗财团高校的官方就业率、人均奖学金与平均学费。",
        keywords: ["韩国财团大学", "三星成均馆大学", "韩国大企业大学名单", "韩国大学奖学金"],
      },
    },
    "/universities/foundations/",
  );
}

type Search = {
  category?: string;
  kind?: string;
};

function formatManwon(krw: number | undefined): string {
  if (krw == null || !Number.isFinite(krw) || krw <= 0) return "—";
  const man = Math.round(krw / 10000);
  return `${man.toLocaleString("ko-KR")}만원`;
}

function formatPercent(val: number | undefined): string {
  if (val == null || !Number.isFinite(val)) return "—";
  return `${val.toFixed(1)}%`;
}

export default async function UniversityFoundationsPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const [params, locale, empData, schData, tuiData] = await Promise.all([
    searchParams,
    getRequestLocale(),
    dataRanking("employment-rate", { size: 500 }),
    dataRanking("scholarship-per-student", { size: 500 }),
    dataRanking("average-tuition", { size: 500 }),
  ]);

  const rawCat = params.category ?? "all";
  const activeCategory: "all" | FoundationCategory =
    rawCat === "conglomerate" || rawCat === "medical" || rawCat === "public_corp"
      ? rawCat
      : "all";
  const activeKind: "all" | "4년제" | "전문대" =
    params.kind === "four" ? "4년제" : params.kind === "college" ? "전문대" : "all";

  const empMap = new Map<number, { value: number; logoPath: string | null }>();
  for (const item of empData?.items ?? []) {
    empMap.set(item.universityId, { value: item.value, logoPath: item.logoPath });
  }
  const schMap = new Map<number, { value: number; logoPath: string | null }>();
  for (const item of schData?.items ?? []) {
    schMap.set(item.universityId, { value: item.value, logoPath: item.logoPath });
  }
  const tuiMap = new Map<number, { value: number; logoPath: string | null }>();
  for (const item of tuiData?.items ?? []) {
    tuiMap.set(item.universityId, { value: item.value, logoPath: item.logoPath });
  }

  const filtered = FOUNDATION_UNIVERSITIES.filter((entry) => {
    if (activeCategory !== "all" && entry.category !== activeCategory) return false;
    if (activeKind !== "all" && entry.schoolType !== activeKind) return false;
    return true;
  });

  const baseHref = localizePath("/universities/foundations/", locale);
  const t = (text: string) => translateServerText(text, locale);
  const countByCat = (key: "all" | FoundationCategory) =>
    key === "all"
      ? FOUNDATION_UNIVERSITIES.length
      : FOUNDATION_UNIVERSITIES.filter((e) => e.category === key).length;

  const buildHref = (cat: "all" | FoundationCategory, kind: "all" | "four" | "college") => {
    const q = new URLSearchParams();
    if (cat !== "all") q.set("category", cat);
    if (kind !== "all") q.set("kind", kind);
    const qs = q.toString();
    return qs ? `${baseHref}?${qs}` : baseHref;
  };
  const kindKey: "all" | "four" | "college" =
    activeKind === "4년제" ? "four" : activeKind === "전문대" ? "college" : "all";

  return (
    <div className="foundations-page">
      <StructuredData
        data={{
          "@type": "CollectionPage",
          name: t("기업 · 의료 재단 대학교 리스트"),
          url: `${SITE_ORIGIN}${baseHref}`,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: FOUNDATION_UNIVERSITIES.map((entry, idx) => ({
              "@type": "ListItem",
              position: idx + 1,
              item: {
                "@type": "CollegeOrUniversity",
                name: translateServerUniversity(entry.universityName, locale),
                url: `${SITE_ORIGIN}${localizePath(`/universities/${entry.universityId}/`, locale)}`,
              },
            })),
          },
        }}
      />
      <StructuredData
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: t("홈"), item: `${SITE_ORIGIN}${localizePath("/", locale)}` },
            { "@type": "ListItem", position: 2, name: t("전국 대학 찾기"), item: `${SITE_ORIGIN}${localizePath("/universities/", locale)}` },
            { "@type": "ListItem", position: 3, name: t("기업 · 의료 재단 대학교"), item: `${SITE_ORIGIN}${baseHref}` },
          ],
        }}
      />

      <nav className="breadcrumb" aria-label="현재 위치">
        <Link href={localizePath("/universities/", locale)}>{t("대학 찾기")}</Link>
        <span>/</span>
        <strong>{t("기업 · 의료 재단 대학교")}</strong>
      </nav>

      <section className="directory-heading" data-ga-view="foundations_view">
        <div>
          <p className="eyebrow">CORPORATE &amp; MEDICAL FOUNDATIONS</p>
          <h1>{t("기업 · 의료 재단 대학교 리스트")}</h1>
          <p>
            {t(
              "삼성·두산·포스코·한진·HD현대·LG 등 대기업 재단과 대형 병원·공기업 출연 대학의 공식 취업률·장학금·등록금을 한눈에 비교해 보세요.",
            )}
          </p>
        </div>
        <div className="heading-stamp">
          <Icon name="book" size={30} />
          <span>{`${FOUNDATION_UNIVERSITIES.length}개 주요 재단 대학`}</span>
        </div>
      </section>

      <nav className="unified-subtabs" aria-label="재단 유형 선택">
        {FOUNDATION_CATEGORIES.map((cat) => (
          <Link
            key={cat.key}
            scroll={false}
            href={buildHref(cat.key, kindKey)}
            className={`unified-subtab ${activeCategory === cat.key ? "active" : ""}`}
            aria-current={activeCategory === cat.key ? "page" : undefined}
          >
            {t(cat.label)} ({countByCat(cat.key)})
          </Link>
        ))}
      </nav>

      <div className="ranking-filter-bar">
        <nav className="ranking-kind-tabs" aria-label="대학 유형 필터">
          <Link
            scroll={false}
            href={buildHref(activeCategory, "all")}
            className={`chip ${kindKey === "all" ? "active" : ""}`}
          >
            {t("전체")} ({filtered.length})
          </Link>
          <Link
            scroll={false}
            href={buildHref(activeCategory, "four")}
            className={`chip ${kindKey === "four" ? "active" : ""}`}
          >
            {t("4년제 대학")}
          </Link>
          <Link
            scroll={false}
            href={buildHref(activeCategory, "college")}
            className={`chip ${kindKey === "college" ? "active" : ""}`}
          >
            {t("전문대")}
          </Link>
        </nav>
        <span className="muted foundation-metric-year">
          {t("대학알리미 최신 공시지표 연동")}
          {empData?.selectedYear ? ` · ${empData.selectedYear}` : ""}
        </span>
      </div>

      <DisplayAd />

      <div className="foundation-grid">
        {filtered.map((entry) => {
          const emp = empMap.get(entry.universityId);
          const sch = schMap.get(entry.universityId);
          const tui = tuiMap.get(entry.universityId);
          const logoPath = emp?.logoPath ?? sch?.logoPath ?? tui?.logoPath ?? null;
          const localizedName = translateServerUniversity(entry.universityName, locale);
          const schFx = sch ? formatForeignReference(sch.value, locale) : null;
          const tuiFx = tui ? formatForeignReference(tui.value, locale) : null;

          return (
            <article className="foundation-card" key={entry.universityId}>
              <div className="foundation-card-top">
                <div className="foundation-sponsor-row">
                  <span className={`foundation-sponsor-badge cat-${entry.category}`}>
                    {entry.sponsor}
                  </span>
                  <span className="foundation-type-pill">{t(entry.schoolType)}</span>
                  {entry.independent && (
                    <span className="foundation-indep-pill">{t("독립 운영")}</span>
                  )}
                </div>
                <span className="foundation-region">{t(entry.region)}</span>
              </div>

              <div className="foundation-card-identity">
                <UniversityLogo
                  id={entry.universityId}
                  name={localizedName}
                  logoPath={logoPath}
                />
                <div className="foundation-card-title">
                  <h2>
                    <Link href={localizePath(`/universities/${entry.universityId}/`, locale)}>
                      {localizedName}
                    </Link>
                  </h2>
                  <p className="foundation-corp-name">{entry.foundationName}</p>
                </div>
              </div>

              <p className="foundation-summary">{entry.summary}</p>

              <dl className="foundation-metrics">
                <div>
                  <dt>{t("취업률")}</dt>
                  <dd>{formatPercent(emp?.value)}</dd>
                </div>
                <div>
                  <dt>{t("1인당 장학금")}</dt>
                  <dd>
                    {formatManwon(sch?.value)}
                    {schFx && <span className="indicator-fx-ref">{schFx}</span>}
                  </dd>
                </div>
                <div>
                  <dt>{t("평균 등록금")}</dt>
                  <dd>
                    {formatManwon(tui?.value)}
                    {tuiFx && <span className="indicator-fx-ref">{tuiFx}</span>}
                  </dd>
                </div>
              </dl>

              <div className="foundation-card-links">
                <Link
                  className="button"
                  href={localizePath(`/universities/${entry.universityId}/`, locale)}
                >
                  {t("대학 정보 · 공시")} →
                </Link>
                <Link
                  className="button soft-blue"
                  href={localizePath(`/admissions/university/${entry.universityId}/`, locale)}
                >
                  {t("2026 입시결과")} →
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <section className="panel foundation-footnote" aria-label="안내 사항">
        <h2>{t("안내 및 기준")}</h2>
        <ul>
          <li>
            {t(
              "본 목록은 교육부·대학알리미에 공시된 학교법인 현황을 바탕으로 대기업·그룹, 대형 병원·의료원, 공기업·정부부처 출연 특수법인 대학을 정리한 참고 자료입니다.",
            )}
          </li>
          <li>
            {t(
              "아주대·아주자동차대(대우학원), 동양미래대(동양학원)처럼 과거 기업 그룹이 설립·육성했으나 현재 독립 운영 중인 학교법인은 ‘독립 운영’으로 구분 표기했습니다.",
            )}
          </li>
          <li>
            {t(
              "취업률·1인당 장학금·평균 등록금은 대학알리미 최신 공시 수치를 실시간 연동하며, 미공시 또는 특수대학 기준에 따라 일부 항목이 ‘—’로 표시될 수 있습니다.",
            )}
          </li>
        </ul>
      </section>

      <DisplayAd variant="multiplex" />
    </div>
  );
}
