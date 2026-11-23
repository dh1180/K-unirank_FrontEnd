import {
  getInternationalGuide,
  INTL_COPY,
  STUDY_IN_KOREA_URL,
} from "@/lib/international-admissions.mjs";
import { ChinaPartnerSection } from "@/components/ChinaPartnerSection";

export function InternationalAdmissionsCard({
  locale,
  universityName,
  fallbackAdmissionsUrl,
  isMainlandChina = false,
}: {
  locale: "ko" | "en" | "ja" | "zh";
  universityName: string;
  fallbackAdmissionsUrl?: string | null;
  isMainlandChina?: boolean;
}) {
  if (locale === "ko") return null;
  const copy = INTL_COPY[locale];
  const guide = getInternationalGuide(universityName, fallbackAdmissionsUrl);
  const tripUrl =
    process.env.NEXT_PUBLIC_TRIP_AFFILIATE_URL || "https://cn.trip.com/";
  const klookUrl =
    process.env.NEXT_PUBLIC_KLOOK_AFFILIATE_URL || "https://www.klook.com/zh-CN/";

  return (
    <section
      className="panel intl-admissions-card"
      aria-label={copy.title}
      data-no-translate="true"
    >
      <div className="intl-admissions-head">
        <div>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h2>{copy.title}</h2>
          <p className="intl-admissions-sub">{copy.subtitle}</p>
        </div>
        <div className="intl-admissions-badges">
          <span className="intl-badge">
            {guide.englishTrack ? copy.englishTrackBadge : copy.koreanTrackBadge}
          </span>
        </div>
      </div>

      <div className="intl-admissions-actions">
        {guide.portalUrl && (
          <a
            className="button primary"
            href={guide.portalUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {guide.curated ? copy.portalCta : copy.fallbackPortalCta}
          </a>
        )}
        <a
          className="button"
          href={STUDY_IN_KOREA_URL[locale]}
          target="_blank"
          rel="noopener noreferrer"
        >
          {copy.gksCta}
        </a>
      </div>

      <div className="intl-admissions-grid">
        <div className="intl-box">
          <h3>{copy.card1Title}</h3>
          <p>{guide.topik ? `${guide.topik}` : copy.card1Default}</p>
          {guide.scholarship && (
            <p className="intl-scholarship">
              <strong>{copy.scholarshipLabel}:</strong> {guide.scholarship}
            </p>
          )}
        </div>
        <div className="intl-box">
          <h3>{copy.card2Title}</h3>
          <p>{copy.card2Body}</p>
        </div>
        <div className="intl-box">
          <h3>{copy.card3Title}</h3>
          <p>{copy.card3Body}</p>
        </div>
      </div>

      {isMainlandChina && locale === "zh" ? (
        <ChinaPartnerSection
          universityName={universityName}
          tripUrl={tripUrl}
          klookUrl={klookUrl}
        />
      ) : null}
    </section>
  );
}
