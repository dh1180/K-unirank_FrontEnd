import type { SiteLocale } from "@/lib/i18n.mjs";
import { translateServerText } from "@/lib/seo-server";
import "./EstablishmentBadge.css";

type Props = {
  type?: string | null;
  locale: SiteLocale;
  region?: string;
};

export function EstablishmentBadge({ type, locale, region }: Props) {
  const value = type?.trim();
  const area = translateServerText(region, locale);
  if (!value) return area || null;

  // Classify the original label so that e.g. 국립대학법인 retains its full name.
  const kind = value.startsWith("국립") ? "national"
    : value.startsWith("공립") ? "public"
    : value.startsWith("사립") ? "private"
    : "other";
  const badge = (
    <span className="ku-establishment" data-kind={kind}>
      {translateServerText(value, locale)}
    </span>
  );
  return area ? (
    <span className="ku-establishment-area">
      {badge}<span className="ku-establishment-dot"> · </span>{area}
    </span>
  ) : badge;
}
