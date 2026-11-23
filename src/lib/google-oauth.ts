import "server-only";
import { createHmac } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { productionHost, SITE_ORIGIN } from "@/lib/site-policy.mjs";
import { memberReturnPath } from "@/lib/member-return.mjs";

const COOKIE = "__Host-kunirank_oauth";

function enabled(request: NextRequest) {
  return (
    process.env.GOOGLE_FRONTEND_ENABLED !== "false" &&
    process.env.MEMBER_FRONTEND_ENABLED === "true" &&
    productionHost(request.headers.get("host"), process.env.SITE_MODE)
  );
}

function finish(request: NextRequest, error: string) {
  const response = NextResponse.redirect(
    new URL(`/login/?oauthError=${error}`, SITE_ORIGIN),
    303,
  );
  response.cookies.set(COOKIE, "", {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return protect(response);
}

function protect(response: NextResponse) {
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

async function backend(
  request: NextRequest,
  action: "start" | "complete",
  body: unknown,
) {
  const token = process.env.MEMBER_FRONTEND_TOKEN;
  const api = process.env.MEMBER_API_INTERNAL_URL;
  if (!api || !token || token.length < 32) throw new Error("unavailable");
  return fetch(new URL(`/api/v1/member/oauth/google/${action}`, api), {
    method: "POST",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(25_000),
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Origin: SITE_ORIGIN,
      "X-Member-Frontend-Token": token,
      "X-Member-Network-Key": createHmac("sha256", token)
        .update(request.headers.get("x-real-ip") || "unknown")
        .digest("hex"),
    },
    body: JSON.stringify(body),
  });
}

export async function startGoogle(request: NextRequest) {
  if (!enabled(request)) return finish(request, "unavailable");
  if (request.headers.get("sec-fetch-site") === "cross-site")
    return finish(request, "expired");
  try {
    const upstream = await backend(request, "start", {
      next: memberReturnPath(request.nextUrl.searchParams.get("next")),
    });
    if (!upstream.ok) return finish(request, "unavailable");
    const data = await upstream.json();
    const url = new URL(data.authorizationUrl);
    if (
      url.origin !== "https://accounts.google.com" ||
      url.pathname !== "/o/oauth2/v2/auth" ||
      url.searchParams.get("redirect_uri") !==
        `${SITE_ORIGIN}/login/oauth2/code/google` ||
      typeof data.browserToken !== "string" ||
      !/^[A-Za-z0-9_-]{43}$/.test(data.browserToken)
    ) {
      throw new Error("invalid");
    }
    const response = NextResponse.redirect(url, 303);
    response.cookies.set(COOKIE, data.browserToken, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 600,
    });
    return protect(response);
  } catch {
    return finish(request, "unavailable");
  }
}

export async function completeGoogle(request: NextRequest) {
  if (!enabled(request)) return finish(request, "unavailable");
  const p = request.nextUrl.searchParams;
  const state = p.get("state"),
    browserToken = request.cookies.get(COOKIE)?.value;
  const code = p.get("code"),
    error = p.get("error");
  if (
    p.getAll("state").length !== 1 ||
    p.getAll("code").length > 1 ||
    p.getAll("error").length > 1 ||
    !state ||
    !/^[A-Za-z0-9_-]{43}$/.test(state) ||
    !browserToken ||
    !/^[A-Za-z0-9_-]{43}$/.test(browserToken) ||
    (code?.length || 0) > 2048 ||
    (error?.length || 0) > 100
  ) {
    return finish(request, "expired");
  }
  try {
    const upstream = await backend(request, "complete", {
      state,
      browserToken,
      code,
      error,
    });
    if (!upstream.ok) {
      return finish(
        request,
        error
          ? "cancelled"
          : upstream.status === 409
            ? "duplicate_email"
            : upstream.status === 422
              ? "consent"
              : upstream.status === 400
                ? "expired"
                : "unavailable",
      );
    }
    const data = await upstream.json();
    const cookie = upstream.headers
      .getSetCookie()
      .find((value) => value.startsWith("kunirank_member="));
    if (!cookie) throw new Error("missing session");
    const response = NextResponse.redirect(
      new URL(memberReturnPath(data.next), SITE_ORIGIN),
      303,
    );
    response.cookies.set(COOKIE, "", {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    response.headers.append("Set-Cookie", cookie);
    return protect(response);
  } catch {
    return finish(request, "unavailable");
  }
}
