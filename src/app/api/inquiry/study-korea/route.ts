import { NextRequest, NextResponse } from "next/server";
import { sameOrigin } from "@/lib/request-origin.mjs";

const RATE = new Map<string, { count: number; resetAt: number }>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = RATE.get(ip);
  if (!entry || entry.resetAt <= now) {
    RATE.set(ip, { count: 1, resetAt: now + 600_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 10;
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request.headers.get("origin"), request.headers.get("host"))) {
    return NextResponse.json({ detail: "Invalid origin" }, { status: 403 });
  }
  const ip =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip") ||
    "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { detail: "提交过于频繁，请稍后再试。" },
      { status: 429 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ detail: "请求格式不正确。" }, { status: 400 });
  }

  const university = String(body.university || "").trim().slice(0, 100);
  const major = String(body.major || "").trim().slice(0, 100);
  const languageLevel = String(body.languageLevel || "").trim().slice(0, 60);
  const contact = String(body.contact || "").trim().slice(0, 120);

  if (contact.length < 3) {
    return NextResponse.json(
      { detail: "请填写有效的微信号或电子邮箱。" },
      { status: 400 },
    );
  }

  const payload = {
    source: "k-unirank-cn",
    country: request.headers.get("cf-ipcountry") || "UNKNOWN",
    university,
    major,
    languageLevel,
    contact,
    submittedAt: new Date().toISOString(),
  };

  // Always log structured inquiry in Railway logs so zero leads are lost even before webhook setup
  console.info("[CN_STUDY_INQUIRY]", JSON.stringify(payload));

  const webhook = process.env.CN_PARTNER_WEBHOOK_URL;
  if (webhook && /^https:\/\//.test(webhook)) {
    const isDiscord = webhook.includes("discord.com/api/webhooks/");
    const webhookBody = isDiscord
      ? {
          content: [
            `🇨🇳 **신규 중국 유학 상담 신청**`,
            `• **희망 대학**: ${university || "미입력"}`,
            `• **희망 전공**: ${major || "미입력"}`,
            `• **언어 수준**: ${languageLevel || "미입력"}`,
            `• **연락처(위챗/이메일)**: ${contact}`,
            `• **접속 국가**: ${payload.country} · ${payload.submittedAt}`,
          ].join("\n"),
        }
      : payload;
    try {
      await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(webhookBody),
        signal: AbortSignal.timeout(8_000),
      });
    } catch {
      // Do not fail user submission if external partner webhook times out
    }
  }

  return NextResponse.json({ ok: true });
}
