import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "K-unirank · 2026 대학 입결 검색·순위·내신 비교",
    short_name: "K-unirank",
    description:
      "전국 363개 대학·학과별 2026 수시 등급컷, 정시 백분위 50%·70% 컷, 대학알리미 공시 지표와 선호도 순위 데이터 플랫폼",
    start_url: "/",
    display: "standalone",
    background_color: "#F8FAFC",
    theme_color: "#2455ED",
    lang: "ko",
    icons: [
      {
        src: "/brand/k-unirank.png?v=3",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/brand/k-unirank.svg?v=3",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-touch-icon.png?v=3",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
