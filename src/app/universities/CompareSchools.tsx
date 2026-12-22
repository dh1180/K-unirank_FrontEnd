import Link from "next/link";
import { CompareSelection } from "@/components/SchoolActions";
import { EstablishmentBadge } from "@/components/EstablishmentBadge";
import { UniversityLogo } from "@/components/UniversityLogo";
import { apiGet } from "@/lib/api";
import type { DirectorySchool } from "@/lib/directory";
import { localizePath, type SiteLocale } from "@/lib/i18n.mjs";
import { regionLabel } from "@/lib/regions.mjs";
import { translateServerText, translateServerUniversity } from "@/lib/seo-server";
import "./compare-schools.css";

type Reference = {
  year: number | null;
  cuts: { label: string; unit: string; value50: number | null; value70: number | null }[];
};

const labels = {
  ko: {
    empty: "대학 목록에서 비교할 대학을 2~3곳 골라 주세요.", choose: "대학 고르기", more: "대학 더 고르기",
    selected: "선택한 대학", jobs: "취업률", units: "모집단위 수", results: "입시결과", year: "학년도",
    cutoff: "% 컷", withheld: "미공개", detail: "학과별 입시결과 보기",
    missing: "공개된 입결 요약이 없습니다.", error: "입결을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
    years: "대학별 최신 공개 학년도가 다릅니다. 비교할 때 학년도를 확인해 주세요.",
  },
  en: {
    empty: "Choose two or three universities from the directory to compare.", choose: "Choose universities", more: "Choose another",
    selected: "Selected", jobs: "Employment rate", units: "Programs", results: "Admissions", year: "",
    cutoff: "% cutoff", withheld: "Undisclosed", detail: "Results by program",
    missing: "No admissions summary has been published.", error: "Couldn’t load admissions results. Please try again later.",
    years: "The latest results cover different academic years. Check each year before comparing.",
  },
  ja: {
    empty: "大学一覧から比較したい大学を2〜3校選んでください。", choose: "大学を選ぶ", more: "大学を追加",
    selected: "選択した大学", jobs: "就職率", units: "募集単位数", results: "入試結果", year: "年度",
    cutoff: "%ライン", withheld: "非公開", detail: "学科別の入試結果を見る",
    missing: "公開されている入試結果の概要はありません。", error: "入試結果を取得できませんでした。しばらくしてからお試しください。",
    years: "最新の公開年度が大学によって異なります。比較の際は年度をご確認ください。",
  },
  zh: {
    empty: "请从大学列表中选择 2 至 3 所大学进行比较。", choose: "选择大学", more: "继续选择",
    selected: "已选大学", jobs: "就业率", units: "招生单位数", results: "录取结果", year: "学年",
    cutoff: "%分数线", withheld: "未公开", detail: "查看各专业录取结果",
    missing: "暂无已公开的录取结果摘要。", error: "未能加载录取结果，请稍后重试。",
    years: "各校最新公开的录取结果所属学年不同，比较时请留意学年。",
  },
};

export async function CompareSchools({ schools, rates, locale }: {
  schools: DirectorySchool[];
  rates: Map<number, number>;
  locale: SiteLocale;
}) {
  const l = labels[locale];
  const directory = localizePath("/universities/", locale);
  if (!schools.length) return (
    <div className="ku-comparison-empty">
      <p>{l.empty}</p>
      <Link href={directory}>{l.choose} <span aria-hidden="true">→</span></Link>
    </div>
  );

  const results = await Promise.all(schools.map(async school => ({
    school,
    ref: await apiGet<Reference>(`/api/v1/universities/${school.id}/admission-reference`),
  })));
  const years = new Set(results.map(({ ref }) => ref?.year).filter(Boolean));
  const t = (value: string | null) => translateServerText(value, locale);
  return (
    <div className="ku-comparison">
      <div className="ku-comparison-tools">
        <strong>{l.selected} <span>{schools.length} / 3</span></strong>
        {schools.length < 3 && <Link href={directory}>+ {l.more}</Link>}
        <CompareSelection initialIds={schools.map(s => s.id)} locale={locale} />
      </div>
      {years.size > 1 && <p className="ku-comparison-note">{l.years}</p>}
      <div className="ku-comparison-list">
        {results.map(({ school, ref }) => {
          const name = translateServerUniversity(school.name, locale);
          const rate = rates.get(school.id);
          return (
            <article className="ku-comparison-card" key={school.id}>
              <Link className="ku-comparison-title" href={localizePath(`/universities/${school.id}/`, locale)}>
                <UniversityLogo id={school.id} name={name} logoPath={school.logoPath} />
                <div>
                  <h2>{name}</h2>
                  <p><EstablishmentBadge type={school.establishmentType} region={regionLabel(school.region ?? "")} locale={locale} /></p>
                </div>
              </Link>
              <dl className="ku-comparison-metrics">
                <div><dt>{l.jobs}</dt><dd>{rate == null ? "—" : rate.toFixed(1) + "%"}</dd></div>
                <div><dt>{l.units}</dt><dd>{school.unitCount ?? "—"}</dd></div>
              </dl>
              <h3>{l.results}{ref?.year && <span>{ref.year}{l.year}</span>}</h3>
              {ref?.cuts?.length ? ref.cuts.map(cut => (
                <div className="ku-comparison-cut" key={cut.label}>
                  <strong>{t(cut.label)}</strong>
                  <dl>
                    {([["50", cut.value50], ["70", cut.value70]] as const).map(([percent, value]) => (
                      <div key={percent}>
                        <dt>{percent}{l.cutoff}</dt>
                        <dd>{value == null ? l.withheld : <>{value.toFixed(2)} <small>{t(cut.unit)}</small></>}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )) : <p className="ku-comparison-message">{ref ? l.missing : l.error}</p>}
              <Link className="ku-comparison-detail" href={localizePath(`/admissions/university/${school.id}/`, locale)}>
                {l.detail} <span aria-hidden="true">→</span>
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
