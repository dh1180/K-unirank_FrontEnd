import { NextRequest, NextResponse } from "next/server";
import { pagePolicy } from "@/lib/site-policy.mjs";
import { detectLocale, extractCountryCode } from "@/lib/i18n.mjs";

export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  const path = request.nextUrl.pathname;
  const locale = detectLocale({
    pathname: path,
    cookieLocale: request.cookies.get("kunirank_lang")?.value ?? null,
    countryHeader: extractCountryCode(request.headers),
    acceptLanguage: request.headers.get("accept-language") ?? "",
    userAgent: request.headers.get("user-agent") ?? "",
  });
  headers.set("x-site-path", path);
  headers.set("x-site-query", request.nextUrl.search ? "1" : "0");
  headers.set("x-site-locale", locale);
  const policy = pagePolicy(
    request.headers.get("host"),
    path,
    !!request.nextUrl.search,
    process.env.SITE_MODE,
  );
  const board = path.match(/^\/api\/v1\/boards\/overall\/(next|vote)\/?$/);
  const response = board ? NextResponse.rewrite(new URL(`/api/vs/${board[1]}/${request.nextUrl.search}`,request.url),{request:{headers}})
    : NextResponse.next({request:{headers}});
  response.headers.append("Vary", "Accept-Language, CF-IPCountry, Cookie");
  if (!policy.index)
    response.headers.set(
      "X-Robots-Tag",
      `noindex, ${policy.follow ? "follow" : "nofollow"}`,
    );
  return response;
}
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|brand/|university/|fonts/|ads.txt|favicon.ico|icon.png).*)",
  ],
};
