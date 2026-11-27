import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { productionHost, SITE_ORIGIN } from "@/lib/site-policy.mjs";

const DISALLOWED_PATHS = [
  "/admin/",
  "/api/",
  "/health/",
  "/swagger-ui/",
  "/api-docs/",
  "/mypage/",
  "/login/",
  "/accounts/",
  "/register/",
  "/favorites/",
  "/result/",
  "/sim/",
];

export default async function robots(): Promise<MetadataRoute.Robots> {
  const production = productionHost(
    (await headers()).get("host"),
    process.env.SITE_MODE,
  );
  return production
    ? {
        rules: [
          {
            userAgent: ["*", "Yeti", "Googlebot", "Bingbot", "Baiduspider"],
            allow: "/",
            disallow: DISALLOWED_PATHS,
          },
        ],
        host: SITE_ORIGIN,
        sitemap: `${SITE_ORIGIN}/sitemap.xml`,
      }
    : { rules: [{ userAgent: "*", disallow: "/" }] };
}
