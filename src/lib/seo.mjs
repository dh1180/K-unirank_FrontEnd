import { SITE_ORIGIN, SOCIAL_IMAGE } from "./site-policy.mjs";

// Keep search snippets and link previews tied to the same visible page content.
export function pageMetadata(title, description, path) {
  const fullTitle = `${title} | K-unirank`;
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

