export type InternationalGuideInfo = {
  curated: boolean;
  portalUrl: string | null;
  topik: string | null;
  englishTrack: boolean;
  scholarship: string | null;
};

export const STUDY_IN_KOREA_URL: Record<"en" | "ja" | "zh", string>;
export const INTL_COPY: Record<
  "en" | "ja" | "zh",
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    portalCta: string;
    fallbackPortalCta: string;
    gksCta: string;
    englishTrackBadge: string;
    koreanTrackBadge: string;
    card1Title: string;
    card1Default: string;
    card2Title: string;
    card2Body: string;
    card3Title: string;
    card3Body: string;
    scholarshipLabel: string;
  }
>;
export function getInternationalGuide(
  universityName: string,
  fallbackAdmissionsUrl?: string | null,
): InternationalGuideInfo;
