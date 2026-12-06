import { NextRequest, NextResponse } from "next/server";
import { SITE_ORIGIN } from "@/lib/site-policy.mjs";

function upstreamBase(): string | null {
  return process.env.MEMBER_API_INTERNAL_URL || process.env.API_INTERNAL_URL || null;
}

export async function GET(request: NextRequest) {
  const base = upstreamBase();
  const token = process.env.MEMBER_FRONTEND_TOKEN;
  const sig = request.nextUrl.searchParams.get("sig") ?? "";
  const voter = request.nextUrl.searchParams.get("voter") ?? "";
  if (!base || !token || token.length < 32 || !/^[A-Za-z0-9_-]{4,80}$/.test(sig)) {
    return NextResponse.json({
      sig,
      counts: { ALL_PASS: 0, SAFE_TWO: 0, BALANCED: 0, PRAY: 0 },
      total: 0,
      myChoice: null,
    });
  }
  const url = new URL("/api/v1/member/portfolio/reactions", base);
  url.searchParams.set("sig", sig);
  if (/^[a-f0-9]{16,64}$/.test(voter)) url.searchParams.set("voter", voter);
  try {
    const res = await fetch(url, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "X-Member-Frontend-Token": token,
      },
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) {
      return NextResponse.json({
        sig,
        counts: { ALL_PASS: 0, SAFE_TWO: 0, BALANCED: 0, PRAY: 0 },
        total: 0,
        myChoice: null,
      });
    }
    return NextResponse.json(await res.json());
  } catch {
    return NextResponse.json({
      sig,
      counts: { ALL_PASS: 0, SAFE_TWO: 0, BALANCED: 0, PRAY: 0 },
      total: 0,
      myChoice: null,
    });
  }
}

export async function POST(request: NextRequest) {
  const base = upstreamBase();
  const token = process.env.MEMBER_FRONTEND_TOKEN;
  if (!base || !token || token.length < 32) {
    return NextResponse.json({ detail: "서비스가 준비 중입니다." }, { status: 503 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ detail: "잘못된 요청입니다." }, { status: 400 });
  }
  try {
    const res = await fetch(new URL("/api/v1/member/portfolio/reactions", base), {
      method: "POST",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Origin: SITE_ORIGIN,
        "X-Member-Frontend-Token": token,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8_000),
    });
    const text = await res.text();
    return new NextResponse(text, {
      status: res.status,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  } catch {
    return NextResponse.json({ detail: "잠시 후 다시 시도해 주세요." }, { status: 502 });
  }
}
