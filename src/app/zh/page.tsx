import { LocalizedLanding, localizedLandingMetadata } from "@/components/LocalizedLanding";

export const metadata = localizedLandingMetadata("zh");

export default function ChineseHomePage() {
  return <LocalizedLanding lang="zh" />;
}
