import type { SiteLocale } from "@/lib/i18n.mjs";

// Reference FX rates for international applicant cost orientation (KRW per 1 foreign unit).
const KRW_PER_USD = 1390;
const KRW_PER_CNY = 192;
const KRW_PER_JPY = 9.1;

export function formatForeignReference(krw: number | null | undefined, locale: SiteLocale): string | null {
  if (krw == null || !Number.isFinite(krw) || krw <= 0 || locale === "ko") return null;
  if (locale === "en") {
    const usd = Math.round(krw / KRW_PER_USD / 50) * 50;
    return `~$${usd.toLocaleString("en-US")}/yr`;
  }
  if (locale === "zh") {
    const wanCny = krw / KRW_PER_CNY / 10000;
    return wanCny >= 1
      ? `约 ¥${wanCny.toFixed(2)}万/年`
      : `约 ¥${Math.round(krw / KRW_PER_CNY).toLocaleString("en-US")}/年`;
  }
  if (locale === "ja") {
    const manJpy = Math.round(krw / KRW_PER_JPY / 10000);
    return manJpy >= 1 ? `約${manJpy.toLocaleString("ja-JP")}万円/年` : `約${Math.round(krw / KRW_PER_JPY).toLocaleString("ja-JP")}円/年`;
  }
  return null;
}

export function regularDegreeBadge(universityType: string | null | undefined, locale: SiteLocale): string | null {
  if (!universityType || locale === "ko") return null;
  const t = universityType.trim();
  const isRegularBachelor =
    (t.includes("대학") || t.includes("교육대") || t.includes("산업대") || t.includes("과학기술")) &&
    !t.includes("전문") &&
    !t.includes("사이버") &&
    !t.includes("방송통신") &&
    !t.includes("원격") &&
    !t.includes("각종");
  if (!isRegularBachelor) return null;
  if (locale === "zh") return "正规四年制本科 (可办留服学历认证参考)";
  if (locale === "en") return "Accredited 4-Year Bachelor's Institution";
  if (locale === "ja") return "正規4年制学士課程大学";
  return null;
}
