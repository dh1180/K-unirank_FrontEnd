import { LocalizedLanding, localizedLandingMetadata } from "@/components/LocalizedLanding";

export const metadata = localizedLandingMetadata("ja");

export default function JapaneseHomePage() {
  return <LocalizedLanding lang="ja" />;
}
