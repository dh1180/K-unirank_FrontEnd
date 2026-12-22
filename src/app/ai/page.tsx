import type { Metadata } from "next";
import AiAdmissionsClient, { AiGuest } from "@/components/AiAdmissionsClient";
import { memberRead } from "@/lib/member-server";
import "./ai.css";

export const metadata: Metadata = { title: "AI 입결 검색", robots: { index: false, follow: true } };

export default async function AiPage() {
  if (process.env.AI_FRONTEND_ENABLED !== "true") return <AiGuest status="disabled" />;
  const profile = await memberRead("/api/v1/member/me");
  if (!profile?.ok) return <AiGuest status={profile?.status === 401 ? "signedOut" : "unavailable"} />;
  return <AiAdmissionsClient />;
}
