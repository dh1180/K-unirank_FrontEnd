import { SITE_ORIGIN, SOCIAL_IMAGE } from "./site-policy.mjs";

// Keep search snippets and link previews tied to the same visible page content.
export function pageMetadata(title, description, path) {
  const fullTitle = `${title} | K-unirank`;
  // University/major names can be very long. Naver recommends <=80 characters.
  const characters = Array.from(description);
  if (characters.length > 80) {
    const prefix = characters.slice(0, 79).join("");
    const boundary = prefix.lastIndexOf(" ");
    description = (boundary >= 40 ? prefix.slice(0, boundary) : prefix).trimEnd() + "…";
  }
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: "K-unirank",
      title: fullTitle,
      description,
      url: `${SITE_ORIGIN}${path}`,
      images: [{ url: SOCIAL_IMAGE, alt: "K-unirank" }],
    },
    twitter: {
      card: "summary",
      title: fullTitle,
      description,
      images: [SOCIAL_IMAGE],
    },
  };
}

