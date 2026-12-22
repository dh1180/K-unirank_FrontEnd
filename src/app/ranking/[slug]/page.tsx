import { PreferenceBoard } from "../PreferenceBoard";
import { RankingSwitcherTabs } from "@/components/RankingSwitcherTabs";
import { notFound, redirect } from "next/navigation";
import { directoryIndex } from "@/lib/directory";
import { apiGet } from "@/lib/api";
import { localizePath } from "@/lib/i18n.mjs";
import { getRequestLocale } from "@/lib/seo-server";
import type { RankingResult } from "@/lib/types";

export default async function Board({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z-]{1,50}$/.test(slug)) notFound();
  const locale = await getRequestLocale();
  if (slug === "overall") redirect(localizePath("/ranking/", locale));
  const [data, schools] = await Promise.all([
    apiGet<RankingResult>(`/api/v1/boards/${slug}/ranking`, true),
    directoryIndex().catch(() => null),
  ]);

  return (
    <>
      <section className="rank-page-header"><RankingSwitcherTabs activeKey="preference" locale={locale} /></section>
      {data ? (
        <PreferenceBoard title={data.board.name} slug={slug} ranking={data.ranking} schools={schools} locale={locale} />
      ) : (
        <section className="panel"><p>순위를 불러오지 못했습니다.</p></section>
      )}
    </>
  );
}
