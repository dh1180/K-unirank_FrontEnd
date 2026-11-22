import LoginClient from "@/components/LoginClient";
export const dynamic = "force-dynamic";
export default function LoginPage() {
  return <LoginClient kakao={process.env.KAKAO_FRONTEND_ENABLED === "true" && process.env.MEMBER_FRONTEND_ENABLED === "true"} />;
}
