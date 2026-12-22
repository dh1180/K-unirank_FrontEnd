import Link from "next/link";
import { SchoolActions } from "@/components/SchoolActions";
import { EstablishmentBadge } from "@/components/EstablishmentBadge";
import { UniversityLogo } from "@/components/UniversityLogo";
import type { directoryIndex } from "@/lib/directory";
import { localizePath, type SiteLocale } from "@/lib/i18n.mjs";
import { regionLabel } from "@/lib/regions.mjs";
import { translateServerText, translateServerUniversity } from "@/lib/seo-server";
import type { RankingResult } from "@/lib/types";

type Props = {
  title: string;
  slug: string;
  ranking: RankingResult["ranking"];
  locale: SiteLocale;
  schools: Awaited<ReturnType<typeof directoryIndex>> | null;
  nextHref?: string;
};

export function PreferenceBoard({ title, slug, ranking, locale, schools, nextHref }: Props) {
  const t = (s: string) => translateServerText(s, locale);
  return (
    <section className="preference-board">
      <h2>{title}</h2>
      <ol>
        {ranking.map((item, i) => {
          const id = item.university_id;
          const where = schools?.get(id);
          const name = translateServerUniversity(item.name, locale);
          const place = item.rank ?? i + 1;
          return (
            <li key={id}>
              <Link
                className="preference-school"
                prefetch={false}
                data-ga-event="ranking_university_open"
                data-ga-param-board={slug}
                data-ga-param-rank={place}
                data-ga-param-university={item.name}
                href={localizePath(`/universities/${id}/`, locale)}
              >
                <b className="preference-place">{place}</b>
                <UniversityLogo id={id} name={name} />
                <span className="preference-name">
                  <strong>{name}</strong>
                  {item.category_badge && item.category_badge !== "4년제" && (
                    <span className="ranking-category-badge">{t(item.category_badge)}</span>
                  )}
                  {(where?.establishmentType || where?.region) && (
                    <small><EstablishmentBadge type={where.establishmentType} region={regionLabel(where.region ?? "")} locale={locale} /></small>
                  )}
                </span>
                <span className="preference-rating">{item.rating.toFixed(2)}<small>Rating</small></span>
              </Link>
              {[item.match_count, item.win_count, item.loss_count].every(Number.isFinite) && <small className="preference-games">
                {t(`${item.match_count.toLocaleString("ko-KR")}전 · ${item.win_count.toLocaleString("ko-KR")}승 · ${item.loss_count.toLocaleString("ko-KR")}패`)}
              </small>}
              <div className="preference-actions"><SchoolActions id={id} name={name} locale={locale} /></div>
            </li>
          );
        })}
      </ol>
      {nextHref && (
        <Link className="preference-more" href={nextHref} scroll={false} prefetch={false}>
          {{ko:"더 보기",en:"Show more",ja:"もっと見る",zh:"查看更多"}[locale]}
        </Link>
      )}
    </section>
  );
}
