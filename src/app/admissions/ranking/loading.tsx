import { getRequestLocale } from "@/lib/seo-server";

const loadingLabel = {
  ko: "순위를 불러오는 중…",
  en: "Loading rankings…",
  ja: "ランキングを読み込み中…",
  zh: "正在加载排名…",
};

export default async function Loading() {
  const locale = await getRequestLocale();
  return (
    <div className="ku-ranking-loading" role="status" data-no-translate="true">
      {loadingLabel[locale]}
    </div>
  );
}
