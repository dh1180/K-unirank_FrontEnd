import { SITE_ORIGIN } from "./site-policy.mjs";

const OG_IMAGE_URL = `${SITE_ORIGIN}/og-k-unirank.png`;

// Keep search snippets and link previews tied to the same visible page content.
export function pageMetadata(title, description, path, keywords) {
  const fullTitle = `${title} | K-unirank`;
  // University/major names can be very long. Naver recommends <=80 characters.
  const characters = Array.from(description);
  if (characters.length > 80) {
    const prefix = characters.slice(0, 79).join("");
    const boundary = prefix.lastIndexOf(" ");
    description = (boundary >= 40 ? prefix.slice(0, boundary) : prefix).trimEnd() + "…";
  }
  return {
    title: path === "/" ? { absolute: fullTitle } : title,
    description,
    ...(Array.isArray(keywords) && keywords.length ? { keywords } : {}),
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: "K-unirank",
      title: fullTitle,
      description,
      url: `${SITE_ORIGIN}${path}`,
      images: [
        {
          url: OG_IMAGE_URL,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE_URL],
    },
  };
}
