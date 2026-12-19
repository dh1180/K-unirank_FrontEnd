import LoginClient from "@/components/LoginClient";
export const metadata = { title: "로그인", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default function LoginPage() {
  const memberEnabled = process.env.MEMBER_FRONTEND_ENABLED === "true";
  return (
    <LoginClient
      kakao={process.env.KAKAO_FRONTEND_ENABLED === "true" && memberEnabled}
      google={process.env.GOOGLE_FRONTEND_ENABLED !== "false" && memberEnabled}
    />
  );
}
