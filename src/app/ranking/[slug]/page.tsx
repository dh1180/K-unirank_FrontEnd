import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { UniversityLogo } from "@/components/UniversityLogo";
import { apiGet } from "@/lib/api";
import { localizePath } from "@/lib/i18n.mjs";
import { getRequestLocale, translateServerUniversity } from "@/lib/seo-server";
import type { RankingResult } from "@/lib/types";

export default async function Board({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z-]{1,50}$/.test(slug)) notFound();
  const locale = await getRequestLocale();
  if (slug === "overall") redirect(localizePath("/ranking/", locale));
  const data = await apiGet<RankingResult>(`/api/v1/boards/${slug}/ranking`, true);
  if (!data) return <section className="panel"><p>순위를 불러오지 못했습니다.</p></section>;

  return (
    <section className="ranking-panel">
      <div className="ranking-table-heading"><h1>{data.board.name}</h1></div>
      <ol className="ranking-list">
        {data.ranking.map((r, i) => {
          const name = translateServerUniversity(r.name, locale);
          const rank = r.rank ?? i + 1;
          return (
            <li className="ranking-row" key={r.university_id}>
              <span className={`rank-number ${rank <= 3 ? `top rank-${rank}` : ""}`}>{rank}</span>
              <UniversityLogo id={r.university_id} name={name} />
              <div><Link href={localizePath(`/universities/${r.university_id}/`, locale)}>{name}</Link></div>
              <span className="rank-rating">{r.rating}점</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
